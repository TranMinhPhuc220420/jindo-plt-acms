import { useState, useEffect } from 'react';

/**
 * Custom hook for responsive breakpoint detection
 * Returns current screen size and helper booleans
 */
export function useResponsive() {
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 1024,
    height: typeof window !== 'undefined' ? window.innerHeight : 768,
  });

  useEffect(() => {
    function handleResize() {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    }

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const breakpoints = {
    xs: 480,
    sm: 576,
    md: 768,
    lg: 992,
    xl: 1200,
    xxl: 1600,
  };

  return {
    width: windowSize.width,
    height: windowSize.height,
    isMobile: windowSize.width < breakpoints.md,
    isTablet: windowSize.width >= breakpoints.md && windowSize.width < breakpoints.lg,
    isDesktop: windowSize.width >= breakpoints.lg,
    isXs: windowSize.width < breakpoints.xs,
    isSm: windowSize.width >= breakpoints.sm && windowSize.width < breakpoints.md,
    isMd: windowSize.width >= breakpoints.md && windowSize.width < breakpoints.lg,
    isLg: windowSize.width >= breakpoints.lg && windowSize.width < breakpoints.xl,
    isXl: windowSize.width >= breakpoints.xl && windowSize.width < breakpoints.xxl,
    isXxl: windowSize.width >= breakpoints.xxl,
    breakpoints,
  };
}

export default useResponsive;
