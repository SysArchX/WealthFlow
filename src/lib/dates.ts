/** Utilitários de data em ISO (YYYY-MM-DD) sem dependências e sem problemas de fuso. */

export function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function todayISO(): string {
  return toISODate(new Date());
}

/** Constrói Date local a partir de ISO para evitar deslocamento de dia por UTC. */
export function parseISODate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

export function addMonthsISO(iso: string, months: number): string {
  const date = parseISODate(iso);
  const targetMonth = date.getMonth() + months;
  const lastDay = new Date(date.getFullYear(), targetMonth + 1, 0).getDate();
  date.setDate(Math.min(date.getDate(), lastDay));
  date.setMonth(targetMonth);
  return toISODate(date);
}

export function daysUntil(iso: string, reference = todayISO()): number {
  const from = parseISODate(reference);
  const to = parseISODate(iso);
  return Math.round((to.getTime() - from.getTime()) / 86_400_000);
}

const MONTH_LABELS = [
  'jan', 'fev', 'mar', 'abr', 'mai', 'jun',
  'jul', 'ago', 'set', 'out', 'nov', 'dez',
];

export function formatDateBR(iso: string): string {
  const date = parseISODate(iso);
  return `${String(date.getDate()).padStart(2, '0')} ${MONTH_LABELS[date.getMonth()]}`;
}

export function formatMonthKey(iso: string): string {
  return iso.slice(0, 7);
}

export function nextDueFromDay(dueDay: number, reference = todayISO()): string {
  const now = parseISODate(reference);
  const base = new Date(now.getFullYear(), now.getMonth(), Math.min(dueDay, 28));
  const iso = toISODate(base);
  return daysUntil(iso, reference) < 0 ? addMonthsISO(iso, 1) : iso;
}
