import { Link } from 'react-router-dom';
import { CheckBadge, OriginBadge, PageHeader, SourceRefs } from '../components/ui';
import { dataset } from '../data';
import { kitsRequired } from '../intelligence';
import { fmt, useT, type TKey } from '../localisation/i18n';
import { RobotArmSim } from '../modules/simulation/RobotArmSim';
import type { LabResource } from '../types';

const CATS: LabResource['category'][] = ['physical', 'portable', 'remote', 'simulation'];

export default function LabsPage() {
  const { t, lang } = useT();
  const tpl = dataset.templates[0]!;
  const kits = kitsRequired(tpl, tpl.plannedCohort);
  return (
    <>
      <PageHeader index="03" eyebrow="WASL Labs" title={t('labs.title')} lede={t('labs.lede')} />

      <section className="bench-section" aria-labelledby="sim-h">
        <div className="container">
          <div className="bench-head">
            <p className="eyebrow">{t('labs.benchLabel')}</p>
            <h2 id="sim-h">{t('labs.simTitle')}</h2>
          </div>
          <RobotArmSim />
        </div>
      </section>

      <section className="kit-eq" aria-labelledby="kit-h">
        <div className="container kit-grid">
          <h2 id="kit-h" className="label">
            {t('labs.kitTitle')}
          </h2>
          <p className="eq" dir="ltr">
            <span>
              <b className="num">{tpl.plannedCohort}</b>
              <small>{t('labs.eqLearners')}</small>
            </span>
            <span className="op">÷</span>
            <span>
              <b className="num">{tpl.learnersPerKit}</b>
              <small>{t('labs.eqPerKit')}</small>
            </span>
            <span className="op">=</span>
            <span className="res">
              <b className="num">{kits}</b>
              <small>{t('labs.eqKits')}</small>
            </span>
          </p>
          <p className="small muted kit-note">
            {t('labs.requirement', { n: tpl.learnersPerKit, k: kits, c: tpl.plannedCohort })} <Link to="/insights/planner">{t('common.openPlanner')}</Link>
          </p>
        </div>
      </section>

      <section className="block">
        <div className="container">
          <h2 className="section-title" style={{ marginBlockStart: 0 }}>
            {t('labs.catalogueTitle')}
          </h2>
          {CATS.map((c) => {
            const list = dataset.labResources.filter((r) => r.category === c);
            return (
              <div key={c} className="catalogue" data-reveal="">
                <div className="cat-head">
                  <span className="cat-count num">{String(list.length).padStart(2, '0')}</span>
                  <h3>{t(`labs.cat.${c}` as TKey)}</h3>
                </div>
                <ul className="list-plain cat-items">
                  {list.length === 0 && <li className="small muted">{t('common.noResults')}</li>}
                  {list.map((r) => {
                    const f = dataset.facilities.find((x) => x.id === r.facilityId);
                    return (
                      <li key={r.id} className="specimen">
                        <div>
                          <p className="opp-kicker">
                            <span>{r.id}</span>
                            <span aria-hidden="true">·</span>
                            <span>{t(`labs.op.${r.operational}` as TKey)}</span>
                          </p>
                          <h4>{lang === 'ar' ? r.nameAr : r.nameEn}</h4>
                          <p className="xs muted" style={{ margin: 0 }}>
                            {t('labs.safety')}: {r.safetyNotesEn}
                          </p>
                        </div>
                        <dl className="spec-meta">
                          <div>
                            <dt>{t('labs.quantity')}</dt>
                            <dd className="num big">{r.quantity === null ? '—' : fmt(r.quantity)}</dd>
                          </div>
                          <div>
                            <dt>{t('labs.location')}</dt>
                            <dd>{f ? (lang === 'ar' ? f.nameAr : f.nameEn) : '—'}</dd>
                          </div>
                          <div>
                            <dt>{t('labs.minGrade')}</dt>
                            <dd className="num">{r.minGrade}</dd>
                          </div>
                          <div>
                            <dt>{t('hubs.availability')}</dt>
                            <dd>
                              <CheckBadge state={r.availability} />
                            </dd>
                          </div>
                        </dl>
                        <div className="spec-origin">
                          <OriginBadge origin={r.origin} />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
          <p className="small muted" style={{ marginBlockStart: 'var(--s-5)' }}>
            {t('labs.remoteNote')} <SourceRefs ids={['S14']} />
          </p>
        </div>
      </section>
    </>
  );
}
