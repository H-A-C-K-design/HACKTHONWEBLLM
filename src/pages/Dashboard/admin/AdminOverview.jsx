import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldAlert,
  Users,
  Megaphone,
  Calendar,
  FileCheck2,
  HelpCircle,
  Settings,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { useRealtime } from '../../../hooks/useRealtime';
import GlassCard from '../../../components/GlassCard';
import {
  StickyHeaderSlot,
  SpySection,
  CountUpNumber,
  StaggerRevealGroup,
  StaggerRevealItem,
  ScrollLineChart,
} from '../DashboardMotion';

function formatDayLabel(dayStr) {
  const [y, m, d] = dayStr.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export default function AdminOverview() {
  const [timeWindow, setTimeWindow] = useState('all'); // '7d' | '14d' | 'all'

  const { data: usersData } = useRealtime('users');
  const { data: teamsData } = useRealtime('teams');
  const { data: roundsData } = useRealtime('rounds');
  const { data: submissionsData } = useRealtime('submissions');
  const { data: announcementsData } = useRealtime('announcements');
  const { data: helpRequestsData } = useRealtime('helpRequests');

  const userCount = usersData ? Object.keys(usersData).length : 0;
  const teamCount = teamsData ? Object.keys(teamsData).length : 0;
  const announcementCount = announcementsData ? Object.keys(announcementsData).length : 0;
  const roundCount = roundsData ? Object.keys(roundsData).length : 0;
  const helpCount = helpRequestsData ? Object.keys(helpRequestsData).length : 0;

  const totalSubmissions = useMemo(() => {
    if (!submissionsData) return 0;
    let count = 0;
    Object.values(submissionsData).forEach((roundSubs) => {
      if (roundSubs && typeof roundSubs === 'object') {
        count += Object.keys(roundSubs).length;
      }
    });
    return count;
  }, [submissionsData]);

  // Real cumulative participant & team signups bucketed by registration day
  const growthChart = useMemo(() => {
    const dayMap = new Map();
    const daysLimit = timeWindow === '7d' ? 7 : timeWindow === '14d' ? 14 : Infinity;
    const allUsers = usersData ? Object.values(usersData) : [];
    const allTeams = teamsData ? Object.values(teamsData) : [];

    allUsers.forEach((u) => {
      if (!u?.createdAt) return;
      const key = new Date(u.createdAt).toISOString().slice(0, 10);
      const entry = dayMap.get(key) || { users: 0, teams: 0 };
      entry.users += 1;
      dayMap.set(key, entry);
    });

    allTeams.forEach((t) => {
      if (!t?.createdAt) return;
      const key = new Date(t.createdAt).toISOString().slice(0, 10);
      const entry = dayMap.get(key) || { users: 0, teams: 0 };
      entry.teams += 1;
      dayMap.set(key, entry);
    });

    const sortedKeys = Array.from(dayMap.keys()).sort();
    if (sortedKeys.length === 0) {
      return { labels: [], series: [] };
    }

    let cumUsers = 0;
    let cumTeams = 0;
    const points = sortedKeys.map((dayKey) => {
      const counts = dayMap.get(dayKey);
      cumUsers += counts.users;
      cumTeams += counts.teams;
      return {
        label: formatDayLabel(dayKey),
        users: cumUsers,
        teams: cumTeams,
      };
    });

    const sliced =
      daysLimit === Infinity ? points : points.slice(-daysLimit);

    return {
      labels: sliced.map((p) => p.label),
      series: [
        { id: 'participants', label: 'Participants', color: '#22D3EE', data: sliced.map((p) => p.users) },
        { id: 'teams', label: 'Squads', color: '#8B5CF6', data: sliced.map((p) => p.teams) },
      ],
    };
  }, [usersData, teamsData, timeWindow]);

  const cards = [
    { title: 'Teams Roster', count: teamCount, desc: 'View squads, members, and export CSV', link: '/dashboard/admin/teams', icon: Users },
    { title: 'Submissions', count: totalSubmissions, desc: 'Score decks, provide feedback, shortlist', link: '/dashboard/admin/submissions', icon: FileCheck2 },
    { title: 'Broadcasts', count: announcementCount, desc: 'Dispatch live alerts and announcements', link: '/dashboard/admin/announcements', icon: Megaphone },
    { title: 'Rounds & Deadlines', count: roundCount, desc: 'Configure hackathon stages and timings', link: '/dashboard/admin/rounds', icon: Calendar },
    { title: 'Help Desk', count: helpCount, desc: 'Resolve mentorship tickets and host sessions', link: '/dashboard/admin/help', icon: HelpCircle },
    { title: 'System Settings', count: null, badgeText: 'Config', desc: 'Themes, tracks, dates, and team limits', link: '/dashboard/admin/settings', icon: Settings },
  ];

  return (
    <div className="admin-overview">
      {/* Pinned Window Filters in Condensing Sticky Topbar */}
      <StickyHeaderSlot>
        <div className="topbar-filter-group" role="group" aria-label="Telemetry timeframe">
          <span className="topbar-filter-label">Window:</span>
          {[
            { id: '7d', label: 'Last 7 Days' },
            { id: '14d', label: 'Last 14 Days' },
            { id: 'all', label: 'All Time' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`filter-pill filter-pill-sm ${timeWindow === opt.id ? 'active' : ''}`}
              onClick={() => setTimeWindow(opt.id)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </StickyHeaderSlot>

      <div className="dash-section-header">
        <div>
          <h2 className="dash-heading" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShieldAlert size={28} color="var(--gold-400)" />
            Command Center Telemetry
          </h2>
          <p className="dash-subheading">
            Sanjivani University Administrator Grid — Realtime Event Control
          </p>
        </div>
      </div>

      {/* 1. Count-Up KPIs */}
      <SpySection id="admin-kpis" label="Telemetry KPIs">
        <StaggerRevealGroup className="grid-4" style={{ marginBottom: '32px' }}>
          <StaggerRevealItem className="metric-card">
            <div className="metric-icon-box">
              <Users size={22} />
            </div>
            <div>
              <div className="metric-value">
                <CountUpNumber value={userCount} />
              </div>
              <div className="metric-label">Registered Participants</div>
            </div>
          </StaggerRevealItem>

          <StaggerRevealItem className="metric-card">
            <div className="metric-icon-box">
              <Users size={22} />
            </div>
            <div>
              <div className="metric-value">
                <CountUpNumber value={teamCount} />
              </div>
              <div className="metric-label">Enrolled Squads</div>
            </div>
          </StaggerRevealItem>

          <StaggerRevealItem className="metric-card">
            <div className="metric-icon-box">
              <FileCheck2 size={22} />
            </div>
            <div>
              <div className="metric-value">
                <CountUpNumber value={totalSubmissions} />
              </div>
              <div className="metric-label">Deliverables Submitted</div>
            </div>
          </StaggerRevealItem>

          <StaggerRevealItem className="metric-card">
            <div className="metric-icon-box">
              <HelpCircle size={22} />
            </div>
            <div>
              <div className="metric-value">
                <CountUpNumber value={helpCount} />
              </div>
              <div className="metric-label">Support Inquiries</div>
            </div>
          </StaggerRevealItem>
        </StaggerRevealGroup>
      </SpySection>

      {/* 2. Draw-In Growth Chart */}
      <SpySection id="admin-analytics" label="Growth Analytics">
        <GlassCard style={{ marginBottom: '32px' }}>
          <div className="dash-card-head">
            <div>
              <h3 className="dash-card-title">
                <TrendingUp size={19} color="#22D3EE" />
                Registration & Squad Growth
              </h3>
              <p className="dash-card-subtitle">
                Cumulative participant signups vs. enrolled teams over time
              </p>
            </div>
          </div>

          <ScrollLineChart
            labels={growthChart.labels}
            series={growthChart.series}
            height={250}
            emptyTitle="No Registration Timestamps Yet"
            emptyDescription="Cumulative growth lines will animate as participants register and form teams."
          />
        </GlassCard>
      </SpySection>

      {/* 3. Staggered Control Matrix Cards */}
      <SpySection id="admin-panels" label="Control Matrix">
        <StaggerRevealGroup className="grid-3">
          {cards.map((c) => {
            const Icon = c.icon;
            return (
              <StaggerRevealItem key={c.title}>
                <GlassCard style={{ height: '100%' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                    <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(59,130,246,0.16)', border: '1px solid rgba(56,189,248,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--gold-300)' }}>
                      <Icon size={20} />
                    </div>
                    <span style={{ fontFamily: 'var(--font-accent)', fontSize: '1.2rem', fontWeight: 700, color: 'var(--gold-300)' }}>
                      {c.count !== null ? <CountUpNumber value={c.count} /> : c.badgeText}
                    </span>
                  </div>

                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', color: '#fff', marginBottom: '6px' }}>
                    {c.title}
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                    {c.desc}
                  </p>

                  <Link
                    to={c.link}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.88rem', color: 'var(--gold-400)', fontWeight: 600 }}
                  >
                    Access Panel <ArrowRight size={14} />
                  </Link>
                </GlassCard>
              </StaggerRevealItem>
            );
          })}
        </StaggerRevealGroup>
      </SpySection>
    </div>
  );
}
