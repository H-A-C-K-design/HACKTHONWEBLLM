import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';

const BG_VIDEO_URL =
  'https://d4k2eekwuskedyx5.public.blob.vercel-storage.com/gemini_generated_video_3e6c0f33.mp4';

/**
 * Full-viewport fixed 3D looping background video stage for the homepage.
 * Features directional dark-obsidian contrast scrims, color-graded depth,
 * gentle mouse-driven 3D perspective tilt, and scroll-responsive deepening.
 */
export default function BackgroundVideo3D({ prefersReduced = false }) {
  const videoRef = useRef(null);
  const [videoReady, setVideoReady] = useState(false);

  const { scrollYProgress } = useScroll();
  const scrollScrimOpacity = useTransform(scrollYProgress, [0, 0.25, 1], [0.12, 0.48, 0.62]);
  const videoScaleScroll = useTransform(scrollYProgress, [0, 1], [1.06, 1.14]);

  const smoothRotateX = useSpring(0, { stiffness: 45, damping: 18, mass: 1.2 });
  const smoothRotateY = useSpring(0, { stiffness: 45, damping: 18, mass: 1.2 });

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (prefersReduced) {
      video.pause();
      return;
    }

    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Ignore browser autoplay policy interruptions silently; muted + playsInline satisfies most browsers
      });
    }
  }, [prefersReduced]);

  useEffect(() => {
    if (prefersReduced) {
      smoothRotateX.set(0);
      smoothRotateY.set(0);
      return;
    }

    const handlePointerMove = (e) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      smoothRotateY.set(nx * 2.6);
      smoothRotateX.set(-ny * 2.0);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, [prefersReduced, smoothRotateX, smoothRotateY]);

  return (
    <div className="hx-bg-video-stage" aria-hidden="true">
      <motion.div
        className={`hx-bg-video-3d ${videoReady ? 'is-ready' : ''}`}
        style={
          prefersReduced
            ? { scale: 1.06 }
            : {
                rotateX: smoothRotateX,
                rotateY: smoothRotateY,
                scale: videoScaleScroll,
              }
        }
      >
        <video
          ref={videoRef}
          className="hx-bg-video-el"
          src={BG_VIDEO_URL}
          autoPlay={!prefersReduced}
          loop
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          onLoadedData={() => setVideoReady(true)}
          onCanPlay={() => setVideoReady(true)}
        />
      </motion.div>

      {/* Directional contrast & cosmic palette grading layers */}
      <div className="hx-bg-video-scrim-directional" />
      <div className="hx-bg-video-scrim-aura" />
      <motion.div
        className="hx-bg-video-scrim-scroll"
        style={prefersReduced ? { opacity: 0.35 } : { opacity: scrollScrimOpacity }}
      />
    </div>
  );
}
