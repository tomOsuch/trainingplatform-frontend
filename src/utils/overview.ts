import { CalendarItem } from '../types/workout';

export function isUnresolved(item: CalendarItem, todayIso: string): boolean {
  return item.kind === 'plan' && item.state === 'planned' && item.date < todayIso;
}
