import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ExternalLink, Search } from 'lucide-react';
import { OriginBadge, PageHeader, SourceRefs } from '../../components/ui';
import { dataset } from '../../data';
import { useT, type TKey } from '../../localisation/i18n';
import type { EvidenceSource } from '../../types';
import { Section } from './shared';

const CATS: EvidenceSource['category'][] = [
  'official-statistics',
  'published-programme',
  'market-benchmark',
  'derived-estimate',
  'reference-geography',
  'synthetic-dataset',
  'unverified-assumption',
  'competition-document',
  'comparator',
  'design-reference',
  'technical-reference',
];

export default function EvidencePage() {
  const { t, lang } = useT();
  const { hash } = useLocation();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<EvidenceSource['category'] | ''>('');
  const target = hash ? decodeURIComponent(hash.slice(1)) : '';

  useEffect(() => {
    if (!target) return;
    setQ('');
    setCat('');
    const id = window.setTimeout(() => document.getElementById(`src-${target}`)?.scrollIntoView({ block: 'center' }), 50);
    return () => window.clearTimeout(id);
  }, [target]);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return dataset.sources.filter(
      (s) => (!cat || s.category === cat) && (!needle || `${s.id} ${s.title} ${s.publisher} ${s.usedFor} ${s.limitation}`.toLowerCase().includes(needle)),
    );
  }, [q, cat]);

  return (
    <>
      <PageHeader index="05" eyebrow="WASL Insights" title={t('evidence.title')} lede={t('evidence.lede')} />
      <Section>
        <div className="assume-grid">
          <div className="field">
            <label htmlFor="ev-q">{t('evidence.search')}</label>
            <div style={{ position: 'relative' }}>
              <Search size={16} aria-hidden="true" style={{ position: 'absolute', insetInlineStart: 12, top: 14, color: 'var(--text-2)' }} />
              <input id="ev-q" type="search" className="input" style={{ paddingInlineStart: 36 }} value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="ev-cat">{t('evidence.category')}</label>
            <select id="ev-cat" className="input" value={cat} onChange={(e) => setCat(e.target.value as EvidenceSource['category'] | '')}>
              <option value="">{t('common.all')}</option>
              {CATS.map((c) => (
                <option key={c} value={c}>
                  {t(`evidence.cat.${c}` as TKey)}
                </option>
              ))}
            </select>
          </div>
        </div>
        <p className="small muted" aria-live="polite">
          {t('common.results')}: {list.length}
        </p>
        <ul className="list-plain">
          {list.map((s) => {
            const restricted = /restricted/i.test(s.limitation);
            return (
              <li key={s.id} id={`src-${s.id}`} className={`entry ${target === s.id ? 'highlight' : ''}`} tabIndex={-1}>
                <div className="spread">
                  <div className="row" style={{ gap: 6 }}>
                    <span className="tag mono">{s.id}</span>
                    <OriginBadge origin={s.origin} />
                    <span className="xs muted">{t(`evidence.cat.${s.category}` as TKey)}</span>
                  </div>
                  {s.asOf && (
                    <span className="xs muted">
                      {t('evidence.asOf')} {s.asOf}
                    </span>
                  )}
                </div>
                <h3 style={{ fontSize: 'var(--fs-md)', marginBlock: 'var(--s-2)' }}>{s.title}</h3>
                <p className="small muted">{s.publisher}</p>
                <dl className="dl-grid small">
                  <dt>{t('evidence.usedFor')}</dt>
                  <dd>{s.usedFor}</dd>
                  <dt>{t('evidence.limitation')}</dt>
                  <dd>{s.limitation}</dd>
                </dl>
                {restricted && <p className="callout xs">{t('evidence.restricted')}</p>}
                <p className="small">
                  {s.url ? (
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="row" style={{ display: 'inline-flex', gap: 4 }}>
                      {t('evidence.open')} <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="muted">{t('evidence.noLink')}</span>
                  )}
                </p>
              </li>
            );
          })}
        </ul>
      </Section>
      <Section title={t('evidence.figuresTitle')}>
        <div className="table-wrap" tabIndex={0}>
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>{t('evidence.field')}</th>
                <th className="num">{t('common.results')}</th>
                <th>{t('origin.title')}</th>
                <th>{t('common.sources')}</th>
              </tr>
            </thead>
            <tbody>
              {dataset.figures.map((f) => (
                <tr key={f.id}>
                  <td className="mono xs">{f.id}</td>
                  <td>
                    {lang === 'ar' ? f.labelAr : f.labelEn}
                    <div className="xs muted">{f.noteEn}</div>
                  </td>
                  <td className="num mono">
                    {f.display} <span className="xs muted">{f.unitEn}</span>
                  </td>
                  <td>
                    <OriginBadge origin={f.origin} />
                  </td>
                  <td>
                    <SourceRefs ids={f.sourceIds} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <Section title={t('evidence.fieldsTitle')}>
        <div className="table-wrap" tabIndex={0} style={{ maxHeight: 480, overflowY: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th>{t('evidence.entity')}</th>
                <th>{t('evidence.field')}</th>
                <th>{t('origin.title')}</th>
                <th>{t('common.source')}</th>
                <th>{t('evidence.limitation')}</th>
              </tr>
            </thead>
            <tbody>
              {dataset.fieldEvidence.map((f, i) => (
                <tr key={`${f.entityId}-${f.fieldPath}-${i}`}>
                  <td className="xs">
                    <span className="muted">{f.entityType}</span> <span className="mono">{f.entityId}</span>
                  </td>
                  <td className="mono xs">{f.fieldPath}</td>
                  <td>
                    <OriginBadge origin={f.origin} compact />
                  </td>
                  <td>{f.sourceId ? <SourceRefs ids={[f.sourceId]} /> : '—'}</td>
                  <td className="xs">{f.assumptions}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <Section title={t('evidence.gapsTitle')}>
        <ul>
          {(['evidence.gap1', 'evidence.gap2', 'evidence.gap3', 'evidence.gap4', 'evidence.gap5'] as const).map((k) => (
            <li key={k}>{t(k)}</li>
          ))}
        </ul>
      </Section>
    </>
  );
}
