import { createContext, useContext } from 'react';

export const DashboardScrollContext = createContext(null);

export function useDashboardScroll() {
  const ctx = useContext(DashboardScrollContext);
  if (!ctx) {
    throw new Error('useDashboardScroll must be used within DashboardScrollProvider');
  }
  return ctx;
}
