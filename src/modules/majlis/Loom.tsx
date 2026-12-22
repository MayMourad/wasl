import { useState, type CSSProperties } from 'react';
import { useT, type TKey } from '../../localisation/i18n';

/** The engine's nine steps as one unbroken woven band. The shuttle marks the step being read. */
const STEPS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
const MOTIF = ['teeth', 'eyes', 'chev', 'twill', 'eyes', 'teeth', 'chev', 'eyes', 'twill'] as const;
const TONE = ['var(--c-aubergine)', 'var(--c-terracotta)', 'var(--c-olive)', 'var(--c-sandstone-deep)', 'var(--c-terracotta-deep)', 'var(--c-aubergine)', 'var(--c-olive-deep)', 'var(--c-terracotta)', 'var(--c-sandstone-deep)'];
const FORMULA: Partial<Record<number, TKey>> = { 2: 'loom.f2', 3: 'loom.f3', 4: 'loom.f4', 8: 'loom.f8' };

export function Loom() {
  const { t } = useT();
  const [at, setAt] = useState(0);
  const step = STEPS[at] ?? 1;
  const f = FORMULA[step];
  return (
    <section className="loom" aria-labelledby="loom-title">
      <div className="loom-head">
        <h2 id="loom-title">{t('loom.title')}</h2>
        <p>{t('loom.lede')}</p>
      </div>
      <div className="loom-band" style={{ '--at': at } as CSSProperties}>
        <span className="loom-shuttle" aria-hidden="true" />
        <ol className="loom-steps" aria-label={t('loom.label')}>
          {STEPS.map((s, i) => (
            <li key={s}>
              <button type="button" className={`loom-step m-${MOTIF[i]}`} style={{ '--tone': TONE[i] } as CSSProperties} aria-pressed={at === i} onClick={() => setAt(i)}>
                <span className="loom-swatch" aria-hidden="true" />
                <span className="loom-n">{s}</span>
                <span className="loom-name">{t(`loom.s${s}` as TKey)}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <div className="loom-read" aria-live="polite">
        <p className="loom-read-title">
          {step} · {t(`loom.s${step}` as TKey)}
        </p>
        <p>{t(`loom.s${step}d` as TKey)}</p>
        {f && <code>{t(f)}</code>}
      </div>
    </section>
  );
}
