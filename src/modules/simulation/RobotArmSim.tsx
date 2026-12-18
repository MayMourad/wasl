import { useEffect, useRef, useState } from 'react';
import { useT } from '../../localisation/i18n';

/** In-browser simulation of a two-link planar arm (forward kinematics). Controls no hardware. */
export function forwardKinematics(l1: number, l2: number, shoulderDeg: number, elbowDeg: number) {
  const a = (shoulderDeg * Math.PI) / 180;
  const b = ((shoulderDeg + elbowDeg) * Math.PI) / 180;
  const elbow = { x: l1 * Math.cos(a), y: l1 * Math.sin(a) };
  return { elbow, hand: { x: elbow.x + l2 * Math.cos(b), y: elbow.y + l2 * Math.sin(b) } };
}

const L1 = 70;
const L2 = 55;
// Targets are chosen to be reachable (|p| between |L1−L2| and L1+L2).
const TARGETS = [
  { x: 60, y: 80 },
  { x: -70, y: 50 },
  { x: 100, y: 20 },
];

export function RobotArmSim() {
  const { t } = useT();
  const [s, setS] = useState(40);
  const [e, setE] = useState(50);
  const [ti, setTi] = useState(0);
  const [trail, setTrail] = useState<{ x: number; y: number }[]>([]);
  const { elbow, hand } = forwardKinematics(L1, L2, s, e);
  const target = TARGETS[ti]!;
  const dist = Math.hypot(hand.x - target.x, hand.y - target.y);
  const hit = dist <= 6;
  const last = useRef('');

  useEffect(() => {
    const key = `${hand.x.toFixed(1)},${hand.y.toFixed(1)}`;
    if (key === last.current) return;
    last.current = key;
    setTrail((tr) => [...tr.slice(-40), { x: hand.x, y: hand.y }]);
  }, [hand.x, hand.y]);

  const ox = 160;
  const oy = 170;
  const P = (p: { x: number; y: number }) => ({ x: ox + p.x, y: oy - p.y });
  const E = P(elbow);
  const H = P(hand);
  const T = P(target);

  return (
    <div className="sim bench">
      <div className="bench-controls">
        <p className="badge b-simulated" style={{ width: 'fit-content' }}>
          SIMULATION
        </p>
        <p className="small">{t('labs.simNote')}</p>
        <div className="field">
          <label htmlFor="sim-s">
            {t('labs.simShoulder')} θ₁ <span className="mono dial">{s}°</span>
          </label>
          <input id="sim-s" type="range" min={0} max={180} value={s} onChange={(ev) => setS(Number(ev.target.value))} />
        </div>
        <div className="field">
          <label htmlFor="sim-e">
            {t('labs.simElbow')} θ₂ <span className="mono dial">{e}°</span>
          </label>
          <input id="sim-e" type="range" min={-150} max={150} value={e} onChange={(ev) => setE(Number(ev.target.value))} />
        </div>
        <div className={`challenge ${hit ? 'hit' : ''}`}>
          <p className="label" style={{ margin: 0 }}>
            {t('labs.challenge', { n: ti + 1, total: TARGETS.length })}
          </p>
          <p className="num challenge-d" style={{ margin: 0 }}>
            {hit ? t('labs.challengeHit') : t('labs.challengeDist', { d: dist.toFixed(1) })}
          </p>
          <button type="button" className="btn btn-sm" onClick={() => setTi((i) => (i + 1) % TARGETS.length)}>
            {t('labs.nextTarget')}
          </button>
        </div>
        <p className="small mono readout" aria-live="polite" dir="ltr">
          {t('labs.simReach')}: x = {hand.x.toFixed(1)}, y = {hand.y.toFixed(1)}
        </p>
        <p className="xs mono muted" dir="ltr" style={{ margin: 0 }}>
          x = L₁cos θ₁ + L₂cos(θ₁+θ₂) · y = L₁sin θ₁ + L₂sin(θ₁+θ₂) · L₁ = {L1}, L₂ = {L2}
        </p>
      </div>
      <svg viewBox="0 0 320 200" role="img" aria-label={`${t('labs.simTitle')}: x ${hand.x.toFixed(0)}, y ${hand.y.toFixed(0)}`} className="bench-svg" style={{ direction: 'ltr' }}>
        <defs>
          <pattern id="grid-s" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M10 0H0V10" fill="none" stroke="var(--c-olive)" strokeOpacity=".12" strokeWidth=".5" />
          </pattern>
          <pattern id="grid-l" width="50" height="50" patternUnits="userSpaceOnUse">
            <rect width="50" height="50" fill="url(#grid-s)" />
            <path d="M50 0H0V50" fill="none" stroke="var(--c-olive)" strokeOpacity=".25" strokeWidth=".6" />
          </pattern>
        </defs>
        <rect width="320" height="200" fill="url(#grid-l)" />
        <path
          d={`M${ox - (L1 + L2)} ${oy} A${L1 + L2} ${L1 + L2} 0 0 1 ${ox + L1 + L2} ${oy} L${ox + (L1 - L2)} ${oy} A${L1 - L2} ${L1 - L2} 0 0 0 ${ox - (L1 - L2)} ${oy} Z`}
          fill="var(--c-olive-mist)"
          fillOpacity=".55"
          stroke="var(--c-olive)"
          strokeDasharray="2 3"
          strokeWidth=".8"
        />
        <line x1="0" y1={oy} x2="320" y2={oy} stroke="var(--c-aubergine)" strokeWidth=".8" />
        <polyline points={trail.map((p) => `${ox + p.x},${oy - p.y}`).join(' ')} fill="none" stroke="var(--c-sandstone)" strokeWidth="1.2" strokeLinecap="round" />
        <g className={`target ${hit ? 'hit' : ''}`}>
          <circle cx={T.x} cy={T.y} r="9" fill="none" stroke="var(--c-terracotta)" strokeWidth="1" />
          <circle cx={T.x} cy={T.y} r="2.5" fill="var(--c-terracotta)" />
        </g>
        <line x1={ox} y1={oy} x2={E.x} y2={E.y} stroke="var(--c-aubergine)" strokeWidth="9" strokeLinecap="round" />
        <line x1={E.x} y1={E.y} x2={H.x} y2={H.y} stroke="var(--c-terracotta)" strokeWidth="6" strokeLinecap="round" />
        <rect x={ox - 16} y={oy} width="32" height="10" fill="var(--c-aubergine)" />
        <circle cx={ox} cy={oy} r="7" fill="var(--c-parchment)" stroke="var(--c-aubergine)" strokeWidth="2.5" />
        <circle cx={E.x} cy={E.y} r="5" fill="var(--c-parchment)" stroke="var(--c-aubergine)" strokeWidth="2" />
        <circle cx={H.x} cy={H.y} r="3.5" fill="var(--c-sandstone)" stroke="var(--c-aubergine)" />
        <text x="8" y="14" fontFamily="var(--font-mono)" fontSize="7" fill="var(--c-olive-deep)">
          REACH ENVELOPE · {Math.abs(L1 - L2)}–{L1 + L2}
        </text>
      </svg>
    </div>
  );
}
