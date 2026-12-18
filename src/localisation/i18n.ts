import { useCallback } from 'react';
import { useAppState } from '../services/AppState';
import { ar } from './ar';
import { en, type TKey } from './en';

export type Lang = 'en' | 'ar';
export const dictionaries: Record<Lang, Record<TKey, string>> = { en, ar };

export type TParams = Record<string, string | number | null | undefined>;

export function translate(lang: Lang, key: TKey, params?: TParams): string {
  const template = dictionaries[lang][key] ?? en[key] ?? key;
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (_, k: string) => {
    const v = params[k];
    return v === null || v === undefined ? '—' : String(v);
  });
}

/** Numbers use Western digits in both languages for metric consistency. */
export function fmt(n: number | null | undefined, digits = 0): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return '—';
  return new Intl.NumberFormat('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);
}

export function useT() {
  const { state } = useAppState();
  const lang = state.lang;
  const t = useCallback((key: TKey, params?: TParams) => translate(lang, key, params), [lang]);
  return { t, lang };
}

export type { TKey };
