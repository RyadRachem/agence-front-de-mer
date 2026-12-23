'use client';

import {
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from 'react';

export type RevealState = 'static' | 'pending' | 'in';

const noopSubscribe = () => () => {};

/**
 * Decides when an element should play its entrance animation.
 *
 * - 'static': shown as is, no animation.
 * - 'pending': hidden, waiting to scroll into view.
 * - 'in': play the animation now.
 *
 * Elements are visible in the server HTML, so nothing is blank before
 * JavaScript runs. On the first page load, elements already on screen were
 * painted by the server, so they stay still (no flash). After a navigation
 * inside the site, nothing has been painted yet, so they animate. Elements
 * below the screen wait until they are scrolled into view.
 */
export function useReveal(
  ref: RefObject<HTMLElement | null>,
  enabled = true
): RevealState {
  // true while hydrating server HTML, false when React builds the page itself
  const hydrating = useSyncExternalStore(noopSubscribe, () => false, () => true);
  const fromServer = useRef(hydrating);
  const [state, setState] = useState<RevealState>('static');

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    if (el.getBoundingClientRect().top < window.innerHeight) {
      if (!fromServer.current) setState('in');
      return;
    }

    setState('pending');
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setState('in');
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -40px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, enabled]);

  return state;
}
