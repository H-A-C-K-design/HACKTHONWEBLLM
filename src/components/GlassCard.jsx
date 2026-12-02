import { motion } from 'framer-motion';

/**
 * GlassCard — Glassmorphism card with futuristic HUD corners.
 */
export default function GlassCard({
  children,
  className = '',
  hover = true,
  hudCorners = true,
  padding = '24px',
  style = {},
  onClick,
  ...props
}) {
  return (
    <motion.div
      className={`glass-card ${className}`}
      onClick={onClick}
      whileHover={hover ? { y: -4, scale: 1.008 } : {}}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      style={{
        position: 'relative',
        background: 'rgba(14, 17, 34, 0.68)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        border: '1px solid rgba(139, 92, 246, 0.24)',
        borderRadius: '16px',
        padding,
        cursor: onClick ? 'pointer' : 'default',
        overflow: 'hidden',
        ...style,
      }}
      {...props}
    >
      {/* Neural shimmer overlay on hover */}
      {hover && (
        <div
          className="card-shimmer"
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(135deg, transparent 0%, rgba(56,189,248,0.06) 50%, rgba(139,92,246,0.06) 100%)',
            opacity: 0,
            transition: 'opacity 0.3s ease',
            pointerEvents: 'none',
            borderRadius: 'inherit',
          }}
        />
      )}

      {/* HUD Corners */}
      {hudCorners && (
        <>
          <span style={{ ...cornerStyle, top: -1, left: -1, borderTop: '2px solid', borderLeft: '2px solid', borderColor: '#22D3EE' }} />
          <span style={{ ...cornerStyle, top: -1, right: -1, borderTop: '2px solid', borderRight: '2px solid', borderColor: '#8B5CF6' }} />
          <span style={{ ...cornerStyle, bottom: -1, left: -1, borderBottom: '2px solid', borderLeft: '2px solid', borderColor: '#8B5CF6' }} />
          <span style={{ ...cornerStyle, bottom: -1, right: -1, borderBottom: '2px solid', borderRight: '2px solid', borderColor: '#22D3EE' }} />
        </>
      )}

      <div style={{ position: 'relative', zIndex: 1 }}>{children}</div>

      <style>{`
        .glass-card:hover .card-shimmer { opacity: 1 !important; }
        .glass-card:hover {
          border-color: rgba(56, 189, 248, 0.45) !important;
          box-shadow: 0 12px 32px rgba(37, 99, 235, 0.22), 0 0 22px rgba(139, 92, 246, 0.16);
        }
      `}</style>
    </motion.div>
  );
}

const cornerStyle = {
  position: 'absolute',
  width: '14px',
  height: '14px',
  pointerEvents: 'none',
  zIndex: 2,
};
