import { useMemo, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { CircleCheck, ShieldAlert } from 'lucide-react';
import { PageHeader } from '../components/ui';
import { communityName, dataset, topicName } from '../data';
import { validateRequest, BARRIERS, type ValidationIssue } from '../intelligence';
import { useT, type TKey } from '../localisation/i18n';
import { useAppState } from '../services/AppState';
import type { Barrier, CommunityId, DeliveryFormat, LearningRequest, Slot } from '../types';

const SLOTS: Slot[] = ['weekday-pm', 'school-day', 'weekend', 'evening'];
const FORMATS: DeliveryFormat[] = ['in-person', 'hybrid', 'remote'];

export function RequestPage() {
  const { t, lang } = useT();
  const { state, dispatch, demand } = useAppState();
  const [topicId, setTopicId] = useState('TOP-AIR');
  const [communityId, setCommunityId] = useState<CommunityId | ''>('');
  const [grade, setGrade] = useState<number | ''>('');
  const [formats, setFormats] = useState<DeliveryFormat[]>(['in-person', 'hybrid']);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [travel, setTravel] = useState(45);
  const [travelUnknown, setTravelUnknown] = useState(false);
  const [transport, setTransport] = useState<'yes' | 'no' | 'unknown'>('yes');
  const [barriers, setBarriers] = useState<Barrier[]>([]);
  const [stepFree, setStepFree] = useState(false);
  const [issues, setIssues] = useState<ValidationIssue[]>([]);
  const [submitted, setSubmitted] = useState<{ id: string; updated: boolean } | null>(null);
  const errRef = useRef<HTMLDivElement>(null);

  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const hasErr = (f: string) => issues.some((i) => i.field === f);

  const outcome = useMemo(() => {
    if (!submitted) return null;
    for (const g of demand.groups) {
      const c = g.classifications.find((x) => x.request.id === submitted.id);
      if (c) return c.status;
    }
    return 'ineligible' as const;
  }, [submitted, demand]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const req: LearningRequest = {
      id: `REQ-YOU-${Date.now().toString(36).toUpperCase()}`,
      learnerId: state.learnerId,
      communityId: communityId as CommunityId,
      grade: grade === '' ? Number.NaN : grade,
      topicId,
      templateId: dataset.templates.find((tp) => tp.topicId === topicId)?.id ?? null,
      barriers,
      preferredFormats: formats,
      maxTravelMin: travelUnknown ? null : travel,
      hasTransport: transport === 'unknown' ? null : transport === 'yes',
      availability: slots.length ? slots : null,
      needsStepFreeAccess: stepFree,
      maxFeeAed: barriers.includes('cost') ? 0 : null,
      travelToProvisionMin: communityId ? (dataset.provisionProxyMin[communityId] ?? null) : null,
      createdAt: new Date().toISOString(),
      mode: 'synthetic',
      state: 'active',
      origin: 'simulated',
      demoSession: true,
    };
    const found = validateRequest(req, dataset.topics.map((x) => x.id));
    if (!formats.length) found.push({ field: 'preferredFormats', code: 'required', message: 'format' });
    setIssues(found);
    if (found.length) {
      requestAnimationFrame(() => errRef.current?.focus());
      return;
    }
    const updated = state.userRequests.some((r) => r.learnerId === req.learnerId && r.topicId === req.topicId && r.state === 'active');
    dispatch({ type: 'submit', request: req });
    setSubmitted({ id: req.id, updated });
    window.scrollTo({ top: 0 });
  };

  if (submitted) {
    const tpl = dataset.templates.find((x) => x.topicId === topicId);
    return (
      <>
        <PageHeader eyebrow="WASL Discover" title={t('request.successTitle')} />
        <section className="block">
          <div className="container narrow stack req-success" role="status" aria-live="polite">
            <svg className="req-path" viewBox="0 0 600 80" aria-hidden="true">
              <path d="M10 60 C160 60 200 20 300 20 S460 60 590 40" fill="none" stroke="var(--c-terracotta)" strokeWidth="2" />
              <circle cx="10" cy="60" r="6" fill="var(--c-aubergine)" />
              <circle cx="590" cy="40" r="7" fill="none" stroke="var(--c-terracotta)" strokeWidth="2" />
            </svg>
            <p className="row" style={{ fontSize: 'var(--fs-lg)' }}>
              <CircleCheck size={22} color="var(--c-olive)" aria-hidden="true" />
              {t('request.successBody', { community: communityName(communityId || null, lang) })}
            </p>
            {submitted.updated && <p className="callout equity">{t('request.successUpdated')}</p>}
            {outcome === 'ineligible' && tpl && <p className="callout accent">{t('request.successIneligible', { topic: topicName(topicId, lang) })}</p>}
            {outcome && outcome !== 'ineligible' && <p className="small">{t('request.outcomePending', { status: t(`profile.status.${outcome}` as TKey) })}</p>}
            <div className="row">
              <Link to="/profile" className="btn btn-primary">
                {t('request.viewMine')}
              </Link>
              <Link to="/insights/demand" className="btn btn-secondary" onClick={() => dispatch({ type: 'role', role: 'decision-maker' })}>
                {t('request.viewInsights')}
              </Link>
              <button type="button" className="btn btn-ghost" onClick={() => setSubmitted(null)}>
                {t('request.another')}
              </button>
            </div>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHeader index="01" eyebrow="WASL Discover" title={t('request.title')} lede={t('request.lede')} />
      <section className="block">
        <div className="container req-grid">
          <aside className="req-aside" aria-hidden="true">
            <p className="label">{t('discover.journeyTitle')}</p>
            <ol className="list-plain">
              {(['discover.j1', 'discover.j2', 'discover.j3'] as TKey[]).map((k, i) => (
                <li key={k}>
                  <span className="n">{String(i + 1).padStart(2, '0')}</span>
                  {t(k)}
                </li>
              ))}
            </ol>
            <p className="serif req-quote">{t('home.modQuote.discover')}</p>
          </aside>
        <form className="req-form stack" onSubmit={submit} noValidate>
          <p className="callout accent row small">
            <ShieldAlert size={16} aria-hidden="true" />
            {t('request.privacy')}
          </p>
          {issues.length > 0 && (
            <div ref={errRef} tabIndex={-1} className="callout accent" role="alert">
              <strong>{t('request.errors')}</strong>
              <ul className="small" style={{ margin: '6px 0 0', paddingInlineStart: 18 }}>
                {[...new Set(issues.map((i) => i.field))].map((f) => (
                  <li key={f}>
                    <a href={`#fld-${f}`}>{t(`request.err.${f}` as TKey) ?? f}</a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <fieldset id="fld-topicId">
            <legend>{t('request.topic')}</legend>
            <div className="choice-grid" style={{ marginBlockStart: 'var(--s-2)' }}>
              {dataset.topics
                .filter((x) => x.parentId)
                .map((x) => (
                  <label key={x.id} className="choice">
                    <input type="radio" name="topic" value={x.id} checked={topicId === x.id} onChange={() => setTopicId(x.id)} />
                    <span>{lang === 'ar' ? x.nameAr : x.nameEn}</span>
                  </label>
                ))}
            </div>
          </fieldset>

          <div className="grid-2" style={{ gap: 'var(--s-4)' }}>
            <div className="field">
              <label htmlFor="fld-communityId">{t('request.community')}</label>
              <select id="fld-communityId" className="input" value={communityId} aria-invalid={hasErr('communityId')} onChange={(e) => setCommunityId(e.target.value as CommunityId)}>
                <option value="">—</option>
                {dataset.communities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {lang === 'ar' ? c.nameAr : c.nameEn}
                  </option>
                ))}
              </select>
              {hasErr('communityId') && <span className="error-text">{t('request.err.communityId')}</span>}
            </div>
            <div className="field">
              <label htmlFor="fld-grade">{t('request.grade')}</label>
              <select id="fld-grade" className="input" value={grade} aria-invalid={hasErr('grade')} onChange={(e) => setGrade(e.target.value === '' ? '' : Number(e.target.value))}>
                <option value="">—</option>
                {[6, 7, 8, 9, 10, 11, 12].map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
              {hasErr('grade') && <span className="error-text">{t('request.err.grade')}</span>}
            </div>
          </div>

          <fieldset id="fld-preferredFormats" aria-invalid={hasErr('preferredFormats')}>
            <legend>{t('request.formats')}</legend>
            <div className="choice-grid" style={{ marginBlockStart: 'var(--s-2)' }}>
              {FORMATS.map((f) => (
                <label key={f} className="choice">
                  <input type="checkbox" checked={formats.includes(f)} onChange={() => setFormats((l) => toggle(l, f))} />
                  <span>{t(`common.format.${f}` as TKey)}</span>
                </label>
              ))}
            </div>
            {hasErr('preferredFormats') && <span className="error-text">{t('request.err.preferredFormats')}</span>}
          </fieldset>

          <fieldset id="fld-availability">
            <legend>{t('request.availability')}</legend>
            <div className="choice-grid" style={{ marginBlockStart: 'var(--s-2)' }}>
              {SLOTS.map((s) => (
                <label key={s} className="choice">
                  <input type="checkbox" checked={slots.includes(s)} onChange={() => setSlots((l) => toggle(l, s))} />
                  <span>{t(`common.slot.${s}` as TKey)}</span>
                </label>
              ))}
            </div>
            <p className="hint" style={{ marginBlockStart: 6 }}>
              {t('request.err.availability')}
            </p>
          </fieldset>

          <div className="field">
            <label htmlFor="fld-travel">{t('request.maxTravel')}</label>
            <input id="fld-travel" type="range" min={10} max={240} step={5} value={travel} disabled={travelUnknown} onChange={(e) => setTravel(Number(e.target.value))} aria-valuetext={t('request.maxTravelHint', { n: travel })} />
            <div className="spread small">
              <span className="mono">{travelUnknown ? t('common.unknown') : t('request.maxTravelHint', { n: travel })}</span>
              <label className="check-row">
                <input type="checkbox" checked={travelUnknown} onChange={(e) => setTravelUnknown(e.target.checked)} />
                {t('request.travelUnknown')}
              </label>
            </div>
          </div>

          <fieldset>
            <legend>{t('request.transport')}</legend>
            <div className="choice-grid" style={{ marginBlockStart: 'var(--s-2)' }}>
              {(['yes', 'no', 'unknown'] as const).map((v) => (
                <label key={v} className="choice">
                  <input type="radio" name="transport" checked={transport === v} onChange={() => setTransport(v)} />
                  <span>{v === 'yes' ? t('common.yes') : v === 'no' ? t('common.no') : t('request.transportUnknown')}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>{t('request.barriers')}</legend>
            <div className="choice-grid" style={{ marginBlockStart: 'var(--s-2)' }}>
              {BARRIERS.map((b) => (
                <label key={b} className="choice">
                  <input type="checkbox" checked={barriers.includes(b)} onChange={() => setBarriers((l) => toggle(l, b))} />
                  <span>{t(`request.barrier.${b}` as TKey)}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <label className="check-row">
            <input type="checkbox" checked={stepFree} onChange={(e) => setStepFree(e.target.checked)} />
            {t('request.stepFree')}
          </label>

          <div className="row">
            <button type="submit" className="btn btn-primary">
              {t('request.submit')}
            </button>
            <span className="xs muted mono">{state.learnerId}</span>
          </div>
        </form>
        </div>
      </section>
    </>
  );
}
