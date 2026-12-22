import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { communityName, dataset, REFERENCE_GROUP, topicName } from '../../data';
import { buildPlannerContext, runPlanner, type PlannerRun } from '../../intelligence';
import type { RankedScenario } from '../../intelligence/ranking';
import { DEMO_CONSTRAINTS, withConstraint, type DemoConstraintId } from '../../demo/demoScenario';
import { fmt, useT, type TKey } from '../../localisation/i18n';
import { useAppState } from '../../services/AppState';
import type { CommunityId, DeliveryModel } from '../../types';
import './majlis.css';

/**
 * The majlis, seen from above. Each Al Dhafra community has a seat along the walls; the
 * delivery plan for the reference group is woven on the floor. Every number is read from
 * the engine on each render: seats from demand intelligence, the woven options from a
 * planner run, and the "pull" controls re-run the planner with one real demo constraint.
 */

type Wall = 'top' | 'left' | 'right' | 'bottom';
/** Seats follow the map: coast along the top wall (west to east), Liwa to the south. */
const PLACES: { id: CommunityId; wall: Wall; tone: string }[] = [
  { id: 'SIL', wall: 'top', tone: 'var(--c-olive)' },
  { id: 'DLM', wall: 'top', tone: 'var(--c-aubergine)' },
  { id: 'DHN', wall: 'top', tone: 'var(--c-terracotta-deep)' },
  { id: 'MRF', wall: 'top', tone: 'var(--c-sandstone-deep)' },
  { id: 'GHY', wall: 'left', tone: 'var(--c-olive-deep)' },
  { id: 'MZ', wall: 'right', tone: 'var(--c-terracotta)' },
  { id: 'LIW', wall: 'bottom', tone: 'var(--c-sandstone-deep)' },
];
const MODELS: DeliveryModel[] = ['centralised', 'local', 'hybrid'];

interface SeatData {
  id: CommunityId;
  wall: Wall;
  tone: string;
  D: number;
  U: number;
  X: number;
  rank: number | null;
  rpi: number | null;
}

function leaderOf(run: PlannerRun | null): RankedScenario | null {
  return run ? (run.ranking.recommended ?? run.ranking.provisional) : null;
}

export function MajlisRoom() {
  const { t, lang } = useT();
  const { demand, state } = useAppState();
  const [selected, setSelected] = useState<CommunityId | null>(null);
  const [pull, setPull] = useState<DemoConstraintId | null>(null);
  const [woven, setWoven] = useState(false);

  // ── Seats: live demand per community ───────────────────────────────
  const seats: SeatData[] = useMemo(
    () =>
      PLACES.map((p) => {
        const groups = demand.groups.filter((g) => g.communityId === p.id);
        const pr = demand.priorities.filter((x) => x.group.communityId === p.id);
        const ranks = pr.map((x) => x.rank).filter((r): r is number => r !== null);
        const rpis = pr.map((x) => x.rpi.value).filter((v): v is number => v !== null);
        return {
          ...p,
          D: groups.reduce((s, g) => s + g.D, 0),
          U: groups.reduce((s, g) => s + g.U, 0),
          X: groups.reduce((s, g) => s + g.X, 0),
          rank: ranks.length ? Math.min(...ranks) : null,
          rpi: rpis.length ? Math.max(...rpis) : null,
        };
      }),
    [demand],
  );
  const order = useMemo(
    () => [...seats].sort((a, b) => (a.rank ?? 1e9) - (b.rank ?? 1e9) || a.id.localeCompare(b.id)).map((s) => s.id),
    [seats],
  );

  // ── Floor: the engine's plan, before and after one pulled thread ───
  const runWith = (id: DemoConstraintId | null): PlannerRun | null => {
    try {
      const a = id ? withConstraint(state.assumptions, id) : state.assumptions;
      const ctx = buildPlannerContext(dataset, demand, REFERENCE_GROUP.communityId, REFERENCE_GROUP.topicId, a);
      return ctx ? runPlanner(ctx) : null;
    } catch {
      return null;
    }
  };
  const base = useMemo(() => runWith(null), [demand, state.assumptions]); // eslint-disable-line react-hooks/exhaustive-deps
  const run = useMemo(() => (pull ? runWith(pull) : base), [pull, base]); // eslint-disable-line react-hooks/exhaustive-deps
  const leader = leaderOf(run);
  const baseLeader = leaderOf(base);
  const n = run?.context.learners.length ?? 0;
  const modelName = (m: DeliveryModel) => t(`common.model.${m}` as TKey);

  const verdict = !leader
    ? t('majlis.verdictNone')
    : pull && baseLeader && baseLeader.scenario.model !== leader.scenario.model
      ? t('majlis.verdictShift', { from: modelName(baseLeader.scenario.model), model: modelName(leader.scenario.model), dss: fmt(leader.scenario.dss, 2) })
      : t('majlis.verdict', { model: modelName(leader.scenario.model), dss: fmt(leader.scenario.dss, 2) });

  // ── The thread: one path through the seats in priority order, onto the floor ──
  const roomRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const seatRefs = useRef(new Map<CommunityId, HTMLButtonElement>());
  const [threads, setThreads] = useState<{ w: number; h: number; list: { id: CommunityId; d: string; sx: number; sy: number; ex: number; ey: number }[] } | null>(null);

  useLayoutEffect(() => {
    const room = roomRef.current;
    if (!room) return;
    const measure = () => {
      const r = room.getBoundingClientRect();
      const a = anchorRef.current?.getBoundingClientRect();
      if (!a || getComputedStyle(room).gridTemplateAreas === 'none') return setThreads(null);
      const box = { l: a.left - r.left, t: a.top - r.top, r: a.right - r.left, b: a.bottom - r.top };
      const list = order.flatMap((id) => {
        const el = seatRefs.current.get(id);
        if (!el) return [];
        const s0 = el.getBoundingClientRect();
        const wall = PLACES.find((p) => p.id === id)!.wall;
        // Each warp thread leaves the seat's inner edge, the side facing the floor...
        const sx = (wall === 'left' ? s0.right : wall === 'right' ? s0.left : s0.left + s0.width / 2) - r.left;
        const sy = (wall === 'top' ? s0.bottom : wall === 'bottom' ? s0.top : s0.top + s0.height / 2) - r.top;
        // ...and lands on the nearest edge of the plan, where requests converge.
        const ex = Math.min(Math.max(sx, box.l), box.r);
        const ey = Math.min(Math.max(sy, box.t), box.b);
        const [nx, ny] = wall === 'top' ? [0, 1] : wall === 'bottom' ? [0, -1] : wall === 'left' ? [1, 0] : [-1, 0];
        const ox = ex === box.l ? -1 : ex === box.r ? 1 : 0;
        const oy = ox ? 0 : ey === box.t ? -1 : ey === box.b ? 1 : 0;
        const dist = Math.hypot(ex - sx, ey - sy);
        const k1 = dist * 0.5;
        const k2 = dist * 0.4;
        const d = `M${sx.toFixed(1)} ${sy.toFixed(1)} C${(sx + nx * k1).toFixed(1)} ${(sy + ny * k1).toFixed(1)} ${(ex + ox * k2).toFixed(1)} ${(ey + oy * k2).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
        return [{ id, d, sx, sy, ex, ey }];
      });
      setThreads({ w: r.width, h: r.height, list });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(room);
    return () => ro.disconnect();
  }, [order, lang]);

  useEffect(() => {
    const id = requestAnimationFrame(() => setWoven(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const sel = seats.find((s) => s.id === selected) ?? null;
  const flood = sel?.tone ?? 'var(--c-terracotta)';

  const checks = leader?.scenario.checks ?? [];
  const tally = { pass: 0, unknown: 0, fail: 0 };
  for (const c of checks) tally[c.state] += 1;

  return (
    <section className="majlis-wrap" aria-labelledby="majlis-title">
      <div ref={roomRef} className={`majlis ${woven ? 'is-woven' : ''}`} style={{ '--flood': flood } as CSSProperties} role="group" aria-label={t('majlis.roomLabel')}>
        <span className="mj-wall" aria-hidden="true" />

        {threads && (
          <svg className="mj-thread" viewBox={`0 0 ${threads.w} ${threads.h}`} width={threads.w} height={threads.h} aria-hidden="true">
            {threads.list.map((th, i) => {
              const seat = seats.find((x) => x.id === th.id)!;
              const weight = seat.U > 0 ? 1.1 + Math.min(seat.U / 30, 1) * 2.6 : 1;
              return (
                <g key={th.id} className={`mj-warp ${seat.U > 0 ? '' : 'is-slack'} ${selected === th.id ? 'is-on' : ''} ${selected && selected !== th.id ? 'is-dim' : ''}`} style={{ '--i': i, '--tone': seat.tone, '--w': weight } as CSSProperties}>
                  <path className="mj-warp-path" d={th.d} pathLength={1} />
                  <rect className="mj-knot" x={-4.5} y={-4.5} width={9} height={9} transform={`translate(${th.sx.toFixed(1)} ${th.sy.toFixed(1)}) rotate(45)`} />
                  <circle className="mj-land" r={2.6} cx={th.ex} cy={th.ey} />
                </g>
              );
            })}
          </svg>
        )}

        {(['top', 'left', 'right', 'bottom'] as Wall[]).map((wall) => (
          <div key={wall} className={`mj-seats mj-seats--${wall}`}>
            {seats
              .filter((s) => s.wall === wall)
              .map((s) => {
                const name = communityName(s.id, lang);
                const other = communityName(s.id, lang === 'ar' ? 'en' : 'ar');
                // Density is the state: the more unmet demand, the tighter the weave.
                const eye = 26 - Math.min(s.U / 20, 1) * 16;
                const band = 10 + Math.min(s.U / 20, 1) * 22;
                return (
                  <button
                    key={s.id}
                    ref={(el) => {
                      if (el) seatRefs.current.set(s.id, el);
                      else seatRefs.current.delete(s.id);
                    }}
                    type="button"
                    className={`seat seat--${wall} ${s.U > 0 ? 'is-waiting' : ''}`}
                    style={{ '--tone': s.tone, '--eye': `${eye.toFixed(1)}px`, '--band': `${band.toFixed(1)}px` } as CSSProperties}
                    aria-pressed={selected === s.id}
                    onClick={() => setSelected((cur) => (cur === s.id ? null : s.id))}
                  >
                    <span className="seat-weave" aria-hidden="true">
                      <span className="b-teeth" />
                      <span className="b-eyes" />
                      <span className="b-chev" />
                    </span>
                    <span className="seat-text">
                      <span className="seat-name">{name}</span>
                      <span className="seat-other" lang={lang === 'ar' ? 'en' : 'ar'}>
                        {other}
                      </span>
                      <span className="seat-u">
                        <b>{s.U}</b>
                        {t('majlis.unmet')}
                        <span className="visually-hidden"> {t('majlis.ofRequests', { d: s.D })}</span>
                      </span>
                      <span className="seat-rank">{s.rank !== null ? t('majlis.priority', { rank: s.rank }) : t('majlis.unranked')}</span>
                    </span>
                  </button>
                );
              })}
          </div>
        ))}

        <div className={`mj-floor${sel ? ' has-sel' : ''}`} style={sel ? ({ '--sel': sel.tone } as CSSProperties) : undefined}>
          <span className="mj-carpet" aria-hidden="true">
            <i /> <i /> <i /> <i />
          </span>
          <div className="mj-floor-in">
            <div className="mj-copy">
            <h1 id="majlis-title" className="mj-title">
              {t('majlis.title')}
            </h1>
            <p className="mj-lede">{t('majlis.lede')}</p>

            <div className="mj-pulls" role="group" aria-labelledby="mj-pull-title">
              <p id="mj-pull-title" className="mj-pull-title">
                {t('majlis.pullTitle')} <span>· {t('majlis.pullHint')}</span>
              </p>
              <div className="mj-pull-row">
                {DEMO_CONSTRAINTS.map((c) => (
                  <button key={c.id} type="button" className="pull" title={t(`demo.c.${c.id}` as TKey)} aria-pressed={pull === c.id} onClick={() => setPull((cur) => (cur === c.id ? null : c.id))}>
                    <span className="pull-knot" aria-hidden="true" />
                    <span>{t(`majlis.p.${c.id}` as TKey)}</span>
                  </button>
                ))}
              </div>
            </div>

            <p className="mj-readout" aria-live="polite">
              {sel ? (
                <>
                  <b>{t('majlis.readout', { name: communityName(sel.id, lang), d: sel.D, u: sel.U, x: sel.X })}</b>
                  {sel.rpi !== null && <span> · {t('majlis.readoutRpi', { v: fmt(sel.rpi, 2) })}</span>}
                </>
              ) : (
                t('majlis.readoutHint')
              )}
            </p>

            </div>

            <div ref={anchorRef} className="mj-plan">
              <p className="mj-plan-for">
                {t('majlis.planFor', {
                  community: communityName(REFERENCE_GROUP.communityId, lang),
                  topic: topicName(REFERENCE_GROUP.topicId, lang),
                  n,
                })}
              </p>
              <div className="mj-cloth">
                <ol className="mj-options">
                  {MODELS.map((m) => {
                    const r = run?.ranking.bestByModel[m] ?? null;
                    const ghost = base?.ranking.bestByModel[m]?.scenario.dss ?? 0;
                    const sc = r?.scenario;
                    const status = sc?.modelStatus ?? 'infeasible';
                    const isLead = leader?.scenario.id === sc?.id && !!sc;
                    const dss = sc?.dss ?? null;
                    const unravelled = status === 'infeasible' || dss === null;
                    const len = unravelled ? ghost : dss;
                    return (
                      <li key={m} className={`opt opt--${m} ${isLead ? 'is-lead' : ''} ${unravelled ? 'is-unravelled' : ''}`} style={{ '--len': `${len}%` } as CSSProperties}>
                        <span className="opt-name">{modelName(m)}</span>
                        <span className="opt-bar" aria-hidden="true">
                          <span className="opt-weft" />
                        </span>
                        <span className="opt-dss">{unravelled ? '—' : fmt(dss, 2)}</span>
                        <span className="opt-meta">
                          {unravelled ? (
                            <em>{t('majlis.infeasible')}</em>
                          ) : (
                            <>
                              {sc?.access && <span>{t('majlis.reach', { r: sc.access.reachable, n: sc.planned })}</span>}
                              {sc?.costs?.gross != null && <span>{t('majlis.gross', { v: fmt(sc.costs.gross) })}</span>}
                            </>
                          )}
                          {isLead && <strong className="opt-flag">{run?.ranking.recommended ? t('majlis.recommended') : t('majlis.provisional')}</strong>}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              </div>
              <p className="mj-verdict" aria-live="polite">
                {verdict}
              </p>

              {leader && (
                <details className="mj-checks">
                  <summary>
                    <span className="mj-threads" aria-hidden="true">
                      {checks.map((c, i) => (
                        <svg key={`${c.id}-${i}`} viewBox="0 0 6 28" className={`th th--${c.state}`}>
                          {c.state === 'pass' && <path d="M3 0V28" />}
                          {c.state === 'unknown' && <path d="M3 0C0 5 6 9 3 14S0 23 3 28" />}
                          {c.state === 'fail' && <path d="M3 0V11M3 17V28" />}
                        </svg>
                      ))}
                    </span>
                    <span>
                      {t('majlis.checks', { model: modelName(leader.scenario.model) })} · {t('majlis.checksSummary', tally)}
                    </span>
                  </summary>
                  <ul className="list-plain">
                    {checks.map((c, i) => (
                      <li key={`${c.id}-${i}`} className={`ck ck--${c.state}`}>
                        <span>{t(`check.${c.id}` as TKey, c.params)}</span>
                        <span className="ck-state">{t(c.state === 'pass' ? 'majlis.taut' : c.state === 'unknown' ? 'majlis.slack' : 'majlis.cut')}</span>
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </div>
          </div>
        </div>

        <div className="mj-door">
          <svg className="mj-swing" viewBox="0 0 120 120" aria-hidden="true">
            <path d="M2 118 V8" />
            <path d="M2 8 A110 110 0 0 1 112 118" />
          </svg>
          <div className="mj-door-in">
            <Link to="/demo" className="mj-enter">
              {t('majlis.enter')} <ArrowRight size={20} className="flip-rtl" aria-hidden="true" />
            </Link>
            <p className="mj-enter-note">{t('majlis.enterNote')}</p>
            <p className="mj-alt">
              <Link to="/discover/request">{t('majlis.request')}</Link>
              <Link to="/insights/planner">{t('majlis.planner')}</Link>
            </p>
          </div>
        </div>

        <p className="mj-selvedge">
          <span className="mj-north" aria-hidden="true">
            <svg viewBox="0 0 16 22">
              <path d="M8 1 14 21 8 16 2 21Z" />
            </svg>
            N
          </span>
          {t('majlis.synthetic')}
        </p>
      </div>
    </section>
  );
}
