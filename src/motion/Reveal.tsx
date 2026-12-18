import { Fragment, createElement, useEffect, type CSSProperties, type ElementType, type ReactNode } from 'react';

/**
 * WASL motion layer — dependency-free.
 * - `[data-reveal]` elements settle into place when they enter the viewport.
 * - `.split` headlines rise word by word from a mask.
 * CSS lives in base.css and only applies under `prefers-reduced-motion: no-preference`;
 * with reduced motion (or without JS) everything is simply visible.
 */

const SELECTOR = '[data-reveal]:not(.is-in), .split-text:not(.is-in)';

export function useRevealObserver(rootKey: string) {
  useEffect(() => {
    const html = document.documentElement;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce || typeof IntersectionObserver === 'undefined') {
      html.classList.remove('js-reveal');
      document.querySelectorAll(SELECTOR).forEach((el) => el.classList.add('is-in'));
      return;
    }
    html.classList.add('js-reveal');
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );
    const scan = () => document.querySelectorAll(SELECTOR).forEach((el) => io.observe(el));
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    // Safety net: anything still hidden after 4s (e.g. print, unusual viewports) is shown.
    const safety = window.setTimeout(() => document.querySelectorAll('[data-reveal], .split-text').forEach((el) => el.classList.add('is-in')), 4000);
    return () => {
      io.disconnect();
      mo.disconnect();
      window.clearTimeout(safety);
    };
  }, [rootKey]);
}

/** Headline that rises word by word. Words stay real text, so accessible name and textContent are unchanged. */
export function SplitText({
  as = 'span',
  text,
  className = '',
  delay = 0,
  serifWords = [],
  style,
}: {
  as?: ElementType;
  text: string;
  className?: string;
  delay?: number;
  /** Words rendered in Cormorant Garamond italic for editorial contrast. */
  serifWords?: string[];
  style?: CSSProperties;
}) {
  const words = text.split(' ');
  return createElement(
    as,
    { className: `split-text ${className}`, style: { ...style, ['--d' as string]: `${delay}ms` } },
    words.map((w, i) => (
      <Fragment key={`${w}-${i}`}>
        <span className="w">
          <span style={{ ['--i' as string]: i }} className={serifWords.includes(w.replace(/[.,]/g, '')) ? 'serif' : undefined}>
            {w}
          </span>
        </span>
        {i < words.length - 1 ? ' ' : null}
      </Fragment>
    )),
  );
}

/** Convenience wrapper for a revealed block with a stagger index. */
export function Reveal({ as = 'div', i = 0, className, children, style, ...rest }: { as?: ElementType; i?: number; className?: string; children: ReactNode; style?: CSSProperties; [k: string]: unknown }) {
  return createElement(as, { 'data-reveal': '', className, style: { ...style, ['--i' as string]: i }, ...rest }, children);
}
