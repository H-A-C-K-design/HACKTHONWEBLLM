import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  motion,
  animate,
  useInView,
  useMotionValue,
  useReducedMotion,
} from 'framer-motion';
import { useDashboardScroll } from './dashboardScrollStore';

/**
 * Renders route-level filter pills, search inputs, or action buttons directly
 * into the condensing sticky topbar so they stay accessible on scroll.
 */
export function StickyHeaderSlot({ children }) {
  const { filtersContainer } = useDashboardScroll();
  if (!filtersContainer) return null;
  return createPortal(children, filtersContainer);
}

/**
 * Scroll-spy section wrapper — automatically discovered by DashboardScrollProvider.
 */
export function SpySection({ id, label, className = '', children }) {
  return (
    <section
      id={id}
      data-spy-section={label}
      className={`dash-spy-section ${className}`}
    >
      {children}
    </section>
  );
}

/**
 * Animates an integer count from 0 to `value` once the element scrolls into view.
 * Updates DOM textContent directly via Framer Motion value subscription for 60fps smoothness.
 */
export function CountUpNumber({
  value = 0,
  duration = 1.05,
  prefix = '',
  suffix = '',
}) {
  const prefersReduced = useReducedMotion();
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.35 });
  const target = Number.isFinite(Number(value)) ? Math.max(0, Number(value)) : 0;
  const motionValue = useMotionValue(prefersReduced ? target : 0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const format = (v) =>
      `${prefix}${Math.round(v).toLocaleString()}${suffix}`;

    el.textContent = format(motionValue.get());
    const unsub = motionValue.on('change', (latest) => {
      if (ref.current) {
        ref.current.textContent = format(latest);
      }
    });
    return () => unsub();
  }, [motionValue, prefix, suffix]);

  useEffect(() => {
    if (!isInView && !prefersReduced) return undefined;

    if (prefersReduced) {
      motionValue.set(target);
      return undefined;
    }

    const controls = animate(motionValue, target, {
      duration,
      ease: [0.16, 1, 0.3, 1],
    });
    return () => controls.stop();
  }, [isInView, target, duration, prefersReduced, motionValue]);

  return (
    <span ref={ref} style={{ fontVariantNumeric: 'tabular-nums' }}>
      {`${prefix}${prefersReduced ? Math.round(target).toLocaleString() : 0}${suffix}`}
    </span>
  );
}

const staggerContainerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.04,
    },
  },
};

const staggerCardVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.985 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.45,
      ease: [0.16, 1, 0.3, 1],
    },
  },
};

/**
 * Staggered grid/stack reveal container triggered on scroll into view.
 */
export function StaggerRevealGroup({
  className = '',
  style,
  children,
  amount = 0.12,
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <div className={className} style={style}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      className={className}
      style={style}
      variants={staggerContainerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Individual staggered item inside StaggerRevealGroup.
 */
export function StaggerRevealItem({ className = '', style, children }) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <div className={className} style={style}>
        {children}
      </div>
    );
  }

  return (
    <motion.div className={className} style={style} variants={staggerCardVariants}>
      {children}
    </motion.div>
  );
}

function buildSmoothSvgPath(points) {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
}

/**
 * Responsive SVG line chart that smoothly draws its strokes and reveals
 * gradient area + data nodes when scrolled into view.
 */
export function ScrollLineChart({
  labels = [],
  series = [],
  height = 240,
  emptyTitle = 'Awaiting Activity Data',
  emptyDescription = 'Real-time telemetry curves will plot automatically as events occur.',
}) {
  const prefersReduced = useReducedMotion();
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const count = labels.length;
  const allValues = series.flatMap((s) => s.data || []);
  const hasAnyPoints = count > 0 && series.length > 0;

  if (!hasAnyPoints) {
    return (
      <div className="dash-chart-empty">
        <p className="dash-chart-empty-title">{emptyTitle}</p>
        <p className="dash-chart-empty-desc">{emptyDescription}</p>
      </div>
    );
  }

  const width = 680;
  const padLeft = 42;
  const padRight = 20;
  const padTop = 20;
  const padBottom = 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const rawMax = allValues.length > 0 ? Math.max(...allValues) : 0;
  const maxY = Math.max(1, Math.ceil(rawMax * 1.15));
  const yTicks = [0, 0.25, 0.5, 0.75, 1];

  const getPointCoords = (data) =>
    labels.map((_, idx) => {
      const val = Number(data[idx] ?? 0);
      const xRatio = count > 1 ? idx / (count - 1) : 0.5;
      const x = padLeft + xRatio * plotW;
      const y = padTop + plotH - (val / maxY) * plotH;
      return { x, y, val };
    });

  const activeIdx =
    hoveredIdx !== null && hoveredIdx < count ? hoveredIdx : null;
  const hoveredX =
    activeIdx !== null
      ? padLeft + (count > 1 ? activeIdx / (count - 1) : 0.5) * plotW
      : null;

  return (
    <div
      className="dash-chart-wrap"
      onMouseLeave={() => setHoveredIdx(null)}
    >
      {/* Series Legend */}
      <div className="dash-chart-legend">
        {series.map((s) => (
          <div key={s.id} className="dash-chart-legend-item">
            <span
              className="dash-chart-legend-dot"
              style={{
                background: s.color,
                boxShadow: `0 0 8px ${s.color}`,
              }}
            />
            <span>{s.label}</span>
          </div>
        ))}
        {activeIdx !== null && (
          <div className="dash-chart-readout">
            <span className="dash-chart-readout-label">{labels[activeIdx]}:</span>
            {series.map((s) => (
              <span
                key={s.id}
                className="dash-chart-readout-val"
                style={{ color: s.color }}
              >
                {s.label} <strong>{s.data[activeIdx] ?? 0}</strong>
              </span>
            ))}
          </div>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="dash-chart-svg"
        role="img"
        aria-label="Telemetry trend line chart"
      >
        <defs>
          {series.map((s) => (
            <linearGradient
              key={s.id}
              id={`dash-area-${s.id}`}
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0%" stopColor={s.color} stopOpacity="0.34" />
              <stop offset="100%" stopColor={s.color} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>

        {/* Horizontal subtle guide lines */}
        {yTicks.map((t) => {
          const y = padTop + plotH - t * plotH;
          const labelVal = Math.round(t * maxY);
          return (
            <g key={t}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="rgba(148, 163, 184, 0.12)"
                strokeDasharray={t === 0 ? undefined : '4 4'}
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                fill="rgba(148, 163, 184, 0.72)"
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
              >
                {labelVal}
              </text>
            </g>
          );
        })}

        {/* Hover vertical crosshair */}
        {hoveredX !== null && (
          <line
            x1={hoveredX}
            y1={padTop}
            x2={hoveredX}
            y2={padTop + plotH}
            stroke="rgba(56, 189, 248, 0.38)"
            strokeDasharray="3 3"
          />
        )}

        {/* Area + Line + Points per series */}
        {series.map((s, sIdx) => {
          const pts = getPointCoords(s.data || []);
          const linePath = buildSmoothSvgPath(pts);
          const baseBottom = padTop + plotH;
          const areaPath =
            pts.length > 0
              ? `${linePath} L ${pts[pts.length - 1].x.toFixed(2)} ${baseBottom} L ${pts[0].x.toFixed(2)} ${baseBottom} Z`
              : '';

          return (
            <g key={s.id}>
              {pts.length > 1 && (
                <motion.path
                  d={areaPath}
                  fill={`url(#dash-area-${s.id})`}
                  initial={prefersReduced ? false : { opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.85, delay: 0.25 + sIdx * 0.1 }}
                />
              )}

              {pts.length > 1 && (
                <motion.path
                  d={linePath}
                  fill="none"
                  stroke={s.color}
                  strokeWidth="2.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ filter: `drop-shadow(0 0 8px ${s.color}66)` }}
                  initial={prefersReduced ? false : { pathLength: 0, opacity: 0.35 }}
                  whileInView={{ pathLength: 1, opacity: 1 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: 1.25,
                    delay: sIdx * 0.12,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                />
              )}

              {pts.map((pt, idx) => {
                const isActive = activeIdx === idx;
                return (
                  <motion.circle
                    key={`${s.id}-${idx}`}
                    cx={pt.x}
                    cy={pt.y}
                    r={isActive ? 5.5 : 3.6}
                    fill="#070916"
                    stroke={s.color}
                    strokeWidth={isActive ? 2.8 : 2.2}
                    initial={prefersReduced ? false : { scale: 0, opacity: 0 }}
                    whileInView={{ scale: 1, opacity: 1 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{
                      duration: 0.3,
                      delay: Math.min(1.1, 0.35 + idx * 0.06),
                    }}
                  />
                );
              })}
            </g>
          );
        })}

        {/* X-axis labels (thin out automatically if many points) */}
        {labels.map((lbl, idx) => {
          const step = count > 8 ? Math.ceil(count / 7) : 1;
          if (idx % step !== 0 && idx !== count - 1) return null;
          const x = padLeft + (count > 1 ? idx / (count - 1) : 0.5) * plotW;
          return (
            <text
              key={`${lbl}-${idx}`}
              x={x}
              y={height - 8}
              textAnchor="middle"
              fill={
                activeIdx === idx
                  ? '#67E8F9'
                  : 'rgba(148, 163, 184, 0.72)'
              }
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
            >
              {lbl}
            </text>
          );
        })}

        {/* Invisible vertical hover hit columns */}
        {labels.map((lbl, idx) => {
          const colW = count > 1 ? plotW / (count - 1) : plotW;
          const centerX = padLeft + (count > 1 ? idx / (count - 1) : 0.5) * plotW;
          return (
            <rect
              key={`hit-${lbl}-${idx}`}
              x={Math.max(padLeft, centerX - colW / 2)}
              y={padTop}
              width={Math.min(plotW, colW)}
              height={plotH}
              fill="transparent"
              style={{ cursor: 'crosshair' }}
              onMouseEnter={() => setHoveredIdx(idx)}
              onFocus={() => setHoveredIdx(idx)}
            />
          );
        })}
      </svg>
    </div>
  );
}
