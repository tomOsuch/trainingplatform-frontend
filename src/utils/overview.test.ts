import { CalendarItem } from '../types/workout';
import { isUnresolved } from './overview';

const TODAY = '2026-11-26';

const item = (patch: Partial<CalendarItem>): CalendarItem => ({
  key: 'plan-1',
  kind: 'plan',
  id: 1,
  date: '2026-11-25',
  time: null,
  durationMin: null,
  label: 'Interwały',
  color: '#9B59B6',
  iconName: 'music',
  state: 'planned',
  fromCoach: false,
  coachName: null,
  ...patch,
});

describe('isUnresolved', () => {
  test('plan zaplanowany z minioną datą jest nierozstrzygnięty', () => {
    expect(isUnresolved(item({}), TODAY)).toBe(true);
  });

  test('plan na dziś jeszcze nie — trening może być przed użytkownikiem', () => {
    expect(isUnresolved(item({ date: TODAY }), TODAY)).toBe(false);
  });

  test('plan rozstrzygnięty nie jest nierozstrzygnięty, choćby był z przeszłości', () => {
    expect(isUnresolved(item({ state: 'done' }), TODAY)).toBe(false);
    expect(isUnresolved(item({ state: 'skipped' }), TODAY)).toBe(false);
    expect(isUnresolved(item({ state: 'cancelled' }), TODAY)).toBe(false);
  });

  test('wpis w dzienniku nigdy — to fakt, nie zamiar', () => {
    expect(isUnresolved(item({ kind: 'log', key: 'log-1', state: 'done' }), TODAY)).toBe(false);
  });
});
