import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useSpring, useReducedMotion } from 'framer-motion';
import { Sparkles, LayoutDashboard, LogIn, ArrowUpRight } from 'lucide-react';
import Logo from '../../../components/Logo';

const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'tracks', label: 'Tracks' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'prizes', label: 'Prizes' },
  { id: 'faq', label: 'FAQ' },
  { id: 'coordinators', label: 'Contact' },
];

export default function HomeNavbar({
  activeSection,
  scrolled,
  mobileNav,
  setMobileNav,
  onNavigate,
  isAuthenticated,
}) {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <>
      {/* Top GPU-composited scroll progress indicator */}
      <motion.div
        className="hx-scroll-progress"
        style={{ scaleX: prefersReduced ? scrollYProgress : scaleX }}
        aria-hidden="true"
      />

      <header className={`hx-nav ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="hx-container hx-nav-container hx-nav-inner">
          <div className="hx-nav-brand-group">
            <a
              href="https://sanjivani.edu.in"
              target="_blank"
              rel="noreferrer"
              className="hx-uni-logo-link"
              aria-label="Sanjivani University Official Website"
              title="Sanjivani University"
            >
              <img
                src="/assets/sanjivani-logo.png"
                alt="Sanjivani University"
                className="hx-uni-logo-img"
                width={175}
                height={40}
                decoding="async"
              />
            </a>

            <span className="hx-brand-divider" aria-hidden="true" />

            <button
              type="button"
              className="hx-nav-brand"
              onClick={() => onNavigate('home')}
              aria-label="HEXONA-LLM Home"
            >
              <Logo variant="full" size={54} />
            </button>
          </div>

          {/* Desktop Links */}
          <nav className="hx-nav-links" aria-label="Primary navigation">
            {NAV_LINKS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`hx-nav-link ${isActive ? 'is-active' : ''}`}
                  aria-current={isActive ? 'location' : undefined}
                >
                  {isActive && (
                    <motion.span
                      layoutId="hx-nav-active-pill"
                      className="hx-nav-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    />
                  )}
                  <span className="hx-nav-link-text">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right CTAs */}
          <div className="hx-nav-actions">
            {isAuthenticated ? (
              <Link to="/dashboard" className="hx-btn hx-btn-primary hx-btn-sm">
                <LayoutDashboard size={15} />
                <span>Dashboard</span>
              </Link>
            ) : (
              <>
                <Link to="/login" className="hx-btn hx-btn-ghost hx-btn-sm">
                  <LogIn size={15} />
                  <span>Login</span>
                </Link>
                <Link to="/register" className="hx-btn hx-btn-primary hx-btn-sm">
                  <Sparkles size={15} />
                  <span>Register Now</span>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            className={`hx-hamburger ${mobileNav ? 'is-open' : ''}`}
            onClick={() => setMobileNav((prev) => !prev)}
            aria-label={mobileNav ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileNav}
            aria-controls="hx-mobile-drawer"
          >
            <span />
            <span />
            <span />
          </button>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileNav && (
            <motion.div
              id="hx-mobile-drawer"
              className="hx-mobile-drawer"
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            >
              <nav className="hx-mobile-nav-list" aria-label="Mobile navigation">
                {NAV_LINKS.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onNavigate(item.id)}
                      className={`hx-mobile-link ${isActive ? 'is-active' : ''}`}
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight size={16} />
                    </button>
                  );
                })}
              </nav>

              <div className="hx-mobile-actions">
                {isAuthenticated ? (
                  <Link
                    to="/dashboard"
                    className="hx-btn hx-btn-primary hx-btn-full"
                    onClick={() => setMobileNav(false)}
                  >
                    <LayoutDashboard size={16} />
                    <span>Open Dashboard</span>
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="hx-btn hx-btn-secondary hx-btn-full"
                      onClick={() => setMobileNav(false)}
                    >
                      <LogIn size={16} />
                      <span>Login</span>
                    </Link>
                    <Link
                      to="/register"
                      className="hx-btn hx-btn-primary hx-btn-full"
                      onClick={() => setMobileNav(false)}
                    >
                      <Sparkles size={16} />
                      <span>Register Now</span>
                    </Link>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
