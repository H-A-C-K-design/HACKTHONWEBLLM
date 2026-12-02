import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import {
  Sparkles,
  ArrowDown,
  Brain,
  Cpu,
  Network,
  Terminal,
  Clock,
  ArrowRight,
  Compass,
} from 'lucide-react';
import Robot3D from '../../../components/Robot3D';
import { padNumber } from '../../../utils/formatDate';

const TAGLINE = 'Build. Prompt. Dominate.';

export default function HeroSection({
  onNavigate,
  eventStart,
  countdown,
  registrationOpen = true,
  isAuthenticated,
}) {
  const heroRef = useRef(null);
  const prefersReduced = useReducedMotion();
  const [typedLength, setTypedLength] = useState(prefersReduced ? TAGLINE.length : 0);

  // Subtle parallax depth on scroll
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const bgParallaxY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const visualParallaxY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const textParallaxY = useTransform(scrollYProgress, [0, 1], ['0%', '8%']);

  useEffect(() => {
    if (prefersReduced) return;
    let count = 0;
    const interval = setInterval(() => {
      count += 1;
      setTypedLength(count);
      if (count >= TAGLINE.length) clearInterval(interval);
    }, 65);
    return () => clearInterval(interval);
  }, [prefersReduced]);

  const displayedTagline = prefersReduced ? TAGLINE : TAGLINE.slice(0, typedLength);
  const hasValidCountdown = Boolean(eventStart && eventStart > 0);

  return (
    <section id="home" ref={heroRef} className="hx-hero">
      {/* Parallax Atmospheric Orbs & Floating Micro-Particles */}
      <motion.div
        className="hx-hero-backdrop"
        style={prefersReduced ? undefined : { y: bgParallaxY }}
        aria-hidden="true"
      >
        <div className="hx-orb hx-orb-purple" />
        <div className="hx-orb hx-orb-blue" />
        <div className="hx-orb hx-orb-cyan" />
        <span className="hx-particle p-1" />
        <span className="hx-particle p-2" />
        <span className="hx-particle p-3" />
        <span className="hx-particle p-4" />
        <span className="hx-particle p-5" />
        <span className="hx-particle p-6" />
      </motion.div>

      <div className="hx-container hx-hero-grid">
        {/* Left Editorial Stack */}
        <motion.div
          className="hx-hero-copy"
          style={prefersReduced ? undefined : { y: textParallaxY }}
        >
          <motion.div
            className="hx-hero-brand-lockup"
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08 }}
          >
            <span className="hx-brand-name">HEXONA</span>
            <span className="hx-brand-sub-pill">LLM HACKATHON</span>
          </motion.div>

          <motion.h1
            className="hx-hero-headline"
            initial={prefersReduced ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
          >
            Architect <span className="hx-gradient-text">Autonomous Intelligence</span>
          </motion.h1>

          <motion.div
            className="hx-hero-tagline"
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.25 }}
          >
            <Terminal size={16} aria-hidden="true" />
            <span>{displayedTagline}</span>
            <span className="hx-type-cursor" aria-hidden="true">
              _
            </span>
          </motion.div>

          <motion.p
            className="hx-hero-desc"
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            Build intelligent, agentic applications powered by Large Language Models at Sanjivani
            University. Form a squad, solve real-world challenges, and deploy live prototypes with
            real-time mentorship.
          </motion.p>

          <motion.div
            className="hx-hero-actions"
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.38 }}
          >
            <Link
              to={isAuthenticated ? '/dashboard/registration' : '/register'}
              className="hx-btn hx-btn-primary hx-btn-lg"
            >
              <Sparkles size={18} />
              <span>{isAuthenticated ? 'Go to Squad Registration' : 'Register Now'}</span>
              <ArrowRight size={17} />
            </Link>

            <button
              type="button"
              className="hx-btn hx-btn-secondary hx-btn-lg"
              onClick={() => onNavigate('about')}
            >
              <Compass size={18} />
              <span>Explore Hackathon</span>
            </button>
          </motion.div>

          {/* Countdown / Authentic Status */}
          <motion.div
            className="hx-hero-status-wrap"
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.48 }}
          >
            {hasValidCountdown ? (
              <div className="hx-countdown-grid" aria-label="Event countdown timer">
                {[
                  { val: countdown.days, label: 'Days' },
                  { val: countdown.hours, label: 'Hours' },
                  { val: countdown.minutes, label: 'Mins' },
                  { val: countdown.seconds, label: 'Secs' },
                ].map((unit) => (
                  <div key={unit.label} className="hx-countdown-tile">
                    <span className="hx-countdown-val">{padNumber(unit.val)}</span>
                    <span className="hx-countdown-label">{unit.label}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="hx-hero-status-pill">
                <Clock size={15} className="hx-cyan-icon" aria-hidden="true" />
                <span>
                  Event dates announced soon •{' '}
                  <strong>
                    {registrationOpen ? 'Portal Registration Open' : 'Registration Closed'}
                  </strong>
                </span>
              </div>
            )}
          </motion.div>
        </motion.div>

        {/* Right 3D AI-9 Visual Stage */}
        <motion.div
          className="hx-hero-visual"
          style={prefersReduced ? undefined : { y: visualParallaxY }}
          initial={prefersReduced ? false : { opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.85, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="hx-visual-stage">
            {/* Orbital Holographic Rings */}
            <div className="hx-orbit-ring ring-outer" aria-hidden="true" />
            <div className="hx-orbit-ring ring-mid" aria-hidden="true" />
            <div className="hx-orbit-ring ring-inner" aria-hidden="true" />
            <div className="hx-visual-aura" aria-hidden="true" />

            {/* Live Three.js AI-9 Mascot with image fallback */}
            <div className="hx-robot-frame">
              <Robot3D size="hero" className="hx-robot-canvas" />
            </div>

            {/* Floating Neural HUD Chips */}
            <motion.div
              className="hx-hud-chip chip-tl"
              animate={prefersReduced ? undefined : { y: [0, -10, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Brain size={15} />
              <span>LLM Reasoning</span>
            </motion.div>

            <motion.div
              className="hx-hud-chip chip-tr"
              animate={prefersReduced ? undefined : { y: [0, -8, 0] }}
              transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut', delay: 0.7 }}
            >
              <Cpu size={15} />
              <span>AI-9 Core</span>
            </motion.div>

            <motion.div
              className="hx-hud-chip chip-bl"
              animate={prefersReduced ? undefined : { y: [0, -9, 0] }}
              transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
            >
              <Network size={15} />
              <span>Multi-Agent Grid</span>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Scroll Down Cue */}
      <motion.button
        type="button"
        className="hx-scroll-cue"
        onClick={() => onNavigate('about')}
        animate={prefersReduced ? undefined : { y: [0, 8, 0] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        aria-label="Scroll to About HEXONA"
      >
        <span>Scroll to Explore</span>
        <ArrowDown size={16} />
      </motion.button>
    </section>
  );
}
