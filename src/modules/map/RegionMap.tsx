import type { ReactElement } from 'react';
import type { Community, CommunityId, Facility } from '../../types';
import { useT } from '../../localisation/i18n';

/**
 * Coordinate-accurate local SVG map (no tiles, no network). Equirectangular projection
 * scaled by cos(mid-latitude). Positions are only as precise as the underlying coordinates,
 * which are labelled "estimated". No coastline or basemap is drawn rather than invented.
 */
export const BOUNDS = { minLon: 51.4, maxLon: 54.3, minLat: 22.85, maxLat: 24.85 };
const W = 640;
const MID = ((BOUNDS.minLat + BOUNDS.maxLat) / 2) * (Math.PI / 180);
const KX = Math.cos(MID);
const H = Math.round((W * (BOUNDS.maxLat - BOUNDS.minLat)) / ((BOUNDS.maxLon - BOUNDS.minLon) * KX));
const PAD = 28;

export function project(lat: number, lon: number): { x: number; y: number } {
  const x = PAD + ((lon - BOUNDS.minLon) / (BOUNDS.maxLon - BOUNDS.minLon)) * (W - 2 * PAD);
  const y = PAD + ((BOUNDS.maxLat - lat) / (BOUNDS.maxLat - BOUNDS.minLat)) * (H - 2 * PAD);
  return { x, y };
}

const pxPerKm = (H - 2 * PAD) / (BOUNDS.maxLat - BOUNDS.minLat) / 110.57;

interface Props {
  communities: Community[];
  facilities: Facility[];
  demandBy: Partial<Record<CommunityId, number>>;
  selected: string | null;
  onSelect: (id: string) => void;
  railCommunities: CommunityId[];
}

export function RegionMap({ communities, facilities, demandBy, selected, onSelect, railCommunities }: Props) {
  const { t, lang } = useT();
  const grat: ReactElement[] = [];
  for (let lon = 51.5; lon <= 54.25; lon += 0.5) {
    const a = project(BOUNDS.maxLat, lon);
    const b = project(BOUNDS.minLat, lon);
    grat.push(<line key={`lon${lon}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="var(--border)" strokeWidth="0.6" />);
    grat.push(
      <text key={`lont${lon}`} x={b.x} y={H - 8} fontSize="9" textAnchor="middle" fill="var(--text-2)" fontFamily="var(--font-mono)">
        {lon.toFixed(1)}°E
      </text>,
    );
  }
  for (let lat = 23; lat <= 24.75; lat += 0.5) {
    const a = project(lat, BOUNDS.minLon);
    const b = project(lat, BOUNDS.maxLon);
    grat.push(<line key={`lat${lat}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="var(--border)" strokeWidth="0.6" />);
    grat.push(
      <text key={`latt${lat}`} x={6} y={a.y - 3} fontSize="9" fill="var(--text-2)" fontFamily="var(--font-mono)">
        {lat.toFixed(1)}°N
      </text>,
    );
  }
  const scaleKm = 50;
  const scalePx = scaleKm * pxPerKm;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label={t('hubs.mapTitle')} style={{ direction: 'ltr' }}>
      {grat}
      {/* direction to modelled central campus */}
      <g aria-hidden="true">
        <line x1={W - 120} y1={40} x2={W - 30} y2={40} stroke="var(--c-sandstone)" strokeWidth="1.2" strokeDasharray="4 3" markerEnd="url(#arrow)" />
        <text x={W - 122} y={34} fontSize="9.5" fill="var(--text-2)" textAnchor="start">
          {lang === 'ar' ? 'حرم مركزي (نموذجي) ←' : 'Central campus (modelled) →'}
        </text>
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0L10 5L0 10z" fill="var(--c-sandstone)" />
          </marker>
        </defs>
      </g>
      {communities.map((c) => {
        if (c.lat === null || c.lon === null) return null;
        const p = project(c.lat, c.lon);
        const n = demandBy[c.id] ?? 0;
        const r = 5 + Math.sqrt(n) * 2.2;
        const facs = facilities.filter((f) => f.communityId === c.id);
        const isSel = selected === c.id || facs.some((f) => f.id === selected);
        const name = lang === 'ar' ? c.nameAr : c.nameEn;
        return (
          <g
            key={c.id}
            className="map-point"
            tabIndex={0}
            role="button"
            aria-pressed={isSel}
            aria-label={`${name}: ${n} ${t('hubs.demand')}, ${facs.length} ${t('hubs.list')}`}
            onClick={() => onSelect(c.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect(c.id);
              }
            }}
          >
            <circle className="ring" cx={p.x} cy={p.y} r={r + 3} fill="none" stroke={isSel ? 'var(--accent)' : 'transparent'} strokeWidth="2" />
            <circle cx={p.x} cy={p.y} r={r} fill="var(--c-clay-wash)" stroke="var(--c-terracotta)" strokeWidth="1.2" />
            <circle cx={p.x} cy={p.y} r="2" fill="var(--c-aubergine)" />
            {facs.length > 0 && (
              <g>
                <rect x={p.x + r - 2} y={p.y - r - 10} width="16" height="13" rx="3" fill="var(--c-olive)" />
                <text x={p.x + r + 6} y={p.y - r - 0.5} fontSize="9" fill="#fff" textAnchor="middle" fontFamily="var(--font-mono)">
                  {facs.length}
                </text>
              </g>
            )}
            {railCommunities.includes(c.id) && (
              <g aria-hidden="true">
                <rect x={p.x - r - 16} y={p.y - 6} width="12" height="12" rx="2" fill="none" stroke="var(--c-aubergine)" strokeWidth="1" />
                <line x1={p.x - r - 14} y1={p.y + 2} x2={p.x - r - 6} y2={p.y + 2} stroke="var(--c-aubergine)" strokeWidth="1" />
              </g>
            )}
            <text x={p.x} y={p.y + r + 13} fontSize="11" textAnchor="middle" fill="var(--text)" fontWeight="600" fontFamily={lang === 'ar' ? 'var(--font-arabic)' : 'var(--font-sans)'}>
              {name}
            </text>
            <text x={p.x} y={p.y + r + 24} fontSize="9" textAnchor="middle" fill="var(--text-2)" fontFamily="var(--font-mono)">
              {n}
            </text>
          </g>
        );
      })}
      <g transform={`translate(${PAD} ${H - 34})`}>
        <line x1="0" y1="0" x2={scalePx} y2="0" stroke="var(--text)" strokeWidth="1.5" />
        <line x1="0" y1="-4" x2="0" y2="4" stroke="var(--text)" />
        <line x1={scalePx} y1="-4" x2={scalePx} y2="4" stroke="var(--text)" />
        <text x={scalePx / 2} y="-6" fontSize="9" textAnchor="middle" fill="var(--text)" fontFamily="var(--font-mono)">
          {t('hubs.scale', { km: scaleKm })}
        </text>
      </g>
      <text x={W - PAD} y={H - 22} fontSize="8.5" textAnchor="end" fill="var(--text-2)">
        {lang === 'ar' ? 'إسقاط متساوي المسافات؛ إحداثيات تقديرية [EST-03]' : 'Equirectangular projection · estimated coordinates [EST-03]'}
      </text>
    </svg>
  );
}
