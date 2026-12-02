import { useEffect, useRef, useMemo, useCallback } from 'react';

/**
 * AnimatedBackground — Game-scene & neural cosmos background with multiple layers.
 * Variants: 'home' (full intensity), 'auth' (medium), 'dashboard' (low).
 * Themes: 'gold' (default for Auth/Dashboard), 'neural' (purple/blue/cyan for Home).
 */
export default function AnimatedBackground({ variant = 'home', theme = 'neural', zIndex = -1 }) {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const particlesRef = useRef([]);
  const hexagonsRef = useRef([]);
  const streaksRef = useRef([]);
  const mouseRef = useRef({ x: -9999, y: -9999 });
  const reducedMotion = useRef(false);

  const isNeural = theme === 'neural';

  const config = useMemo(() => {
    const configs = {
      home: { particles: 48, hexagons: 7, streaks: 5, gridOpacity: 0, glowIntensity: 1 },
      auth: { particles: 30, hexagons: 5, streaks: 3, gridOpacity: 0.06, glowIntensity: 0.6 },
      dashboard: { particles: 20, hexagons: 3, streaks: 2, gridOpacity: 0.04, glowIntensity: 0.3 },
    };
    return configs[variant] || configs.home;
  }, [variant]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotion.current = mq.matches;
    const onChange = (e) => {
      reducedMotion.current = e.matches;
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const initParticles = useCallback(
    (width, height) => {
      const isMobile = width < 768;
      const count = isMobile ? Math.floor(config.particles * 0.45) : config.particles;
      particlesRef.current = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        size: Math.random() * 1.9 + 0.6,
        opacity: Math.random() * 0.45 + 0.18,
        tone: Math.random(),
      }));
    },
    [config.particles]
  );

  const initHexagons = useCallback(
    (width, height) => {
      hexagonsRef.current = Array.from({ length: config.hexagons }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 38 + 18,
        rotation: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 0.18,
        vy: -(Math.random() * 0.25 + 0.08),
        opacity: Math.random() * 0.11 + 0.03,
        filled: Math.random() > 0.65,
      }));
    },
    [config.hexagons]
  );

  const initStreaks = useCallback(
    (width, height) => {
      streaksRef.current = Array.from({ length: config.streaks }, () => ({
        x: Math.random() * width,
        y: Math.random() * -height,
        length: Math.random() * 75 + 35,
        speed: Math.random() * 1.8 + 0.9,
        opacity: Math.random() * 0.14 + 0.04,
      }));
    },
    [config.streaks]
  );

  const drawHex = useCallback((ctx, cx, cy, size, rotation) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 3) * i - Math.PI / 6;
      const x = size * Math.cos(angle);
      const y = size * Math.sin(angle);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.restore();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles(canvas.width, canvas.height);
      initHexagons(canvas.width, canvas.height);
      initStreaks(canvas.width, canvas.height);
    };

    resize();
    window.addEventListener('resize', resize);

    const handleMouse = (e) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('mousemove', handleMouse, { passive: true });

    let visible = true;
    const handleVisibility = () => {
      visible = !document.hidden;
    };
    document.addEventListener('visibilitychange', handleVisibility);

    let time = 0;

    const renderFrame = (advance) => {
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);
      if (advance) time += 0.005;

      // Layer 1: Atmospheric radial glows
      const glowX = width * 0.25 + Math.sin(time * 0.5) * width * 0.08;
      const glowY = height * 0.3 + Math.cos(time * 0.3) * height * 0.08;
      const grad1 = ctx.createRadialGradient(glowX, glowY, 0, glowX, glowY, width * 0.45);
      grad1.addColorStop(
        0,
        isNeural
          ? `rgba(139, 92, 246, ${0.09 * config.glowIntensity})`
          : `rgba(212, 175, 55, ${0.06 * config.glowIntensity})`
      );
      grad1.addColorStop(1, 'transparent');
      ctx.fillStyle = grad1;
      ctx.fillRect(0, 0, width, height);

      const glow2X = width * 0.78 + Math.cos(time * 0.4) * width * 0.07;
      const glow2Y = height * 0.55 + Math.sin(time * 0.6) * height * 0.07;
      const grad2 = ctx.createRadialGradient(glow2X, glow2Y, 0, glow2X, glow2Y, width * 0.38);
      grad2.addColorStop(
        0,
        isNeural
          ? `rgba(34, 211, 238, ${0.07 * config.glowIntensity})`
          : `rgba(212, 175, 55, ${0.04 * config.glowIntensity})`
      );
      grad2.addColorStop(1, 'transparent');
      ctx.fillStyle = grad2;
      ctx.fillRect(0, 0, width, height);

      // Layer 2: Perspective cyber grid
      if (config.gridOpacity > 0) {
        ctx.save();
        ctx.globalAlpha = config.gridOpacity;
        ctx.strokeStyle = isNeural ? 'rgba(96, 165, 250, 0.38)' : 'rgba(212, 175, 55, 0.4)';
        ctx.lineWidth = 0.6;

        const horizonY = height * 0.48;
        const gridOffset = (time * 45) % 60;

        for (let i = 0; i < 14; i++) {
          const t = i / 14;
          const y = horizonY + (height - horizonY) * Math.pow(t, 1.55) + gridOffset * t;
          if (y > height) continue;
          ctx.beginPath();
          const spread = 1 + t * 2;
          ctx.moveTo(width * 0.5 - width * spread * 0.5, y);
          ctx.lineTo(width * 0.5 + width * spread * 0.5, y);
          ctx.stroke();
        }

        for (let i = -8; i <= 8; i++) {
          ctx.beginPath();
          ctx.moveTo(width * 0.5, horizonY);
          ctx.lineTo(width * 0.5 + i * width * 0.15, height);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Layer 3: Floating hexagons
      hexagonsRef.current.forEach((hex) => {
        if (advance) {
          hex.y += hex.vy;
          hex.rotation += hex.rotSpeed;
          if (hex.y + hex.size < 0) {
            hex.y = height + hex.size;
            hex.x = Math.random() * width;
          }
        }

        ctx.save();
        ctx.globalAlpha = hex.opacity;
        drawHex(ctx, hex.x, hex.y, hex.size, hex.rotation);
        if (hex.filled) {
          ctx.fillStyle = isNeural ? 'rgba(139, 92, 246, 0.08)' : 'rgba(212, 175, 55, 0.05)';
          ctx.fill();
        }
        ctx.strokeStyle = isNeural ? 'rgba(56, 189, 248, 0.32)' : 'rgba(212, 175, 55, 0.3)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      });

      // Layer 4: Neural Particles with links
      const particles = particlesRef.current;
      particles.forEach((p) => {
        if (advance) {
          const dx = p.x - mouseRef.current.x;
          const dy = p.y - mouseRef.current.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 110 && dist > 0) {
            const force = ((110 - dist) / 110) * 0.4;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }

          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.99;
          p.vy *= 0.99;

          if (p.x < 0) p.x = width;
          if (p.x > width) p.x = 0;
          if (p.y < 0) p.y = height;
          if (p.y > height) p.y = 0;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        if (isNeural) {
          if (p.tone > 0.66) {
            ctx.fillStyle = `rgba(34, 211, 238, ${p.opacity})`;
          } else if (p.tone > 0.33) {
            ctx.fillStyle = `rgba(168, 85, 247, ${p.opacity})`;
          } else {
            ctx.fillStyle = `rgba(96, 165, 250, ${p.opacity * 0.85})`;
          }
        } else {
          ctx.fillStyle =
            p.tone > 0.6
              ? `rgba(212, 175, 55, ${p.opacity})`
              : `rgba(255, 255, 255, ${p.opacity * 0.6})`;
        }
        ctx.fill();
      });

      ctx.strokeStyle = isNeural ? 'rgba(96, 165, 250, 0.09)' : 'rgba(212, 175, 55, 0.06)';
      ctx.lineWidth = 0.6;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 115) {
            ctx.globalAlpha = (1 - dist / 115) * 0.16;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;

      // Layer 5: Data streaks
      streaksRef.current.forEach((s) => {
        if (advance) {
          s.y += s.speed;
          if (s.y > height + s.length) {
            s.y = -s.length;
            s.x = Math.random() * width;
          }
        }

        const grad = ctx.createLinearGradient(s.x, s.y, s.x, s.y + s.length);
        grad.addColorStop(
          0,
          isNeural ? `rgba(34, 211, 238, ${s.opacity})` : `rgba(212, 175, 55, ${s.opacity})`
        );
        grad.addColorStop(1, 'transparent');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x, s.y + s.length);
        ctx.stroke();
      });
    };

    // Draw initial static frame immediately (ensures reduced motion still gets ambient backdrop)
    renderFrame(false);

    const animate = () => {
      if (visible && !reducedMotion.current) {
        renderFrame(true);
      }
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouse);
      document.removeEventListener('visibilitychange', handleVisibility);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [config, isNeural, initParticles, initHexagons, initStreaks, drawHex]);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex,
          pointerEvents: 'none',
          width: '100%',
          height: '100%',
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex,
          pointerEvents: 'none',
          background: isNeural
            ? 'radial-gradient(ellipse at center, transparent 0%, rgba(5, 6, 13, 0.45) 68%, rgba(5, 6, 13, 0.9) 100%)'
            : 'radial-gradient(ellipse at center, transparent 0%, rgba(11,11,13,0.4) 70%, rgba(11,11,13,0.8) 100%)',
        }}
      />
    </>
  );
}
