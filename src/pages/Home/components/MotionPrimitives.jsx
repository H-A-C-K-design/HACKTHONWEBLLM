import { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * Shared scroll-triggered reveal wrapper using IntersectionObserver via Framer Motion whileInView.
 */
export function RevealSection({ children, delay = 0, y = 32, className = '' }) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{
        duration: prefersReduced ? 0 : 0.65,
        delay: prefersReduced ? 0 : delay,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      {children}
    </motion.div>
  );
}

/**
 * SectionHeading — Consistent editorial header with mono eyebrow, gradient title, and subtitle.
 */
export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  className = '',
}) {
  return (
    <RevealSection className={`hx-section-header hx-align-${align} ${className}`}>
      {eyebrow && (
        <span className="hx-eyebrow">
          <span className="hx-eyebrow-dot" aria-hidden="true" />
          {eyebrow}
        </span>
      )}
      <h2 className="hx-title">{title}</h2>
      {subtitle && <p className="hx-subtitle">{subtitle}</p>}
    </RevealSection>
  );
}

/**
 * NeuralCard — Glassmorphic interactive card with subtle 3D tilt & pointer spotlight.
 * Automatically disables 3D tilt when prefers-reduced-motion is enabled or on touch pointers.
 */
export function NeuralCard({
  children,
  className = '',
  tilt = true,
  delay = 0,
  as = 'div',
  ...props
}) {
  const cardRef = useRef(null);
  const prefersReduced = useReducedMotion();
  const [transformStyle, setTransformStyle] = useState({
    rotateX: 0,
    rotateY: 0,
    spotX: 50,
    spotY: 50,
    hovered: false,
  });

  const handleMouseMove = (e) => {
    if (prefersReduced || !tilt || !cardRef.current) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    setTransformStyle({
      rotateX: (0.5 - py) * 7,
      rotateY: (px - 0.5) * 7,
      spotX: px * 100,
      spotY: py * 100,
      hovered: true,
    });
  };

  const handleMouseLeave = () => {
    setTransformStyle((prev) => ({
      ...prev,
      rotateX: 0,
      rotateY: 0,
      hovered: false,
    }));
  };

  const MotionTag = as === 'article' ? motion.article : motion.div;

  return (
    <MotionTag
      ref={cardRef}
      className={`hx-card ${transformStyle.hovered ? 'is-hovered' : ''} ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      animate={
        prefersReduced
          ? undefined
          : {
              rotateX: transformStyle.rotateX,
              rotateY: transformStyle.rotateY,
            }
      }
      transition={{
        opacity: { duration: 0.55, delay: prefersReduced ? 0 : delay, ease: [0.16, 1, 0.3, 1] },
        y: { duration: 0.55, delay: prefersReduced ? 0 : delay, ease: [0.16, 1, 0.3, 1] },
        rotateX: { type: 'spring', stiffness: 260, damping: 24 },
        rotateY: { type: 'spring', stiffness: 260, damping: 24 },
      }}
      style={{
        transformPerspective: 1000,
        '--spot-x': `${transformStyle.spotX}%`,
        '--spot-y': `${transformStyle.spotY}%`,
      }}
      {...props}
    >
      <div className="hx-card-spotlight" aria-hidden="true" />
      <div className="hx-card-inner">{children}</div>
    </MotionTag>
  );
}
