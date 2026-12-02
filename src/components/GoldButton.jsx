import { motion } from 'framer-motion';

/**
 * GoldButton — Primary (purple-blue-cyan gradient) or secondary (cyan-outlined) button.
 * Component name & API preserved for full compatibility across Auth and Dashboard.
 */
export default function GoldButton({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = false,
  type = 'button',
  onClick,
  className = '',
  style = {},
  icon,
  ...props
}) {
  const sizes = {
    sm: { padding: '8px 20px', fontSize: '0.85rem' },
    md: { padding: '12px 28px', fontSize: '0.95rem' },
    lg: { padding: '16px 36px', fontSize: '1.05rem' },
  };

  const isPrimary = variant === 'primary';

  const baseStyle = {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    fontFamily: "'Inter', sans-serif",
    fontWeight: 600,
    border: 'none',
    borderRadius: '10px',
    cursor: disabled ? 'not-allowed' : 'pointer',
    overflow: 'hidden',
    width: fullWidth ? '100%' : 'auto',
    opacity: disabled ? 0.5 : 1,
    letterSpacing: '0.02em',
    transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
    ...sizes[size],
    ...(isPrimary
      ? {
          background: 'linear-gradient(135deg, #7C3AED 0%, #2563EB 55%, #06B6D4 100%)',
          color: '#FFFFFF',
          boxShadow: '0 6px 20px rgba(59, 130, 246, 0.35)',
        }
      : {
          background: 'rgba(15, 23, 42, 0.55)',
          color: '#67E8F9',
          border: '1px solid rgba(56, 189, 248, 0.45)',
          boxShadow: 'none',
        }),
    ...style,
  };

  return (
    <motion.button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`gold-btn ${isPrimary ? 'is-primary' : 'is-secondary'} ${className}`}
      style={baseStyle}
      whileHover={!disabled ? { scale: 1.02, y: -2 } : {}}
      whileTap={!disabled ? { scale: 0.98 } : {}}
      {...props}
    >
      {/* Shimmer sweep */}
      <span
        className="btn-shimmer"
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.24) 50%, transparent 100%)',
          transform: 'translateX(-100%)',
          transition: 'transform 0.6s ease',
          pointerEvents: 'none',
        }}
      />

      {loading ? (
        <span
          className="btn-loader"
          style={{
            width: '18px',
            height: '18px',
            border: `2px solid ${isPrimary ? 'rgba(255,255,255,0.35)' : 'rgba(103,232,249,0.3)'}`,
            borderTop: `2px solid ${isPrimary ? '#FFFFFF' : '#67E8F9'}`,
            borderRadius: '50%',
            animation: 'spin 0.6s linear infinite',
          }}
        />
      ) : (
        <>
          {icon && <span style={{ display: 'flex', alignItems: 'center' }}>{icon}</span>}
          <span style={{ position: 'relative', zIndex: 1 }}>{children}</span>
        </>
      )}

      <style>{`
        .gold-btn:hover .btn-shimmer { transform: translateX(100%) !important; }
        .gold-btn.is-primary:hover {
          box-shadow: 0 10px 28px rgba(34, 211, 238, 0.35), 0 0 20px rgba(139, 92, 246, 0.3);
        }
        .gold-btn.is-secondary:hover {
          background: rgba(59, 130, 246, 0.14);
          border-color: rgba(34, 211, 238, 0.8);
          color: #FFFFFF;
        }
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>
    </motion.button>
  );
}
