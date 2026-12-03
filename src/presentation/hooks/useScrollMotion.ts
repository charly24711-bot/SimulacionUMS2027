import { useEffect, useState, type RefObject } from 'react';

export interface ScrollState {
  progress: number;
  scrollY: number;
  activeSection: string;
}

/**
 * Tracks global scroll progress (0..1), scrollY, and active section ID.
 * Uses rAF throttling for smooth 60fps updates alongside Lenis.
 */
export function useScrollProgress(sectionIds: string[]): ScrollState {
  const [state, setState] = useState<ScrollState>({
    progress: 0,
    scrollY: 0,
    activeSection: sectionIds[0] ?? '',
  });

  useEffect(() => {
    let rafId = 0;

    const compute = () => {
      rafId = 0;
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;

      let activeSection = sectionIds[0] ?? '';
      const viewportMid = window.innerHeight * 0.42;

      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= viewportMid) {
          activeSection = id;
        }
      }

      setState((prev) => {
        if (
          Math.abs(prev.progress - progress) < 0.001 &&
          Math.abs(prev.scrollY - scrollY) < 1 &&
          prev.activeSection === activeSection
        ) {
          return prev;
        }
        return { progress, scrollY, activeSection };
      });
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(compute);
      }
    };

    compute();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [sectionIds.join('|')]);

  return state;
}

/**
 * Computes normalized progress (0..1) of a section as it travels through the viewport.
 * 0 = top of element hits top of viewport; 1 = bottom of element hits bottom of viewport.
 * Ideal for sticky multi-viewport scroll-telling blocks.
 */
export function useStickyProgress(ref: RefObject<HTMLElement | null>): number {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollableDistance = Math.max(1, rect.height - window.innerHeight);
      const raw = -rect.top / scrollableDistance;
      const clamped = Math.min(1, Math.max(0, raw));
      setProgress((prev) => (Math.abs(prev - clamped) < 0.002 ? prev : clamped));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [ref]);

  return progress;
}

/**
 * Observes all `[data-reveal]` descendants inside a container and adds `.is-visible`
 * once they enter (or have already passed above) the viewport.
 */
export function useScrollReveals(containerRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const nodes = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (nodes.length === 0) return;

    const revealVisibleOrPassed = () => {
      const limit = window.innerHeight * 0.98;
      for (const node of nodes) {
        if (node.classList.contains('is-visible')) continue;
        const rect = node.getBoundingClientRect();
        if (rect.top <= limit) {
          node.classList.add('is-visible');
        }
      }
    };

    if (typeof IntersectionObserver === 'undefined') {
      nodes.forEach((n) => n.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }
      },
      {
        threshold: 0.01,
        rootMargin: '80px 0px 80px 0px',
      },
    );

    nodes.forEach((node) => observer.observe(node));
    revealVisibleOrPassed();
    window.addEventListener('scroll', revealVisibleOrPassed, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', revealVisibleOrPassed);
    };
  }, [containerRef]);
}
