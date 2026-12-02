import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from 'framer-motion';
import {
  Bot,
  HeartPulse,
  GraduationCap,
  Sparkles,
  Brain,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Users,
  Radio,
  UploadCloud,
  LifeBuoy,
  Award,
  Cpu,
} from 'lucide-react';
import { NeuralCard, SectionHeading } from './MotionPrimitives';

// Exact registration tracks defined in EventRegistration.jsx when RTDB settings/tracks is not overridden
const DEFAULT_REGISTRATION_TRACKS = [
  {
    id: 'agents',
    title: 'LLM Agents & Multi-Agent Systems',
    tag: 'AGENTIC AI',
    description:
      'Design autonomous tool-calling agents, multi-agent orchestration pipelines, and self-correcting reasoning systems built for complex workflows.',
  },
  {
    id: 'healthcare',
    title: 'Healthcare & Biotech Intelligence',
    tag: 'CLINICAL & BIO AI',
    description:
      'Build trustworthy language-model assistants for clinical triage, medical knowledge retrieval, patient guidance, and biomedical research.',
  },
  {
    id: 'education',
    title: 'Next-Gen Education & Learning',
    tag: 'EDTECH & TUTORING',
    description:
      'Create personalized AI tutors, interactive curriculum synthesizers, automated assessment tools, and accessible campus learning companions.',
  },
  {
    id: 'open',
    title: 'Open Innovation & Bleeding Edge LLMs',
    tag: 'OPEN FRONTIER',
    description:
      'Pitch ambitious, original LLM applications across developer tooling, civic infrastructure, multimodal workflows, or creative computation.',
  },
];

// Genuine platform & event highlights grounded in the existing HEXONA-LLM system
const EVENT_HIGHLIGHTS = [
  {
    code: '01',
    tag: 'SQUAD PORTAL',
    icon: Users,
    title: '6-Character Squad Invite System',
    desc: 'Create a squad or join teammates in seconds using unique verified access codes with real-time member roster syncing.',
    accent: 'purple',
  },
  {
    code: '02',
    tag: 'LIVE TELEMETRY',
    icon: Radio,
    title: 'Real-Time Committee Broadcasts',
    desc: 'Receive instant Normal, Important, and Urgent announcements directly inside your dashboard with live unread tracking.',
    accent: 'cyan',
  },
  {
    code: '03',
    tag: 'SUBMISSION TERMINAL',
    icon: UploadCloud,
    title: 'Multi-Round Deliverable Pipeline',
    desc: 'Submit PPT/PDF presentations, GitHub repositories, and demo video links per stage with live deadline countdown enforcement.',
    accent: 'blue',
  },
  {
    code: '04',
    tag: 'MENTORSHIP HUB',
    icon: LifeBuoy,
    title: 'Office Hours & Support Tickets',
    desc: 'Join scheduled mentorship sessions with one-click .ics calendar exports and resolve technical or LLM API questions via reply threads.',
    accent: 'purple',
  },
  {
    code: '05',
    tag: 'EVALUATION',
    icon: Award,
    title: 'Structured Scoring & Feedback',
    desc: 'Track submission review status (Submitted, Under Review, Shortlisted) and inspect transparent reviewer scores and comments.',
    accent: 'cyan',
  },
  {
    code: '06',
    tag: 'MASCOT SYSTEM',
    icon: Cpu,
    title: 'Interactive 3D AI-9 Companion',
    desc: 'Powered by real-time Three.js WebGL rendering and neural canvas telemetry across the landing page, auth flow, and dashboard.',
    accent: 'blue',
  },
];

const TRACK_ICONS = [Bot, HeartPulse, GraduationCap, Sparkles, Brain];

export default function TracksHighlightsSection({ tracks = [], isAuthenticated }) {
  const displayTracks = tracks.length > 0 ? tracks : DEFAULT_REGISTRATION_TRACKS;

  const zoneRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const prefersReduced = useReducedMotion();

  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [maxShift, setMaxShift] = useState(0);

  useEffect(() => {
    const updateMetrics = () => {
      const desktop = window.innerWidth >= 1024;
      setIsDesktop(desktop);
      if (trackRef.current && viewportRef.current) {
        const shift = Math.max(0, trackRef.current.scrollWidth - viewportRef.current.clientWidth);
        setMaxShift(shift);
      }
    };

    updateMetrics();
    const ro = new ResizeObserver(updateMetrics);
    if (trackRef.current) ro.observe(trackRef.current);
    if (viewportRef.current) ro.observe(viewportRef.current);
    window.addEventListener('resize', updateMetrics);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateMetrics);
    };
  }, []);

  const useStickyScroll = isDesktop && !prefersReduced && maxShift > 0;

  const { scrollYProgress } = useScroll({
    target: zoneRef,
    offset: ['start start', 'end end'],
  });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 130, damping: 24 });
  const xTranslate = useTransform(smoothProgress, [0.04, 0.94], [0, -maxShift]);

  const handleHorizontalStep = (dir) => {
    if (useStickyScroll && zoneRef.current) {
      const zoneTop = zoneRef.current.getBoundingClientRect().top + window.scrollY;
      const zoneSpan = zoneRef.current.offsetHeight - window.innerHeight;
      if (zoneSpan <= 0) return;
      const targetScroll = Math.min(
        zoneTop + zoneSpan,
        Math.max(zoneTop, window.scrollY + dir * (zoneSpan * 0.34))
      );
      window.scrollTo({ top: targetScroll, behavior: 'smooth' });
    } else if (viewportRef.current) {
      viewportRef.current.scrollBy({
        left: dir * 340,
        behavior: prefersReduced ? 'auto' : 'smooth',
      });
    }
  };

  return (
    <>
      {/* 4. HACKATHON TRACKS */}
      <section id="tracks" className="hx-section hx-tracks-section">
        <div className="hx-container">
          <SectionHeading
            eyebrow="03 // HACKATHON TRACKS"
            title={
              <>
                Domains of <span className="hx-gradient-text">Intelligence</span>
              </>
            }
            subtitle={
              tracks.length > 0
                ? 'Live hackathon themes configured for HEXONA-LLM. Choose your domain when forming a squad.'
                : 'Core themes available in the HEXONA-LLM squad registration portal. Select your focus area upon forming your team.'
            }
          />

          <div className="hx-tracks-grid">
            {displayTracks.map((track, idx) => {
              const Icon = TRACK_ICONS[idx % TRACK_ICONS.length];
              const num = String(idx + 1).padStart(2, '0');
              return (
                <NeuralCard key={track.id || track.title} as="article" delay={idx * 0.08} className="hx-track-card">
                  <div className="hx-track-top">
                    <span className="hx-track-num">{num}</span>
                    <div className="hx-icon-box hx-icon-cyan">
                      <Icon size={22} />
                    </div>
                  </div>
                  <span className="hx-card-tag">{track.tag || `TRACK ${num}`}</span>
                  <h3 className="hx-card-title">{track.title}</h3>
                  <p className="hx-card-desc">
                    {track.description || 'Build an innovative LLM-powered solution tailored to this domain.'}
                  </p>
                  <div className="hx-track-footer">
                    <Link
                      to={isAuthenticated ? '/dashboard/registration' : '/register'}
                      className="hx-inline-link"
                    >
                      <span>Choose in Registration</span>
                      <ArrowUpRight size={15} />
                    </Link>
                  </div>
                </NeuralCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. EVENT HIGHLIGHTS (Horizontal Scrolling Showcase) */}
      <section
        id="highlights"
        ref={zoneRef}
        className={`hx-highlights-zone ${useStickyScroll ? 'is-sticky-mode' : 'is-rail-mode'}`}
      >
        <div className={useStickyScroll ? 'hx-horiz-sticky' : 'hx-horiz-static'}>
          <div className="hx-container hx-horiz-head">
            <div className="hx-horiz-head-copy">
              <span className="hx-eyebrow">
                <span className="hx-eyebrow-dot" aria-hidden="true" />
                04 // EVENT HIGHLIGHTS
              </span>
              <h2 className="hx-title hx-title-left">
                Inside the <span className="hx-gradient-text">HEXONA Experience</span>
              </h2>
              <p className="hx-subtitle hx-subtitle-left">
                Engineered as a live mission-control platform — from instant squad codes to real-time judging telemetry.
              </p>
            </div>

            <div className="hx-horiz-controls">
              <button
                type="button"
                className="hx-circle-btn"
                onClick={() => handleHorizontalStep(-1)}
                aria-label="Scroll highlights left"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                className="hx-circle-btn"
                onClick={() => handleHorizontalStep(1)}
                aria-label="Scroll highlights right"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div ref={viewportRef} className="hx-horiz-viewport">
            <motion.div
              ref={trackRef}
              className="hx-horiz-track"
              style={useStickyScroll ? { x: xTranslate } : undefined}
            >
              {EVENT_HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <article key={item.code} className={`hx-highlight-card accent-${item.accent}`}>
                    <div className="hx-highlight-meta">
                      <span className="hx-highlight-code">{item.code}</span>
                      <span className="hx-card-tag">{item.tag}</span>
                    </div>
                    <div className="hx-highlight-icon">
                      <Icon size={24} />
                    </div>
                    <h3 className="hx-card-title">{item.title}</h3>
                    <p className="hx-card-desc">{item.desc}</p>
                  </article>
                );
              })}
            </motion.div>
          </div>

          {useStickyScroll && (
            <div className="hx-container hx-horiz-progress-wrap" aria-hidden="true">
              <div className="hx-horiz-progress-track">
                <motion.div
                  className="hx-horiz-progress-fill"
                  style={{ scaleX: smoothProgress }}
                />
              </div>
              <span className="hx-horiz-hint">Scroll to explore modules</span>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
