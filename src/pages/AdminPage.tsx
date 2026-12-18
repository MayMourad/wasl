import { useMemo, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { OriginBadge, PageHeader, RoleNotice } from '../components/ui';
import { dataset, defaultAssumptions } from '../data';
import { STORAGE_KEY } from '../repositories/DemoStateRepository';
import { useT } from '../localisation/i18n';
import { useAppState } from '../services/AppState';
import type { EvidenceOrigin } from '../types';

const ORIGINS: EvidenceOrigin[] = ['verified', 'reported', 'estimated', 'simulated', 'unverified'];

export default function AdminPage() {
  const { t } = useT();
  const { demand, state, resetDemo } = useAppState();
  const [confirming, setConfirming] = useState(false);
  const [done, setDone] = useState(false);

  const invariant = demand.groups.every((g) => g.D === g.M + g.U + g.X);
  const demoIds = dataset.seedRequests.every((r) => r.learnerId.startsWith('DEMO-'));
  const modified = JSON.stringify(state.assumptions) !== JSON.stringify(defaultAssumptions());
  const rows: { label: string; value: string | number; ok?: boolean }[] = [
    { label: t('admin.q.unique'), value: demand.uniqueCount },
    { label: t('admin.q.superseded'), value: demand.supersededCount },
    { label: t('admin.q.invalid'), value: demand.invalidCount },
    { label: t('admin.q.invariant'), value: invariant ? t('common.yes') : t('common.no'), ok: invariant },
    { label: t('admin.q.demoIds'), value: demoIds ? t('common.yes') : t('common.no'), ok: demoIds },
    { label: t('admin.q.mySubmissions'), value: state.userRequests.length },
    { label: t('admin.q.assumptions'), value: modified ? t('common.yes') : t('common.no') },
  ];

  const provenance = useMemo(() => {
    const records: { origin: EvidenceOrigin }[] = [
      ...dataset.experts,
      ...dataset.facilities,
      ...dataset.labResources,
      ...dataset.opportunities,
      ...dataset.organisations,
      ...dataset.sources,
      ...dataset.figures,
    ];
    return ORIGINS.map((o) => ({ o, n: records.filter((r) => r.origin === o).length }));
  }, []);

  return (
    <>
      <PageHeader index="06" eyebrow="WASL Admin" title={t('admin.title')} lede={t('admin.lede')} />
      <section className="block">
        <div className="container stack">
          <RoleNotice allowed={['admin']} />
          <p className="callout small">{t('admin.authNote')}</p>
          <div className="grid-2">
            <div className="admin-card stack">
              <h2 className="admin-h">{t('admin.reset')}</h2>
              <p className="small">{t('admin.resetBody')}</p>
              {!confirming ? (
                <div>
                  <button type="button" className="btn btn-secondary" onClick={() => (setConfirming(true), setDone(false))}>
                    {t('admin.reset')}
                  </button>
                </div>
              ) : (
                <div className="stack" role="alertdialog" aria-labelledby="reset-q">
                  <p id="reset-q" style={{ fontWeight: 600 }}>
                    {t('admin.resetConfirm')}
                  </p>
                  <div className="row">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => {
                        resetDemo();
                        setConfirming(false);
                        setDone(true);
                      }}
                    >
                      {t('admin.reset')}
                    </button>
                    <button type="button" className="btn btn-ghost" onClick={() => setConfirming(false)}>
                      {t('common.close')}
                    </button>
                  </div>
                </div>
              )}
              {done && (
                <p className="small" role="status">
                  {t('admin.resetDone')}
                </p>
              )}
            </div>
            <div className="admin-card stack">
              <h2 className="admin-h">{t('admin.storage')}</h2>
              <p className="small">{t('admin.storageBody', { key: STORAGE_KEY })}</p>
            </div>
          </div>
          <h2 className="section-title">{t('admin.quality')}</h2>
          <div className="table-wrap" tabIndex={0}>
            <table className="table">
              <tbody>
                {rows.map((r) => (
                  <tr key={r.label}>
                    <th scope="row">{r.label}</th>
                    <td className="mono">
                      <span className="row" style={{ gap: 6 }}>
                        {r.ok === true && <CheckCircle2 size={16} color="var(--c-olive)" aria-hidden="true" />}
                        {r.ok === false && <XCircle size={16} color="var(--c-danger)" aria-hidden="true" />}
                        {r.value}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h2 className="section-title">{t('admin.provenance')}</h2>
          <div className="prov-bar" aria-hidden="true">
            {provenance.map(({ o, n }) => (n > 0 ? <span key={o} className={`pv-${o}`} style={{ flexGrow: n }} /> : null))}
          </div>
          <ul className="list-plain prov-list">
            {provenance.map(({ o, n }) => (
              <li key={o}>
                <OriginBadge origin={o} /> <span className="num">{n}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
