import { useMemo, useState } from 'react';
import { dataset, communityName } from '../data';
import { fmt, useT } from '../localisation/i18n';
import { useAppState } from '../services/AppState';
import type { CommunityId } from '../types';

/**
 * The Confluence, drawn over Al Dhafra — an original interactive SVG.
 * Seven communities send pathways towards one coordinated point. The `step` prop walks
 * through the engine: requests → demand status → equity → resources → scenarios → explanation.
 * Positions are approximate community centres projected equirectangularly; they are
 * presented as approximate, never as verified locations.
 */

const W = 1000;
const H = 620;
const BOUNDS = { minLon: 51.55, maxLon: 54.05, minLat: 22.95, maxLat: 24.7 };
const project = (lat: number, lon: number) => {
  const x = ((lon - BOUNDS.minLon) / (BOUNDS.maxLon - BOUNDS.minLon)) * (W - 120) + 60;
  const y = ((BOUNDS.maxLat - lat) / (BOUNDS.maxLat - BOUNDS.minLat)) * (H - 120) + 60;
  return { x, y };
};

// Deterministic jitter so request dots look scattered but never change between renders.
function jitter(seed: number) {
  const s = Math.sin(seed * 12.9898) * 43758.5453;
  return s - Math.floor(s);
}

export type ConfluenceStep = 0 | 1 | 2 | 3 | 4 | 5;

export function RegionConfluence({ step, compact = false }: { step: ConfluenceStep; compact?: boolean }) {
  const { lang, t } = useT();
  const { demand } = useAppState();
  const [active, setActive] = useState<CommunityId | null>(null);

  const hub = dataset.communities.find((c) => c.id === 'MZ')!;
  const hubPt = project(hub.lat!, hub.lon!);

  const nodes = useMemo(() => {
    return dataset.communities
      .filter((c) => c.lat !== null && c.lon !== null)
      .map((c) => {
        const groups = demand.groups.filter((g) => g.communityId === c.id);
        const tot = groups.reduce((a, g) => ({ D: a.D + g.D, M: a.M + g.M, U: a.U + g.U, X: a.X + g.X }), { D: 0, M: 0, U: 0, X: 0 });
        const rpi = Math.max(0, ...demand.priorities.filter((p) => p.group.communityId === c.id).map((p) => p.rpi.value ?? 0));
        const facilities = dataset.facilities.filter((f) => f.communityId === c.id).length;
        const experts = dataset.experts.filter((e) => e.baseCommunityId === c.id).length;
        const travel = dataset.travelMatrixToCentralMin[c.id] ?? null;
        return { c, ...project(c.lat!, c.lon!), ...tot, rpi, facilities, experts, travel };
      });
  }, [demand]);

  const path = (x: number, y: number) => {
    // A soft S-curve whose tangent flattens into the hub — the Confluence gesture.
    const mx = (x + hubPt.x) / 2;
    return `M${x} ${y} C${mx} ${y} ${mx} ${hubPt.y} ${hubPt.x} ${hubPt.y}`;
  };

  const activeNode = nodes.find((n) => n.c.id === active) ?? null;

  return (
    <figure className={`region-confluence step-${step} ${compact ? 'compact' : ''}`} data-active={active ?? undefined}>
      <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-labelledby="rc-title rc-desc" style={{ direction: 'ltr' }}>
        <title id="rc-title">{t('conf.svgTitle')}</title>
        <desc id="rc-desc">{t(`conf.svgDesc${step}` as 'conf.svgDesc0')}</desc>
        <defs>
          <pattern id="rc-dots" width="14" height="14" patternUnits="userSpaceOnUse">
            <circle cx="1.5" cy="1.5" r="1.1" fill="var(--c-sandstone)" opacity="0.45" />
          </pattern>
        </defs>

        {/* Dune field — dotted ground with contour lines (abstract, not cartographic). */}
        <rect x="0" y="0" width={W} height={H} fill="url(#rc-dots)" opacity="0.7" />
        <g fill="none" stroke="var(--c-sandstone)" strokeWidth="1" opacity="0.5">
          <path d="M0 520 C180 470 300 560 520 500 S860 430 1000 480" />
          <path d="M0 560 C200 515 330 600 560 540 S880 470 1000 520" />
          <path d="M0 600 C220 560 360 640 600 580 S900 510 1000 560" />
        </g>
        {/* Gulf coastline hint */}
        <path d="M0 120 C120 150 220 100 330 150 C420 190 520 120 640 140 C760 160 860 90 1000 110 L1000 0 L0 0 Z" fill="var(--c-olive-mist)" opacity="0.7" />
        <text x="40" y="54" className="rc-sea">{lang === 'ar' ? 'الخليج العربي' : 'Arabian Gulf'}</text>

        {/* Pathways */}
        <g fill="none" strokeLinecap="round">
          {nodes
            .filter((n) => n.c.id !== 'MZ')
            .map((n, i) => (
              <g key={n.c.id} className={`rc-strand ${active && active !== n.c.id ? 'dim' : ''}`}>
                <path d={path(n.x, n.y)} stroke="var(--c-warm-border)" strokeWidth="10" />
                <path
                  d={path(n.x, n.y)}
                  className="rc-flow"
                  stroke={['var(--c-aubergine)', 'var(--c-olive)', 'var(--c-terracotta)', 'var(--c-aubergine)', 'var(--c-olive)', 'var(--c-terracotta)'][i % 6]}
                  strokeWidth={step >= 4 ? 3.4 : 2.6}
                  style={{ ['--i' as string]: i }}
                  pathLength={100}
                />
              </g>
            ))}
        </g>

        {/* Local delivery rings (scenario step) */}
        {step >= 4 &&
          nodes.map((n) => (
            <circle key={`ring-${n.c.id}`} cx={n.x} cy={n.y} r={34} className="rc-local" fill="none" stroke="var(--c-olive)" strokeDasharray="3 5" />
          ))}

        {/* Request dots around each community */}
        {nodes.map((n) => {
          const dots = [];
          const count = Math.min(n.D, 40);
          for (let k = 0; k < count; k++) {
            const a = jitter(k + n.x) * Math.PI * 2;
            const r = 12 + jitter(k * 7 + n.y) * (14 + Math.sqrt(n.D) * 2.2);
            const status = k < n.M ? 'M' : k < n.M + n.U ? 'U' : 'X';
            dots.push(<circle key={k} cx={n.x + Math.cos(a) * r} cy={n.y + Math.sin(a) * r} r={3.4} className={`rc-dot s-${status}`} style={{ ['--k' as string]: k }} />);
          }
          return (
            <g key={`dots-${n.c.id}`} className={`rc-dots ${active && active !== n.c.id ? 'dim' : ''}`}>
              {dots}
            </g>
          );
        })}

        {/* Equity halos sized by Regional Priority Index */}
        {step >= 2 &&
          nodes.map((n) => (n.rpi > 0 ? <circle key={`h-${n.c.id}`} cx={n.x} cy={n.y} r={10 + n.rpi * 0.55} className="rc-halo" /> : null))}

        {/* Resources: squares for facilities, diamonds for experts */}
        {step >= 3 &&
          nodes.map((n) => (
            <g key={`r-${n.c.id}`} className="rc-res">
              {Array.from({ length: Math.min(n.facilities, 4) }).map((_, k) => (
                <rect key={`f${k}`} x={n.x + 18 + k * 9} y={n.y - 26} width="6" height="6" fill="var(--c-aubergine)" />
              ))}
              {Array.from({ length: Math.min(n.experts, 4) }).map((_, k) => (
                <rect key={`e${k}`} x={n.x + 19 + k * 9} y={n.y - 14} width="5" height="5" transform={`rotate(45 ${n.x + 21.5 + k * 9} ${n.y - 11.5})`} fill="var(--c-terracotta)" />
              ))}
            </g>
          ))}

        {/* Community nodes */}
        {nodes.map((n) => {
          const isHub = n.c.id === 'MZ';
          const label = communityName(n.c.id, lang);
          return (
            <g
              key={n.c.id}
              className={`rc-node ${isHub ? 'hub' : ''} ${active === n.c.id ? 'on' : ''}`}
              tabIndex={0}
              role="button"
              aria-label={t('conf.nodeLabel', { name: label, d: n.D, travel: n.travel ?? '—' })}
              aria-pressed={active === n.c.id}
              onMouseEnter={() => setActive(n.c.id)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(n.c.id)}
              onBlur={() => setActive(null)}
            >
              <circle cx={n.x} cy={n.y} r={isHub ? 13 : 7} className="rc-pin-bg" />
              <circle cx={n.x} cy={n.y} r={isHub ? 6.5 : 3.6} className="rc-pin" />
              <text x={n.x + (isHub ? -18 : 12)} y={n.y + (isHub ? 34 : 4)} textAnchor={isHub ? 'end' : 'start'} className="rc-label">
                {label}
              </text>
            </g>
          );
        })}

        {/* Convergence point */}
        <circle cx={hubPt.x} cy={hubPt.y} r="22" className="rc-converge" />
        {step === 5 && (
          <g className="rc-formula">
            <text x={hubPt.x + 30} y={hubPt.y - 40}>
              DSS = 0.45·ACI + 0.30·ESS + 0.25·CES
            </text>
          </g>
        )}
      </svg>

      <div className="rc-readout" aria-live="polite">
        {activeNode ? (
          <>
            <span className="label">{communityName(activeNode.c.id, lang)}</span>
            <span className="num">
              D {fmt(activeNode.D)} · M {fmt(activeNode.M)} · U {fmt(activeNode.U)} · X {fmt(activeNode.X)}
            </span>
            <span className="xs muted">{activeNode.travel !== null ? t('conf.travel', { min: activeNode.travel }) : t('conf.travelUnknown')}</span>
          </>
        ) : (
          <span className="xs muted">{t('conf.hint')}</span>
        )}
      </div>
      {!compact && <figcaption className="xs muted">{t('conf.caption')}</figcaption>}
    </figure>
  );
}
