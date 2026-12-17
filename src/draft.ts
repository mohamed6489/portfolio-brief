import type { Answers, Draft } from './types';

export const DRAFT_KEY = 'portfolio_dark_v1';
export const makeId = () => {
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (n) => n.toString(16).padStart(2, '0')).join('');
};
function safeIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [makeId()];
  const ids = [...new Set(value.filter((v): v is string => typeof v === 'string' && /^[a-z0-9]{1,12}$/.test(v)))].slice(0, 8);
  return ids;
}
export function loadDraft(): Draft {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(DRAFT_KEY) || '{}');
    if (typeof raw !== 'object' || !raw || Array.isArray(raw)) throw new Error('Invalid draft');
    const obj = raw as Record<string, unknown>;
    const entries = typeof obj.answers === 'object' && obj.answers && !Array.isArray(obj.answers) ? obj.answers : obj;
    const answers: Answers = Object.fromEntries(Object.entries(entries).filter(([k, v]) => k !== 'access' && k !== 'consent' && /^[a-z0-9_]{1,70}$/i.test(k) && typeof v === 'string').map(([k,v]) => [k, String(v).slice(0,15000)]));
    return { answers, brands: safeIds(obj.brands), cases: safeIds(obj.cases) };
  } catch {
    return { answers: {}, brands: [makeId()], cases: [makeId()] };
  }
}
export function persistDraft(draft: Draft): boolean {
  try {
    // Keep compatibility with the former HTML draft shape.
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...draft.answers, brands: draft.brands, cases: draft.cases }));
    return true;
  } catch { return false; }
}
export function clearDraft(): void {
  try { localStorage.removeItem(DRAFT_KEY); } catch { /* Browser storage can be unavailable. */ }
}
export function readInviteKey(): string {
  const value = new URLSearchParams(window.location.hash.slice(1)).get('key') || '';
  return /^[a-f0-9]{20}$/i.test(value) ? value : '';
}
