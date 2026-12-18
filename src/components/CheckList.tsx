import type { ConstraintCheck } from '../intelligence';
import { useT, type TKey } from '../localisation/i18n';

export function CheckList({ checks }: { checks: ConstraintCheck[] }) {
  const { t } = useT();
  return (
    <ul className="check-list">
      {checks.map((c, i) => (
        <li key={`${c.id}-${i}`}>
          <span className={c.state === 'pass' ? 'ok' : c.state === 'fail' ? 'bad' : 'unk'} aria-hidden="true">
            {c.state === 'pass' ? '✓' : c.state === 'fail' ? '✕' : '?'}
          </span>
          <span>
            <span className="visually-hidden">{t(`check.state.${c.state}` as TKey)}: </span>
            {t(`check.${c.id}` as TKey, {
              ...c.params,
              format: c.params.format ? t(`common.format.${String(c.params.format)}` as TKey) : undefined,
              have: c.params.have === null ? '?' : (c.params.have as number | undefined),
            })}
            {c.simulated && c.state === 'pass' ? <span className="muted"> · {t('common.check.simulated-confirmed')}</span> : null}
          </span>
        </li>
      ))}
    </ul>
  );
}
