import { useState, useEffect, useMemo } from 'react';
import { Outlet, useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu,
  Bell,
  ExternalLink,
  ShieldCheck,
  Mail,
  RefreshCw,
  CheckCircle2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useTeam } from '../../hooks/useTeam';
import { useRealtime } from '../../hooks/useRealtime';
import { sendVerificationEmail, getAuthErrorMessage } from '../../firebase/auth';
import Sidebar from './Sidebar';
import AnimatedBackground from '../../components/AnimatedBackground';
import { DashboardScrollProvider } from './DashboardScrollContext';
import { useDashboardScroll } from './dashboardScrollStore';
import './Dashboard.css';

function getPageMeta(pathname, team, teamId) {
  if (pathname === '/dashboard') {
    return { title: 'Mission Overview', subtitle: 'Live telemetry and event status' };
  }
  if (pathname.includes('/registration')) {
    if (team?.name) {
      return {
        title: team.name,
        subtitle: team.track
          ? `${team.track} • Squad Code: ${team.code}`
          : `Enrolled Hackathon Squad • Code: ${team.code}`,
      };
    }
    if (teamId) {
      return { title: 'Your Squad', subtitle: 'Loading team telemetry...' };
    }
    return { title: 'Team Portal', subtitle: 'Form or join a hackathon squad' };
  }
  if (pathname.includes('/announcements')) {
    return { title: 'Live Broadcasts', subtitle: 'Official announcements and urgent updates' };
  }
  if (pathname.includes('/submissions')) {
    return { title: 'Submission Terminal', subtitle: 'Upload round presentations and code' };
  }
  if (pathname.includes('/about')) {
    return { title: 'About HEXONA-LLM', subtitle: 'Guidelines, themes, and organizer information' };
  }
  if (pathname.includes('/help')) {
    return { title: 'Help & Mentorship', subtitle: 'Office hours and technical queries' };
  }
  if (pathname.includes('/admin/teams')) {
    return { title: 'Manage Teams', subtitle: 'View members, adjust rosters, inspect codes' };
  }
  if (pathname.includes('/admin/announcements')) {
    return { title: 'Announcement Dispatcher', subtitle: 'Publish or edit broadcasts' };
  }
  if (pathname.includes('/admin/rounds')) {
    return { title: 'Round Scheduler', subtitle: 'Configure deadlines and active stages' };
  }
  if (pathname.includes('/admin/submissions')) {
    return { title: 'Submission Reviews', subtitle: 'Grade decks, download files, assign status' };
  }
  if (pathname.includes('/admin/help')) {
    return { title: 'Help Desk Queue', subtitle: 'Answer technical tickets and manage sessions' };
  }
  if (pathname.includes('/admin/settings')) {
    return { title: 'Event Configuration', subtitle: 'Hackathon parameters and global settings' };
  }
  if (pathname.includes('/admin')) {
    return { title: 'Admin Command Center', subtitle: 'Global analytics and telemetry' };
  }
  return { title: 'HEXONA-LLM', subtitle: 'Participant Portal' };
}

function DashboardShell() {
  const [expanded, setExpanded] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { user, profile, isAdmin, isEmailVerified, refreshUser } = useAuth();
  const { team } = useTeam(profile?.teamId);
  const {
    condensed,
    scrollProgress,
    setFiltersContainer,
  } = useDashboardScroll();

  const [resending, setResending] = useState(false);
  const [checking, setChecking] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleResendVerification = async () => {
    if (!user || cooldown > 0) return;
    setResending(true);
    try {
      await sendVerificationEmail(user);
      toast.success(
        `Verification link sent to ${user.email}! Please check your inbox and spam folder.`
      );
      setCooldown(60);
    } catch (err) {
      console.error('Failed to resend verification email:', err);
      toast.error(getAuthErrorMessage(err));
    } finally {
      setResending(false);
    }
  };

  const handleCheckVerification = async () => {
    setChecking(true);
    try {
      const updatedUser = await refreshUser();
      if (updatedUser?.emailVerified) {
        toast.success('Email successfully verified! Welcome aboard.');
      } else {
        toast.error('Not verified yet. Please click the link in your email first.');
      }
    } catch (err) {
      console.error('Failed to refresh user:', err);
      toast.error('Could not refresh status. Please try again.');
    } finally {
      setChecking(false);
    }
  };

  const { data: announcementsData } = useRealtime('announcements');
  const hasUnread = useMemo(() => {
    if (!announcementsData) return false;
    const lastRead = profile?.lastReadAnnouncements || 0;
    return Object.values(announcementsData).some((a) => (a.createdAt || 0) > lastRead);
  }, [announcementsData, profile?.lastReadAnnouncements]);

  const { title, subtitle } = getPageMeta(location.pathname, team, profile?.teamId);

  return (
    <div className="dashboard-root">
      <AnimatedBackground variant="dashboard" />

      {/* Mobile Backdrop */}
      <div
        className={`mobile-overlay ${mobileOpen ? 'visible' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      {/* Sidebar with Scroll-Spy Navigation */}
      <Sidebar
        expanded={expanded}
        setExpanded={setExpanded}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      {/* Main Container */}
      <div
        className={`dash-main ${expanded ? 'sidebar-expanded' : 'sidebar-collapsed'}`}
      >
        {/* Condensing Sticky Topbar (Title + Pinned Page Filters) */}
        <header className={`dash-topbar ${condensed ? 'is-condensed' : ''}`}>
          <div className="topbar-main-row">
            <div className="topbar-left">
              <button
                type="button"
                className="topbar-icon-btn topbar-mobile-btn"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                title="Open menu"
              >
                <Menu size={20} />
              </button>

              <div className="topbar-title-group">
                <h1 className="topbar-page-title">{title}</h1>
                <p className="topbar-page-subtitle">{subtitle}</p>
              </div>
            </div>

            <div className="topbar-right">
              {isAdmin && (
                <div
                  className="topbar-status-chip"
                  style={{
                    borderColor: 'var(--gold-500)',
                    background: 'rgba(139,92,246,0.16)',
                  }}
                >
                  <ShieldCheck size={14} color="var(--gold-300)" />
                  <span>Admin Mode</span>
                </div>
              )}

              <div className="topbar-status-chip">
                <span className="status-dot" />
                <span>Realtime Connected</span>
              </div>

              <Link
                to="/dashboard/announcements"
                className="topbar-icon-btn"
                title="Announcements"
              >
                <Bell size={18} />
                {hasUnread && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '8px',
                      right: '8px',
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      background: '#ff3344',
                      boxShadow: '0 0 6px #ff3344',
                    }}
                  />
                )}
              </Link>

              <Link
                to="/"
                className="topbar-icon-btn"
                title="Public Landing Page"
                target="_blank"
                rel="noreferrer"
              >
                <ExternalLink size={18} />
              </Link>
            </div>
          </div>

          {/* Portal Slot for Route-Specific Pinned Filters / Search */}
          <div ref={setFiltersContainer} className="topbar-filters-bar" />

          {/* Bottom Scroll Progress Indicator */}
          <div
            className="topbar-scroll-progress"
            style={{ transform: `scaleX(${scrollProgress})` }}
            aria-hidden="true"
          />
        </header>

        {/* Content with animated route transition */}
        <main className="dash-content">
          {user && !isEmailVerified && (
            <div className="email-verification-banner">
              <div className="email-banner-info">
                <div className="email-banner-icon-box">
                  <Mail size={18} />
                </div>
                <div>
                  <p className="email-banner-title">Verify your email address</p>
                  <p className="email-banner-desc">
                    A confirmation link was sent to <strong>{user.email}</strong>. Please click the
                    link in your inbox.
                  </p>
                </div>
              </div>
              <div className="email-banner-actions">
                <button
                  type="button"
                  onClick={handleResendVerification}
                  disabled={resending || cooldown > 0}
                  className="email-banner-btn secondary"
                  title="Resend email link"
                >
                  <RefreshCw size={14} className={resending ? 'spin' : ''} />
                  <span>
                    {cooldown > 0
                      ? `Resend (${cooldown}s)`
                      : resending
                        ? 'Sending...'
                        : 'Resend Email'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleCheckVerification}
                  disabled={checking}
                  className="email-banner-btn primary"
                  title="Check if verified"
                >
                  <CheckCircle2 size={14} />
                  <span>{checking ? 'Checking...' : "I've Verified"}</span>
                </button>
              </div>
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

export default function DashboardLayout() {
  return (
    <DashboardScrollProvider>
      <DashboardShell />
    </DashboardScrollProvider>
  );
}
