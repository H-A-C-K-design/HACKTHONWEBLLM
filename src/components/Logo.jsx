import { motion } from 'framer-motion';

/**
 * HEXONA LLM Hackathon Official Logo Component
 * Variants:
 * - 'full': Official HEXONA emblem & typography artwork (/assets/hexona-logo.png)
 * - 'icon': Compact square cyber-emblem mark (/assets/hexona-icon.png)
 */
export default function Logo({
  variant = 'full',
  size = 56,
  className = '',
}) {
  return (
    <div
      className={`logo-wrapper ${className}`}
      style={{ display: 'inline-flex', alignItems: 'center', lineHeight: 0 }}
    >
      {variant === 'icon' ? (
        <img
          src="/assets/hexona-icon.png"
          alt="HEXONA Emblem"
          width={size}
          height={size}
          decoding="async"
          style={{
            width: `${size}px`,
            height: `${size}px`,
            objectFit: 'contain',
            display: 'block',
            filter: 'drop-shadow(0 0 10px rgba(139, 92, 246, 0.35))',
          }}
        />
      ) : (
        <motion.img
          src="/assets/hexona-logo.png"
          alt="HEXONA LLM Hackathon — Build. Innovate. Transform."
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35 }}
          decoding="async"
          style={{
            height: `${size}px`,
            width: 'auto',
            maxWidth: '100%',
            objectFit: 'contain',
            display: 'block',
            filter: 'drop-shadow(0 0 14px rgba(139, 92, 246, 0.25))',
          }}
        />
      )}
    </div>
  );
}
