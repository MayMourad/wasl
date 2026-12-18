import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, TrainFront } from 'lucide-react';
import { CheckBadge, OriginBadge, PageHeader, SourceRefs } from '../components/ui';
import { CheckList } from '../components/CheckList';
import { communityName, dataset } from '../data';
import { classifyChecks, facilityChecks, resolveFacility, resolveKits } from '../intelligence';
import { fmt, useT, type TKey } from '../localisation/i18n';
import { RegionMap } from '../modules/map/RegionMap';
import { useAppState } from '../services/AppState';
import type { CommunityId, Facility } from '../types';

export default function HubsPage() {
  const { t, lang } = useT();
  const { state, demand } = useAppState();
  const [selected, setSelected] = useState<string | null>('DEMO-F02');
  const [q, setQ] = useState('');
  const [community, setCommunity] = useState<CommunityId | ''>('');
  const [layers, setLayers] = useState({ demand: true, facilities: true, rail: true });
  const tpl = dataset.templates[0]!;

  const facilities = useMemo(() => dataset.facilities.map((f) => resolveFacility(f, state.assumptions)), [state.assumptions]);
  const demandBy = useMemo(() => Object.fromEntries(demand.groups.filter((g) => g.topicId === 'TOP-AIR').map((g) => [g.communityId, g.D])) as Partial<Record<CommunityId, number>>, [demand]);
  const list = facilities.filter((f) => (!community || f.communityId === community) && (!q || `${f.nameEn} ${f.nameAr} ${f.id}`.toLowerCase().includes(q.toLowerCase())));

  const selectedFacility: Facility | null = facilities.find((f) => f.id === selected) ?? null;
  const selectedCommunity = !selectedFacility && selected ? dataset.communities.find((c) => c.id === selected) ?? null : null;

  const detail = selectedFacility
    ? (() => {
        const kits = resolveKits(selectedFacility, { labResources: dataset.labResources, assumptions: state.assumptions });
        const model = selectedFacility.supportsModels[0] ?? 'local';
        const checks = facilityChecks({ facility: selectedFacility, template: tpl, model, learners: tpl.plannedCohort, kits: kits.count, kitsAvailabilityUnknown: kits.unknownAvailability, minEquipmentGrade: null });
        return { kits, checks, status: classifyChecks(checks) };
      })()
    : null;

  return (
    <>
      <PageHeader index="04" eyebrow="WASL Hubs" title={t('hubs.title')} lede={t('hubs.lede')} />
      <section className="hubs-stage">
        <div className="container">
          <div className="hubs-controls">
            <div className="community-strip" role="group" aria-label={t('hubs.selectCommunity')}>
              {dataset.communities.map((c) => {
                const on = selected === c.id || facilities.some((f) => f.id === selected && f.communityId === c.id);
                return (
                  <button key={c.id} type="button" className={`cchip ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => setSelected(c.id)}>
                    <span>{lang === 'ar' ? c.nameAr : c.nameEn}</span>
                    <span className="num">{demandBy[c.id] ?? 0}</span>
                  </button>
                );
              })}
            </div>
            <fieldset className="layer-toggles">
              <legend className="label">{t('hubs.layers')}</legend>
              {(['demand', 'facilities', 'rail'] as const).map((k) => (
                <label key={k} className="check-row">
                  <input type="checkbox" checked={layers[k]} onChange={(e) => setLayers((l) => ({ ...l, [k]: e.target.checked }))} />
                  {t(`hubs.layer.${k}` as TKey)}
                </label>
              ))}
            </fieldset>
          </div>
          <div className="map-layout">
            <div className="stack">
              <div className="map-frame">
                <RegionMap communities={dataset.communities} facilities={facilities} demandBy={demandBy} selected={selected} onSelect={(id) => setSelected(id)} railCommunities={['MZ', 'LIW']} layers={layers} />
              </div>
              <p className="xs muted">
                {t('hubs.mapNote')} <SourceRefs ids={['EST-03', 'S10']} />
              </p>
              <div className="row xs muted">
                <span className="lg lg-c">{t('hubs.legendCommunity')}</span>
                <span className="lg lg-f">{t('hubs.legendFacility')}</span>
                <span className="lg lg-a">{t('hubs.legendApprox')}</span>
                <span className="row" style={{ gap: 4 }}>
                  <TrainFront size={12} aria-hidden="true" /> {t('hubs.rail')}
                </span>
                <OriginBadge origin="simulated" />
              </div>
            </div>
            <aside className="detail-panel field-card" aria-live="polite">
              {selectedFacility && detail ? (
                <div className="stack">
                  <div className="row" style={{ gap: 6 }}>
                    <span className="tag">{selectedFacility.id}</span>
                    <OriginBadge origin={selectedFacility.origin} />
                  </div>
                  <h2 className="fc-title">{lang === 'ar' ? selectedFacility.nameAr : selectedFacility.nameEn}</h2>
                  <div className="fc-figs">
                    <div>
                      <span className="num">{selectedFacility.learnerCapacity ?? '—'}</span>
                      <span className="xs muted">{t('hubs.capacity')}</span>
                    </div>
                    <div>
                      <span className="num">{detail.kits.count ?? '—'}</span>
                      <span className="xs muted">{t('hubs.kits')}</span>
                    </div>
                    <div>
                      <span className="num">{selectedFacility.computers ?? '—'}</span>
                      <span className="xs muted">{t('hubs.computers')}</span>
                    </div>
                  </div>
                  <p className="small muted">
                    {communityName(selectedFacility.communityId, lang)} · {t(`hubs.precision.${selectedFacility.locationPrecision}` as TKey)}
                  </p>
                  <dl className="dl-grid">
                    <dt>{t('hubs.existence')}</dt>
                    <dd>
                      <OriginBadge origin={selectedFacility.existence} /> <SourceRefs ids={selectedFacility.sourceIds} />
                    </dd>
                    <dt>{t('hubs.capacity')}</dt>
                    <dd className="mono">{selectedFacility.learnerCapacity ?? t('common.unknown')}</dd>
                    <dt>{t('hubs.occupancy')}</dt>
                    <dd className="mono">{selectedFacility.totalOccupancy ?? t('common.unknown')}</dd>
                    <dt>{t('hubs.computers')}</dt>
                    <dd className="mono">{selectedFacility.computers ?? t('common.unknown')}</dd>
                    <dt>{t('hubs.kits')}</dt>
                    <dd className="mono">{detail.kits.count ?? t('common.unknown')}</dd>
                    <dt>{t('hubs.connectivity')}</dt>
                    <dd className="mono">{selectedFacility.connectivityMbps === null ? t('common.unknown') : `${selectedFacility.connectivityMbps} Mbps`}</dd>
                    <dt>{t('hubs.stepFree')}</dt>
                    <dd>{selectedFacility.stepFreeAccess === null ? t('common.unknown') : selectedFacility.stepFreeAccess ? t('common.yes') : t('common.no')}</dd>
                    <dt>{t('hubs.permission')}</dt>
                    <dd>
                      <CheckBadge state={selectedFacility.permission} />
                    </dd>
                    <dt>{t('hubs.availability')}</dt>
                    <dd>
                      <CheckBadge state={selectedFacility.availability} />
                    </dd>
                    <dt>{t('hubs.models')}</dt>
                    <dd>{selectedFacility.supportsModels.map((m) => t(`common.model.${m}` as TKey)).join(' · ')}</dd>
                  </dl>
                  <p className="xs muted">{selectedFacility.notesEn}</p>
                  <h3 className="small">{t('hubs.suitability', { template: lang === 'ar' ? tpl.titleAr : tpl.titleEn })}</h3>
                  <p>
                    <span className={`badge s-${detail.status}`}>{t(`planner.status.${detail.status}` as TKey)}</span>
                  </p>
                  <CheckList checks={detail.checks} />
                  <Link to="/insights/planner">{t('common.openPlanner')}</Link>
                </div>
              ) : selectedCommunity ? (
                <div className="stack">
                  <h2 className="fc-title">{lang === 'ar' ? selectedCommunity.nameAr : selectedCommunity.nameEn}</h2>
                  <p className="callout small">{t('hubs.approxNote')}</p>
                  <p className="small mono">
                    {selectedCommunity.lat?.toFixed(3)}°N, {selectedCommunity.lon?.toFixed(3)}°E <OriginBadge origin={selectedCommunity.coordinateOrigin} />
                  </p>
                  <p className="small">
                    {t('hubs.demand')}: <span className="mono">{demandBy[selectedCommunity.id] ?? 0}</span>
                  </p>
                  <ul className="list-plain">
                    {facilities
                      .filter((f) => f.communityId === selectedCommunity.id)
                      .map((f) => (
                        <li key={f.id} style={{ paddingBlock: 4 }}>
                          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSelected(f.id)}>
                            {lang === 'ar' ? f.nameAr : f.nameEn}
                          </button>
                        </li>
                      ))}
                  </ul>
                </div>
              ) : (
                <p className="muted">{t('hubs.select')}</p>
              )}
            </aside>
          </div>

          <h2 className="section-title">{t('hubs.list')}</h2>
          <div className="assume-grid connect-filters">
            <div className="field">
              <label htmlFor="h-q">{t('common.search')}</label>
              <div style={{ position: 'relative' }}>
                <Search size={16} aria-hidden="true" style={{ position: 'absolute', insetInlineStart: 12, top: 14, color: 'var(--text-2)' }} />
                <input id="h-q" className="input" style={{ paddingInlineStart: 36 }} value={q} onChange={(e) => setQ(e.target.value)} />
              </div>
            </div>
            <div className="field">
              <label htmlFor="h-c">{t('common.community')}</label>
              <select id="h-c" className="input" value={community} onChange={(e) => setCommunity(e.target.value as CommunityId | '')}>
                <option value="">{t('common.all')}</option>
                {dataset.communities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {lang === 'ar' ? c.nameAr : c.nameEn}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="table-wrap" tabIndex={0}>
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>{t('hubs.list')}</th>
                  <th>{t('common.community')}</th>
                  <th className="num">{t('hubs.capacity')}</th>
                  <th className="num">{t('hubs.occupancy')}</th>
                  <th className="num">{t('hubs.kits')}</th>
                  <th>{t('hubs.permission')}</th>
                  <th>{t('hubs.availability')}</th>
                  <th>{t('origin.title')}</th>
                </tr>
              </thead>
              <tbody>
                {list.map((f) => (
                  <tr key={f.id} className={selected === f.id ? 'highlight' : undefined}>
                    <td className="mono xs">{f.id}</td>
                    <td>
                      <button type="button" className="btn btn-ghost btn-sm" style={{ paddingInline: 0, textAlign: 'start', whiteSpace: 'normal' }} onClick={() => setSelected(f.id)}>
                        {lang === 'ar' ? f.nameAr : f.nameEn}
                      </button>
                    </td>
                    <td className="small">{f.communityId ? communityName(f.communityId, lang) : t('common.outsideRegion')}</td>
                    <td className="num">{f.learnerCapacity ?? '—'}</td>
                    <td className="num">{f.totalOccupancy ?? '—'}</td>
                    <td className="num">{fmt(resolveKits(f, { labResources: dataset.labResources, assumptions: state.assumptions }).count)}</td>
                    <td>
                      <CheckBadge state={f.permission} />
                    </td>
                    <td>
                      <CheckBadge state={f.availability} />
                    </td>
                    <td>
                      <OriginBadge origin={f.origin} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
