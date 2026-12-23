'use client';

import { useRef, type ReactNode } from 'react';
import { useReveal } from './useReveal';

interface AnimatedSectionProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Fades content in as it scrolls into view (see useReveal for when it plays).
 * Nothing is ever blank before JavaScript runs or for people who prefer
 * reduced motion.
 */
export function AnimatedSection({
  children,
  className = '',
  delay = 0,
}: AnimatedSectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const state = useReveal(ref);

  const stateClass =
    state === 'pending' ? 'opacity-0' : state === 'in' ? 'reveal-in' : '';

  return (
    <div
      ref={ref}
      className={`${stateClass} ${className}`}
      style={state === 'in' && delay ? { animationDelay: `${delay}s` } : undefined}
    >
      {children}
    </div>
  );
}
