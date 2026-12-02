import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { DashboardScrollContext } from './dashboardScrollStore';

/**
 * Provides sticky-condensing header state and a portal target for route-specific
 * pinned filters/search controls across Dashboard views.
 */
export function DashboardScrollProvider({ children }) {
  const location = useLocation();
  const [condensed, setCondensed] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [filtersContainer, setFiltersContainer] = useState(null);

  useEffect(() => {
    let rafId = null;

    const updateScroll = () => {
      rafId = null;
      const y = window.scrollY || window.pageYOffset || 0;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress =
        docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;
      setCondensed(y > 32);
      setScrollProgress(progress);
    };

    const handleScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [location.pathname]);

  return (
    <DashboardScrollContext.Provider
      value={{
        condensed,
        scrollProgress,
        filtersContainer,
        setFiltersContainer,
      }}
    >
      {children}
    </DashboardScrollContext.Provider>
  );
}
