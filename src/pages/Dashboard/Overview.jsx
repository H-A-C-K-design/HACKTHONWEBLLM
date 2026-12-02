import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Megaphone,
  UploadCloud,
  Clock,
  ArrowRight,
  Award,
  Activity,
  Calendar,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTeam } from '../../hooks/useTeam';
import { useRealtime } from '../../hooks/useRealtime';
import useCountdown from '../../hooks/useCountdown';
import GlassCard from '../../components/GlassCard';
import GoldButton from '../../components/GoldButton';
import EmptyState from '../../components/EmptyState';
import Robot3D from '../../components/Robot3D';
import { formatDate } from '../../utils/formatDate';
import {
  StickyHeaderSlot,
  SpySection,
  CountUpNumber,
  StaggerRevealGroup,
  StaggerRevealItem,
  ScrollLineChart,
} from './DashboardMotion';

function formatDayBucket(ts) {
  if (!ts) return 'TBD';
  const d = new Date(ts);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function Overview() {
  const { profile, user } = useAuth();
  const { team, members } = useTeam(profile?.teamId);
  const [broadcastFilter, setBroadcastFilter] = useState('all');

  const { data: roundsData } = useRealtime('rounds');
  const { data: announcementsData } = useRealtime('announcements');
  const { data: settings } = useRealtime('settings');

  const rounds = useMemo(() => {
    if (!roundsData) return [];
    return Object.entries(roundsData)
      .map(([id, r]) => ({ id, ...r }))
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [roundsData]);

  const activeRound = useMemo(() => {
    return (
      rounds.find((r) => r.open) ||
      rounds[0] ||
      null
    );
  }, [rounds]);

  const countdown = useCountdown(activeRound?.deadline || settings?.event?.startDate);

  const allAnnouncements = useMemo(() => {
    if (!announcementsData) return [];
    return Object.entries(announcementsData)
      .map(([id, a]) => ({ id, ...a }))
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }, [announcementsData]);

  const filteredAnnouncements = useMemo(() => {
    const base =
      broadcastFilter === 'all'
        ? allAnnouncements
        : allAnnouncements.filter((a) => (a.priority || 'normal') === broadcastFilter);
    return base.slice(0, 4);
  }, [allAnnouncements, broadcastFilter]);

  const urgentCount = useMemo(
    () => allAnnouncements.filter((a) => a.priority === 'urgent').length,
    [allAnnouncements]
  );

  // Real-time chronological telemetry chart from RTDB announcements & round milestones
  const chartModel = useMemo(() => {
    const buckets = new Map();

    allAnnouncements.forEach((a) => {
      if (!a.createdAt) return;
      const dayKey = new Date(a.createdAt).toISOString().slice(0, 10);
      const prev = buckets.get(dayKey) || { ts: a.createdAt, broadcasts: 0, urgent: 0 };
      prev.broadcasts += 1;
      if (a.priority === 'urgent' || a.priority === 'important') {
        prev.urgent += 1;
      }
      buckets.set(dayKey, prev);
    });

    if (buckets.size === 0 && rounds.length > 0) {
      const labels = rounds.map((r, i) => r.name || `Stage ${i + 1}`);
      const openFlags = rounds.map((r) => (r.open ? 1 : 0));
      const orderCurve = rounds.map((_, i) => i + 1);
      return {
        labels,
        series: [
          { id: 'stages', label: 'Round Order', color: '#22D3EE', data: orderCurve },
          { id: 'active', label: 'Open Window', color: '#8B5CF6', data: openFlags },
        ],
      };
    }

    const sortedDays = Array.from(buckets.entries()).sort((a, b) =>
      a[0].localeCompare(b[0])
    );

    if (sortedDays.length === 0) {
      return { labels: [], series: [] };
    }

    let runningBroadcasts = 0;
    let runningPriority = 0;
    const labels = [];
    const totalSeries = [];
    const prioritySeries = [];

    sortedDays.forEach(([, item]) => {
      runningBroadcasts += item.broadcasts;
      runningPriority += item.urgent;
      labels.push(formatDayBucket(item.ts));
      totalSeries.push(runningBroadcasts);
      prioritySeries.push(runningPriority);
    });

    return {
      labels,
      series: [
        { id: 'total', label: 'Total Broadcasts', color: '#22D3EE', data: totalSeries },
        { id: 'priority', label: 'Priority Alerts', color: '#8B5CF6', data: prioritySeries },
      ],
    };
  }, [allAnnouncements, rounds]);

  const maxTeamSize = settings?.event?.maxTeamSize || 4;
  const openRoundsCount = rounds.filter((r) => r.open).length;
  const displayName = profile?.name || user?.displayName || 'Hacker';

  return (
    <div className="overview-page">
      {/* Pinned Filters inside Condensing Sticky Topbar */}
      <StickyHeaderSlot>
        <div className="topbar-filter-group" role="group" aria-label="Broadcast priority filter">
          <span className="topbar-filter-label">Feed Filter:</span>
          {[
            { id: 'all', label: 'All Updates' },
            { id: 'important', label: 'Important' },
            { id: 'urgent', label: `Urgent (${urgentCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`filter-pill filter-pill-sm ${broadcastFilter === tab.id ? 'active' : ''}`}
              onClick={() => setBroadcastFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <Link to={profile?.teamId ? '/dashboard/submissions' : '/dashboard/registration'}>
          <GoldButton size="sm" variant="secondary">
            {profile?.teamId ? 'Submissions' : 'Join / Create Squad'}
          </GoldButton>
        </Link>
      </StickyHeaderSlot>

      {/* 1. Mission Brief Hero */}
      <SpySection id="overview-welcome" label="Mission Brief">
        <div className="dash-welcome-card">
          <div className="dash-welcome-text">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <span className="priority-tag priority-important">SYSTEM ONLINE</span>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                AI-9 Co-Pilot Ready
              </span>
            </div>
            <h2 className="dash-welcome-title">Welcome, {displayName}</h2>
            <p className="dash-welcome-desc">
              You are authenticated in the HEXONA-LLM neural command grid. Prepare your models,
              assemble your prompts, and deploy your hackathon project.
            </p>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              {!profile?.teamId ? (
                <Link to="/dashboard/registration">
                  <GoldButton size="md" icon={<Users size={18} />}>
                    Form or Join a Team
                  </GoldButton>
                </Link>
              ) : (
                <Link to="/dashboard/submissions">
                  <GoldButton size="md" icon={<UploadCloud size={18} />}>
                    View Submissions
                  </GoldButton>
                </Link>
              )}
              <Link to="/dashboard/announcements">
                <GoldButton variant="secondary" size="md" icon={<Megaphone size={18} />}>
                  Read Broadcasts
                </GoldButton>
              </Link>
            </div>
          </div>

          <div style={{ width: '220px', height: '220px', flexShrink: 0 }}>
            <Robot3D size="card" />
          </div>
        </div>
      </SpySection>

      {/* 2. Count-Up KPIs with Staggered Reveal */}
      <SpySection id="overview-kpis" label="Telemetry KPIs">
        <StaggerRevealGroup className="grid-4" style={{ marginBottom: '32px' }}>
          <StaggerRevealItem className="metric-card">
            <div className="metric-icon-box">
              <Clock size={22} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="metric-label">
                {activeRound?.name ? `Next: ${activeRound.name}` : 'Countdown Window'}
              </div>
              <div className="metric-value" style={{ fontSize: '1.35rem' }}>
                {countdown.isExpired ? (
                  <span style={{ color: '#ff4757' }}>Concluded</span>
                ) : (
                  <>
                    <CountUpNumber value={countdown.days} suffix="d " />
                    <CountUpNumber value={countdown.hours} suffix="h " />
                    <CountUpNumber value={countdown.minutes} suffix="m" />
                  </>
                )}
              </div>
            </div>
          </StaggerRevealItem>

          <StaggerRevealItem className="metric-card">
            <div className="metric-icon-box">
              <Users size={22} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="metric-label">
                {team ? `Squad: ${team.name}` : 'Squad Roster'}
              </div>
              <div className="metric-value" style={{ fontSize: '1.35rem' }}>
                <CountUpNumber value={team ? members.length : 0} />
                <span style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>
                  {' '}/ {maxTeamSize} members
                </span>
              </div>
            </div>
          </StaggerRevealItem>

          <StaggerRevealItem className="metric-card">
            <div className="metric-icon-box">
              <Award size={22} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="metric-label">Published Stages</div>
              <div className="metric-value" style={{ fontSize: '1.35rem' }}>
                <CountUpNumber value={rounds.length} />
                <span style={{ fontSize: '0.88rem', color: '#67E8F9', marginLeft: '8px' }}>
                  ({openRoundsCount} open)
                </span>
              </div>
            </div>
          </StaggerRevealItem>

          <StaggerRevealItem className="metric-card">
            <div className="metric-icon-box">
              <Megaphone size={22} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="metric-label">Official Broadcasts</div>
              <div className="metric-value" style={{ fontSize: '1.35rem' }}>
                <CountUpNumber value={allAnnouncements.length} />
                {urgentCount > 0 && (
                  <span style={{ fontSize: '0.85rem', color: '#ff6b81', marginLeft: '8px' }}>
                    {urgentCount} urgent
                  </span>
                )}
              </div>
            </div>
          </StaggerRevealItem>
        </StaggerRevealGroup>
      </SpySection>

      {/* 3. Line Chart Draw-In & Rounds Cadence */}
      <SpySection id="overview-analytics" label="Trend Analytics">
        <div className="grid-2" style={{ marginBottom: '32px' }}>
          <GlassCard>
            <div className="dash-card-head">
              <div>
                <h3 className="dash-card-title">
                  <Activity size={18} color="#22D3EE" />
                  Live Event Pulse
                </h3>
                <p className="dash-card-subtitle">
                  Chronological broadcast & milestone cadence from Firebase RTDB
                </p>
              </div>
            </div>

            <ScrollLineChart
              labels={chartModel.labels}
              series={chartModel.series}
              emptyTitle="Awaiting Official Broadcasts"
              emptyDescription="Trend lines will animate smoothly as organizers post broadcasts and open hackathon rounds."
            />
          </GlassCard>

          <GlassCard>
            <div className="dash-card-head">
              <div>
                <h3 className="dash-card-title">
                  <Calendar size={18} color="#A855F7" />
                  Hackathon Round Cadence
                </h3>
                <p className="dash-card-subtitle">
                  Live stage deadlines & submission windows
                </p>
              </div>
              <Link to="/dashboard/submissions" className="dash-inline-link">
                Submit <ArrowRight size={14} />
              </Link>
            </div>

            {rounds.length === 0 ? (
              <EmptyState
                icon={Calendar}
                title="Rounds Not Configured Yet"
                description="Submission stages and deadlines will appear here once opened by the committee."
              />
            ) : (
              <StaggerRevealGroup style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {rounds.map((r, idx) => (
                  <StaggerRevealItem key={r.id} className="dash-round-mini-row">
                    <div>
                      <div style={{ fontWeight: 600, color: '#fff', fontSize: '0.92rem' }}>
                        {r.order || idx + 1}. {r.name}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {r.deadline ? `Deadline: ${formatDate(r.deadline)}` : 'Deadline TBA'}
                      </div>
                    </div>
                    <span className={`priority-tag ${r.open ? 'priority-important' : 'priority-normal'}`}>
                      {r.open ? 'Open' : 'Scheduled'}
                    </span>
                  </StaggerRevealItem>
                ))}
              </StaggerRevealGroup>
            )}
          </GlassCard>
        </div>
      </SpySection>

      {/* 4 & 5. Staggered Squad Roster & Filtered Broadcasts */}
      <div className="grid-2">
        <SpySection id="overview-squad" label="Squad Roster">
          <GlassCard style={{ height: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', color: '#fff' }}>
                Squad Intelligence
              </h3>
              <Link
                to="/dashboard/registration"
                style={{ fontSize: '0.85rem', color: 'var(--gold-400)', display: 'flex', alignItems: 'center', gap: '4px' }}
              >
                Manage <ArrowRight size={14} />
              </Link>
            </div>

            {!team ? (
              <div style={{ textAlign: 'center', padding: '24px 0' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(139,92,246,0.16)', border: '1px solid rgba(56,189,248,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                  <Users size={24} color="var(--gold-400)" />
                </div>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 600 }}>
                  You have not joined a team yet.
                </p>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '18px' }}>
                  HEXONA-LLM requires teams of {settings?.event?.minTeamSize || 2} to {maxTeamSize} members to submit deliverables.
                </p>
                <Link to="/dashboard/registration">
                  <GoldButton size="sm">Create or Join Squad</GoldButton>
                </Link>
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'rgba(0,0,0,0.3)', borderRadius: '10px', marginBottom: '16px' }}>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Team Code</span>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.1rem', color: 'var(--gold-300)', fontWeight: 700 }}>
                      {team.code}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Track</span>
                    <div style={{ fontSize: '0.9rem', color: '#fff', fontWeight: 600 }}>
                      {team.track || 'General AI Track'}
                    </div>
                  </div>
                </div>

                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                  Confirmed Members ({members.length})
                </div>
                <StaggerRevealGroup style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {members.map((m) => (
                    <StaggerRevealItem
                      key={m.uid}
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(59,130,246,0.18)', border: '1px solid rgba(56,189,248,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', color: 'var(--gold-300)', fontWeight: 700 }}>
                          {m.name ? m.name[0].toUpperCase() : '?'}
                        </div>
                        <span style={{ fontSize: '0.9rem', color: '#fff' }}>{m.name}</span>
                      </div>
                      {m.uid === team.leaderUid && (
                        <span style={{ fontSize: '0.75rem', color: 'var(--gold-400)', fontWeight: 600 }}>Leader</span>
                      )}
                    </StaggerRevealItem>
                  ))}
                </StaggerRevealGroup>
              </div>
            )}
          </GlassCard>
        </SpySection>

        <SpySection id="overview-broadcasts" label="Live Broadcasts">
          <GlassCard style={{ height: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', color: '#fff' }}>
                Latest Broadcasts
              </h3>
              <Link
                to="/dashboard/announcements"
                style={{ fontSize: '0.85rem', color: 'var(--gold-400)', display: 'flex', alignItems: 'center', gap: '4px' }}
              >
                All Broadcasts <ArrowRight size={14} />
              </Link>
            </div>

            {filteredAnnouncements.length === 0 ? (
              <EmptyState
                icon={Megaphone}
                title={broadcastFilter === 'all' ? 'No Broadcasts Yet' : `No ${broadcastFilter} Broadcasts`}
                description="Official announcements matching your active filter will appear here in real time."
              />
            ) : (
              <StaggerRevealGroup style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {filteredAnnouncements.map((item) => (
                  <StaggerRevealItem
                    key={item.id}
                    style={{
                      padding: '14px',
                      borderRadius: '10px',
                      background: 'rgba(255,255,255,0.025)',
                      border: '1px solid rgba(255,255,255,0.07)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span className={`priority-tag priority-${item.priority || 'normal'}`}>
                        {item.priority || 'Normal'}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {formatDate(item.createdAt)}
                      </span>
                    </div>
                    <h4 style={{ color: '#fff', fontSize: '0.95rem', fontWeight: 600 }}>{item.title}</h4>
                    <p
                      style={{
                        color: 'var(--text-secondary)',
                        fontSize: '0.85rem',
                        lineClamp: 2,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {item.body}
                    </p>
                  </StaggerRevealItem>
                ))}
              </StaggerRevealGroup>
            )}
          </GlassCard>
        </SpySection>
      </div>
    </div>
  );
}
