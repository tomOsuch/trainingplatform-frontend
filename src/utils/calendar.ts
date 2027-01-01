export interface CalendarDay {
  date: Date;
  iso: string;
  inCurrentMonth: boolean;
  isToday: boolean;
}

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function buildMonthGrid(anchor: Date): CalendarDay[] {
  const year = anchor.getFullYear();
  const month = anchor.getMonth();
  const first = new Date(year, month, 1);
  const startOffset = (first.getDay() + 6) % 7; // getDay(): Nd=0 -> Pn=0
  const start = new Date(year, month, 1 - startOffset);
  const todayIso = toISODate(new Date());

  return Array.from({ length: 42 }, (_, i) => {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    const iso = toISODate(date);
    return { date, iso, inCurrentMonth: date.getMonth() === month, isToday: iso === todayIso };
  });
}

export function startOfWeek(d: Date): Date {
  const offset = (d.getDay() + 6) % 7;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - offset);
}

export function buildWeekGrid(anchor: Date): CalendarDay[] {
  const start = startOfWeek(anchor);
  const todayIso = toISODate(new Date());
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    const iso = toISODate(date);
    return { date, iso, inCurrentMonth: true, isToday: iso === todayIso };
  });
}

export function timeToMinutes(t: string | null): number | null {
  if (!t) return null;
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

export function formatDatePl(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
}

export function weekdayPl(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("pl-PL", { weekday: "long" }).format(
    new Date(y, m - 1, d)
  );
}

export function formatDateTimePl(isoDateTime: string): string {
  const [datePart, timePart = ""] = isoDateTime.split("T");
  const [y, m, d] = datePart.split("-");
  return `${d}.${m}.${y}${timePart ? `, ${timePart.slice(0, 5)}` : ""}`;
}

export const MONTH_NAMES = [
  'Styczeń',
  'Luty',
  'Marzec',
  'Kwiecień',
  'Maj',
  'Czerwiec',
  'Lipiec',
  'Sierpień',
  'Wrzesień',
  'Październik',
  'Listopad',
  'Grudzień',
];

export const WEEKDAY_NAMES = ['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So', 'Nd'];

export const MONTH_NAMES_GENITIVE = [
  'stycznia',
  'lutego',
  'marca',
  'kwietnia',
  'maja',
  'czerwca',
  'lipca',
  'sierpnia',
  'września',
  'października',
  'listopada',
  'grudnia',
];

export function addDays(d: Date, days: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);
}

export function weekRangeLabel(weekStart: Date): string {
  const end = addDays(weekStart, 6);
  const g = MONTH_NAMES_GENITIVE;
  const [sd, sm, sy] = [weekStart.getDate(), weekStart.getMonth(), weekStart.getFullYear()];
  const [ed, em, ey] = [end.getDate(), end.getMonth(), end.getFullYear()];

  if (sy !== ey) return `${sd} ${g[sm]} ${sy} – ${ed} ${g[em]} ${ey}`;
  if (sm !== em) return `${sd} ${g[sm]} – ${ed} ${g[em]} ${ey}`;
  return `${sd}–${ed} ${g[em]} ${ey}`;
}
