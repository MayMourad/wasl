import { useState } from 'react';
import { useT } from '../../localisation/i18n';

/** In-browser simulation of a two-link planar arm (forward kinematics). Controls no hardware. */
export function forwardKinematics(l1: number, l2: number, shoulderDeg: number, elbowDeg: number) {
  const a = (shoulderDeg * Math.PI) / 180;
  const b = ((shoulderDeg + elbowDeg) * Math.PI) / 180;
  const elbow = { x: l1 * Math.cos(a), y: l1 * Math.sin(a) };
  return { elbow, hand: { x: elbow.x + l2 * Math.cos(b), y: elbow.y + l2 * Math.sin(b) } };
}

export function RobotArmSim() {
  const { t } = useT();
  const [s, setS] = useState(40);
  const [e, setE] = useState(50);
  const L1 = 70;
  const L2 = 55;
  const { elbow, hand } = forwardKinematics(L1, L2, s, e);
  const ox = 130;
  const oy = 150;
  const P = (p: { x: number; y: number }) => ({ x: ox + p.x, y: oy - p.y });
  const E = P(elbow);
  const H = P(hand);
  return (
    <div className="sim panel">
      <div className="stack">
        <p className="badge b-simulated" style={{ width: 'fit-content' }}>
          SIMULATION
        </p>
        <p className="small">{t('labs.simNote')}</p>
        <div className="field">
          <label htmlFor="sim-s">
            {t('labs.simShoulder')}: <span className="mono">{s}°</span>
          </label>
          <input id="sim-s" type="range" min={0} max={180} value={s} onChange={(ev) => setS(Number(ev.target.value))} />
        </div>
        <div className="field">
          <label htmlFor="sim-e">
            {t('labs.simElbow')}: <span className="mono">{e}°</span>
          </label>
          <input id="sim-e" type="range" min={-150} max={150} value={e} onChange={(ev) => setE(Number(ev.target.value))} />
        </div>
        <p className="small mono" aria-live="polite" dir="ltr">
          {t('labs.simReach')}: x = {hand.x.toFixed(1)}, y = {hand.y.toFixed(1)}
          <br />
          x = L₁cos θ₁ + L₂cos(θ₁+θ₂)
        </p>
      </div>
      <svg viewBox="0 0 260 180" role="img" aria-label={`${t('labs.simTitle')}: x ${hand.x.toFixed(0)}, y ${hand.y.toFixed(0)}`} style={{ background: '#fbf7ef', borderRadius: 10, direction: 'ltr' }}>
        <line x1="10" y1={oy} x2="250" y2={oy} stroke="var(--border)" />
        <line x1={ox} y1="10" x2={ox} y2={oy} stroke="var(--border)" strokeDasharray="3 3" />
        <line x1={ox} y1={oy} x2={E.x} y2={E.y} stroke="var(--c-aubergine)" strokeWidth="8" strokeLinecap="round" />
        <line x1={E.x} y1={E.y} x2={H.x} y2={H.y} stroke="var(--c-terracotta)" strokeWidth="6" strokeLinecap="round" />
        <circle cx={ox} cy={oy} r="7" fill="var(--c-olive)" />
        <circle cx={E.x} cy={E.y} r="5" fill="var(--bg)" stroke="var(--c-aubergine)" strokeWidth="2" />
        <circle cx={H.x} cy={H.y} r="4" fill="var(--c-sandstone)" />
      </svg>
    </div>
  );
}
