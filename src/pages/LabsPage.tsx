import { useState } from 'react';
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
  const [cat, setCat] = useState<LabResource['category'] | ''>('');
  const tpl = dataset.templates[0]!;
  const list = dataset.labResources.filter((r) => !cat || r.category === cat);
  return (
    <>
      <PageHeader eyebrow="WASL Labs" title={t('labs.title')} lede={t('labs.lede')} />
      <section className="block">
        <div className="container stack">
          <p className="callout small">
            {t('labs.requirement', { n: tpl.learnersPerKit, k: kitsRequired(tpl, tpl.plannedCohort), c: tpl.plannedCohort })}{' '}
            <Link to="/insights/planner">{t('common.openPlanner')}</Link>
          </p>
          <div className="tabs" role="tablist" aria-label={t('evidence.category')}>
            <button role="tab" aria-selected={cat === ''} onClick={() => setCat('')}>
              {t('common.all')}
            </button>
            {CATS.map((c) => (
              <button key={c} role="tab" aria-selected={cat === c} onClick={() => setCat(c)}>
                {t(`labs.cat.${c}` as TKey)}
              </button>
            ))}
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>{t('labs.title')}</th>
                  <th>{t('evidence.category')}</th>
                  <th className="num">{t('labs.quantity')}</th>
                  <th>{t('labs.location')}</th>
                  <th>{t('labs.minGrade')}</th>
                  <th>{t('hubs.availability')}</th>
                  <th>{t('common.status')}</th>
                </tr>
              </thead>
              <tbody>
                {list.map((r) => {
                  const f = dataset.facilities.find((x) => x.id === r.facilityId);
                  return (
                    <tr key={r.id}>
                      <td className="mono xs">{r.id}</td>
                      <td>
                        {lang === 'ar' ? r.nameAr : r.nameEn}
                        <div className="xs muted">
                          {t('labs.safety')}: {r.safetyNotesEn}
                        </div>
                      </td>
                      <td className="small">{t(`labs.cat.${r.category}` as TKey)}</td>
                      <td className="num">{r.quantity === null ? '—' : fmt(r.quantity)}</td>
                      <td className="small">{f ? (lang === 'ar' ? f.nameAr : f.nameEn) : '—'}</td>
                      <td className="small">{r.minGrade}</td>
                      <td>
                        <CheckBadge state={r.availability} />
                      </td>
                      <td>
                        <span className="small">{t(`labs.op.${r.operational}` as TKey)}</span>
                        <div>
                          <OriginBadge origin={r.origin} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="small muted">
            {t('labs.remoteNote')} <SourceRefs ids={['S14']} />
          </p>
        </div>
      </section>
      <section className="block">
        <div className="container stack">
          <h2>{t('labs.simTitle')}</h2>
          <RobotArmSim />
        </div>
      </section>
    </>
  );
}
