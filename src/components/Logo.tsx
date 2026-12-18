/**
 * The Confluence — original WASL symbol.
 * Four independent pathways (demand, expertise, resources, delivery) converge at one
 * coordinated point and continue outward. Each path is a pair of cubic Béziers with
 * matching tangents at the centre so the crossing reads as one smooth confluence.
 */
export const CONFLUENCE_PATHS = {
  demand: 'M6 10C30 10 42 22 60 36C78 50 90 62 114 62',
  expertise: 'M6 62C30 62 42 50 60 36C78 22 90 10 114 10',
  resources: 'M6 26C32 26 44 30 60 36C76 42 88 46 114 46',
  delivery: 'M6 46C32 46 44 42 60 36C76 30 88 26 114 26',
} as const;

interface SymbolProps {
  size?: number;
  mono?: boolean;
  strokeWidth?: number;
  title?: string;
  /** Show the coordinated centre point (omit at very small sizes). */
  node?: boolean;
  className?: string;
}

export function ConfluenceSymbol({ size = 40, mono = false, strokeWidth = 5, title, node = true, className }: SymbolProps) {
  const ink = mono ? 'currentColor' : 'var(--c-aubergine)';
  const olive = mono ? 'currentColor' : 'var(--c-olive)';
  const terra = mono ? 'currentColor' : 'var(--c-terracotta)';
  return (
    <svg
      viewBox="0 0 120 72"
      width={size}
      height={(size * 72) / 120}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      className={className}
      fill="none"
      strokeLinecap="round"
    >
      <path d={CONFLUENCE_PATHS.resources} stroke={olive} strokeWidth={strokeWidth} />
      <path d={CONFLUENCE_PATHS.delivery} stroke={terra} strokeWidth={strokeWidth} />
      <path d={CONFLUENCE_PATHS.demand} stroke={ink} strokeWidth={strokeWidth} />
      <path d={CONFLUENCE_PATHS.expertise} stroke={ink} strokeWidth={strokeWidth} />
      {node && (
        <>
          <circle cx="60" cy="36" r={strokeWidth * 1.15} fill="var(--bg, #FAF5EC)" />
          <circle cx="60" cy="36" r={strokeWidth * 0.62} fill={mono ? 'currentColor' : 'var(--c-terracotta)'} />
        </>
      )}
    </svg>
  );
}

interface LockupProps {
  size?: 'sm' | 'md' | 'lg';
  mono?: boolean;
  showDesignation?: boolean;
}

/** Bilingual horizontal lockup: symbol · WASL | وصل. Clearspace = symbol height × 0.5 (see docs/BRAND.md). */
export function Lockup({ size = 'md', mono = false, showDesignation = false }: LockupProps) {
  const sym = size === 'lg' ? 72 : size === 'sm' ? 34 : 44;
  const fs = size === 'lg' ? 34 : size === 'sm' ? 17 : 21;
  return (
    <span className="lockup" style={{ display: 'inline-flex', alignItems: 'center', gap: sym * 0.22 }}>
      <ConfluenceSymbol size={sym} mono={mono} node={size !== 'sm'} />
      <span style={{ display: 'inline-flex', flexDirection: 'column', lineHeight: 1 }}>
        <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: fs * 0.32, fontSize: fs }} lang="en" dir="ltr">
          <span style={{ fontWeight: 700, letterSpacing: '0.04em', color: mono ? 'currentColor' : 'var(--c-aubergine)' }}>WASL</span>
          <span aria-hidden="true" style={{ color: mono ? 'currentColor' : 'var(--c-sandstone)', fontWeight: 300 }}>
            |
          </span>
          <span lang="ar" style={{ fontFamily: 'var(--font-arabic)', fontWeight: 600, color: mono ? 'currentColor' : 'var(--c-terracotta)' }}>
            وصل
          </span>
        </span>
        {showDesignation && (
          <span style={{ fontSize: Math.max(11, fs * 0.42), color: 'var(--text-2)', marginTop: 6, fontWeight: 500 }}>
            Regional Education Intelligence &amp; Access Network
          </span>
        )}
      </span>
    </span>
  );
}
