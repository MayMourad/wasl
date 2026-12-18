import { CONFLUENCE_PATHS } from './Logo';
import { useT } from '../localisation/i18n';

/**
 * Spatial, restrained rendering of the Confluence for the landing page (original SVG + CSS;
 * D01 used only as technique inspiration). Paths draw in once; static under reduced motion.
 */
export function ConfluenceHero() {
  const { lang } = useT();
  const labels =
    lang === 'ar'
      ? { demand: 'الطلب', expertise: 'الخبرة', resources: 'الموارد', delivery: 'التنفيذ' }
      : { demand: 'Demand', expertise: 'Expertise', resources: 'Resources', delivery: 'Delivery' };
  return (
    <figure className="confluence-hero" aria-label="The Confluence: demand, expertise, resources and delivery converge at one coordinated point.">
      <svg viewBox="-8 -14 136 100" fill="none" strokeLinecap="round" aria-hidden="true">
        {/* faint topographic contours — a nod to the dunes of Al Dhafra */}
        <g stroke="var(--c-sandstone)" strokeWidth="0.35" opacity="0.55">
          <path d="M-8 78 C20 70 38 84 64 76 S104 66 128 74" />
          <path d="M-8 84 C24 76 40 90 68 82 S108 72 128 80" />
          <path d="M-8 -6 C18 2 40 -10 66 -2 S108 8 128 -2" />
          <path d="M-8 -12 C22 -4 42 -16 70 -8 S110 2 128 -8" />
        </g>
        <path className="cf-path" d={CONFLUENCE_PATHS.resources} stroke="var(--c-olive)" strokeWidth="3.2" />
        <path className="cf-path d2" d={CONFLUENCE_PATHS.delivery} stroke="var(--c-terracotta)" strokeWidth="3.2" />
        <path className="cf-path d3" d={CONFLUENCE_PATHS.demand} stroke="var(--c-aubergine)" strokeWidth="3.2" />
        <path className="cf-path d4" d={CONFLUENCE_PATHS.expertise} stroke="var(--c-aubergine)" strokeWidth="3.2" />
        <circle cx="60" cy="36" r="4.2" fill="var(--bg)" />
        <circle className="cf-node" cx="60" cy="36" r="2.3" fill="var(--c-terracotta)" />
        <g className="cf-labels" fontSize="3.6" fill="var(--text-2)" fontFamily="var(--font-sans)">
          <text x="6" y="5">{labels.demand}</text>
          <text x="6" y="70">{labels.expertise}</text>
          <text x="6" y="21.5">{labels.resources}</text>
          <text x="6" y="53.5">{labels.delivery}</text>
        </g>
      </svg>
    </figure>
  );
}
