import { addDays, weekRangeLabel } from './calendar';

describe('weekRangeLabel', () => {
  test('tydzień w jednym miesiącu — miesiąc i rok raz', () => {
    expect(weekRangeLabel(new Date(2026, 10, 23))).toBe('23–29 listopada 2026');
  });

  test('tydzień na przełomie miesięcy — oba miesiące, rok raz', () => {
    expect(weekRangeLabel(new Date(2026, 10, 30))).toBe('30 listopada – 6 grudnia 2026');
  });

  test('tydzień na przełomie lat — obie daty pełne', () => {
    expect(weekRangeLabel(new Date(2025, 11, 29))).toBe('29 grudnia 2025 – 4 stycznia 2026');
  });
});

describe('addDays', () => {
  test('przejście przez zmianę czasu nie gubi ani nie dokłada dnia', () => {
    const next = addDays(new Date(2026, 9, 24), 7);
    expect([next.getFullYear(), next.getMonth(), next.getDate()]).toEqual([2026, 9, 31]);
  });
});
