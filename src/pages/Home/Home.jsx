import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import AnimatedBackground from '../../components/AnimatedBackground';
import { useAuth } from '../../context/AuthContext';
import useCountdown from '../../hooks/useCountdown';
import { useRealtime } from '../../hooks/useRealtime';
import { listenToStats } from '../../firebase/db';
import HomeNavbar from './components/HomeNavbar';
import BackgroundVideo3D from './components/BackgroundVideo3D';
import HeroSection from './components/HeroSection';
import AboutWhySection from './components/AboutWhySection';
import TracksHighlightsSection from './components/TracksHighlightsSection';
import TimelinePrizesSection from './components/TimelinePrizesSection';
import ProcessFaqCtaFooter from './components/ProcessFaqCtaFooter';
import './Home.css';

// Maps all page sections to the 6 primary navbar highlights
const SECTION_TO_NAV = {
  home: 'home',
  about: 'about',
  'why-participate': 'about',
  tracks: 'tracks',
  highlights: 'tracks',
  timeline: 'timeline',
  prizes: 'prizes',
  sponsors: 'prizes',
  'registration-process': 'faq',
  faq: 'faq',
  coordinators: 'coordinators',
  cta: 'coordinators',
};

export default function Home() {
  const { isAuthenticated } = useAuth();
  const prefersReduced = useReducedMotion();
  const lenisRef = useRef(null);

  const [stats, setStats] = useState({ participants: 0, teams: 0, submissions: 0 });
  const [mobileNav, setMobileNav] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showBackTop, setShowBackTop] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  // Real-time Firebase settings & rounds
  const { data: settings } = useRealtime('settings');
  const { data: roundsData } = useRealtime('rounds');

  const eventStart = settings?.event?.startDate || null;
  const registrationOpen = settings?.event?.registrationOpen !== false;
  const minTeamSize = settings?.event?.minTeamSize || 2;
  const maxTeamSize = settings?.event?.maxTeamSize || 4;
  const countdown = useCountdown(eventStart);

  const tracks = useMemo(() => {
    if (!settings?.tracks) return [];
    return Object.entries(settings.tracks).map(([id, t]) => ({ id, ...t }));
  }, [settings]);

  const rounds = useMemo(() => {
    if (!roundsData) return [];
    return Object.entries(roundsData)
      .map(([id, r]) => ({ id, ...r }))
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [roundsData]);

  const sponsors = useMemo(() => {
    if (!settings?.sponsors) return [];
    return Array.isArray(settings.sponsors)
      ? settings.sponsors
      : Object.entries(settings.sponsors).map(([id, s]) => ({ id, ...s }));
  }, [settings]);

  const partners = useMemo(() => {
    if (!settings?.partners) return [];
    return Array.isArray(settings.partners)
      ? settings.partners
      : Object.entries(settings.partners).map(([id, p]) => ({ id, ...p }));
  }, [settings]);

  const prizes = settings?.prizes || {};
  const aboutData = settings?.about || {};

  // Live RTDB stats listener
  useEffect(() => {
    const unsub = listenToStats((updater) => {
      setStats((prev) => updater(prev));
    });
    return () => unsub();
  }, []);

  // Lenis smooth scrolling (disabled if prefers-reduced-motion is enabled)
  useEffect(() => {
    if (prefersReduced) {
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    let rafId;
    const raf = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [prefersReduced]);

  // Navbar backdrop & back-to-top visibility
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 48);
      setShowBackTop(y > 520);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // IntersectionObserver for active section highlight in sticky navbar
  useEffect(() => {
    const ids = Object.keys(SECTION_TO_NAV);
    const elements = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (elements.length === 0) return;

    const ratios = new Map();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          ratios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        });

        let bestId = null;
        let bestRatio = 0;
        for (const [id, ratio] of ratios.entries()) {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        }

        if (bestId && SECTION_TO_NAV[bestId]) {
          setActiveSection(SECTION_TO_NAV[bestId]);
        }
      },
      {
        rootMargin: '-22% 0px -48% 0px',
        threshold: [0, 0.15, 0.35, 0.6],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sponsors.length, partners.length]);

  const scrollToSection = useCallback(
    (id) => {
      setMobileNav(false);
      const el = document.getElementById(id);
      if (!el) return;
      if (lenisRef.current) {
        lenisRef.current.scrollTo(el, { offset: -72 });
      } else {
        el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
      }
    },
    [prefersReduced]
  );

  const scrollToTop = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
    }
  }, [prefersReduced]);

  return (
    <div className="home-page">
      <BackgroundVideo3D prefersReduced={prefersReduced} />
      <AnimatedBackground variant="home" theme="neural" zIndex={1} />

      <HomeNavbar
        activeSection={activeSection}
        scrolled={scrolled}
        mobileNav={mobileNav}
        setMobileNav={setMobileNav}
        onNavigate={scrollToSection}
        isAuthenticated={isAuthenticated}
      />

      <main>
        {/* 1. Hero Section */}
        <HeroSection
          onNavigate={scrollToSection}
          eventStart={eventStart}
          countdown={countdown}
          registrationOpen={registrationOpen}
          isAuthenticated={isAuthenticated}
        />

        {/* 2. About HEXONA & 3. Why Participate */}
        <AboutWhySection
          aboutData={aboutData}
          minTeamSize={minTeamSize}
          maxTeamSize={maxTeamSize}
          stats={stats}
        />

        {/* 4. Hackathon Tracks & 5. Event Highlights (Horizontal Scroll) */}
        <TracksHighlightsSection tracks={tracks} isAuthenticated={isAuthenticated} />

        {/* 6. Event Timeline, 7. Prizes & Rewards, 8. Sponsors & Partners */}
        <TimelinePrizesSection
          rounds={rounds}
          prizes={prizes}
          sponsors={sponsors}
          partners={partners}
        />

        {/* 9. Registration Process, 10. FAQ, 11. Final CTA, 12. Footer */}
        <ProcessFaqCtaFooter
          minTeamSize={minTeamSize}
          maxTeamSize={maxTeamSize}
          aboutData={aboutData}
          eventStart={eventStart}
          isAuthenticated={isAuthenticated}
          onNavigate={scrollToSection}
        />
      </main>

      {/* Floating Back-to-Top Button */}
      <AnimatePresence>
        {showBackTop && (
          <motion.button
            type="button"
            className="hx-back-to-top"
            onClick={scrollToTop}
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.85, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.85, y: 12 }}
            whileHover={prefersReduced ? undefined : { scale: 1.08 }}
            whileTap={prefersReduced ? undefined : { scale: 0.95 }}
            aria-label="Back to top"
          >
            <ArrowUp size={20} />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
