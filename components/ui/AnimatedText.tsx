'use client';

import { Fragment, useRef, type CSSProperties, type ElementType, type ReactNode } from 'react';
import { useReveal } from './useReveal';

type SplitMode = 'chars' | 'words' | 'fade';

interface AnimatedTextProps {
  text: string;
  as?: ElementType;
  /** 'chars': letter by letter, 'words': word by word, 'fade': whole text at once */
  mode?: SplitMode;
  /** 'load': plays as soon as the page shows. 'view': plays when scrolled into view. */
  trigger?: 'load' | 'view';
  /** Seconds before the first piece starts */
  delay?: number;
  /** Seconds between two pieces */
  stagger?: number;
  className?: string;
}

/**
 * Text that fades in letter by letter, word by word, or all at once.
 * Screen readers get the plain text through aria-label.
 * Words are split on normal spaces only, so a non-breaking space keeps
 * two words together (e.g. "immobilier\u00A0?").
 */
export function AnimatedText({
  text,
  as: Tag = 'span',
  mode = 'words',
  trigger = 'view',
  delay = 0,
  stagger,
  className = '',
}: AnimatedTextProps) {
  const ref = useRef<HTMLElement>(null);
  const reveal = useReveal(ref, trigger === 'view');
  const state = trigger === 'load' ? 'in' : reveal;
  const step = stagger ?? (mode === 'chars' ? 0.018 : 0.045);

  let index = 0;
  const piece = (content: string, key: number) => (
    <span key={key} className="split-piece" style={{ '--i': index++ } as CSSProperties}>
      {content}
    </span>
  );

  const words = text.split(' ').filter(Boolean);
  let body: ReactNode;

  if (mode === 'fade') {
    body = piece(text, 0);
  } else {
    body = words.map((word, wi) => (
      <Fragment key={wi}>
        {mode === 'chars' ? (
          <span className="inline-block whitespace-nowrap">
            {Array.from(word).map((char, ci) => piece(char, ci))}
          </span>
        ) : (
          piece(word, wi)
        )}
        {wi < words.length - 1 ? ' ' : null}
      </Fragment>
    ));
  }

  return (
    <Tag
      ref={ref}
      aria-label={text}
      className={className}
      data-split={state}
      style={
        { '--split-delay': `${delay}s`, '--split-step': `${step}s` } as CSSProperties
      }
    >
      <span aria-hidden="true">{body}</span>
    </Tag>
  );
}
