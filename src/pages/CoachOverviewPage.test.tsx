import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders, mockFetch } from '../test-utils';
import CoachOverviewPage from './CoachOverviewPage';
import { addDays, startOfWeek, toISODate, weekRangeLabel } from '../utils/calendar';
import { TrainingPlan } from '../types/workout';

const coach = { userId: 7, email: 'trener@example.com', role: 'USER' as const, coach: true };
const thisWeek = () => startOfWeek(new Date());
const rangeHeading = (start: Date) => screen.getByRole('heading', { level: 2, name: weekRangeLabel(start) });

const EMPTY_MINE = 'Brak Twoich treningów w tym tygodniu';

const emptyWeeks = (n: number) => Array.from({ length: n * 2 }, () => ({ status: 200, body: [] }));

const plan = (patch: Partial<TrainingPlan>): TrainingPlan => ({
  id: 1,
  title: 'Trening',
  categoryId: 1,
  categoryName: 'Taniec',
  categoryColor: '#9B59B6',
  categoryIconName: 'music',
  plannedDate: '2026-11-26',
  plannedTime: null,
  durationMin: null,
  notes: null,
  status: 'PLANNED',
  createdByCoach: false,
  createdByName: null,
  createdById: null,
  ...patch,
});

describe('CoachOverviewPage — nawigacja tygodnia', () => {
  afterEach(() => jest.restoreAllMocks());
  test('startuje od bieżącego tygodnia i oznacza dzisiejszy dzień', async () => {
    mockFetch(...emptyWeeks(1));
    renderWithProviders(<CoachOverviewPage />, { user: coach });

    expect(rangeHeading(thisWeek())).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /· dziś/ })).toHaveAttribute('aria-current', 'date');
    await screen.findByText(EMPTY_MINE);
  });

  test('strzałki przesuwają o tydzień, „Dziś" wraca do bieżącego', async () => {
    mockFetch(...emptyWeeks(5)); // start + cztery przełączenia tygodnia = pięć par (plany, wpisy)
    renderWithProviders(<CoachOverviewPage />, { user: coach });

    await userEvent.click(screen.getByRole('button', { name: 'Następny tydzień' }));
    expect(rangeHeading(addDays(thisWeek(), 7))).toBeInTheDocument();
    expect(screen.queryByText(/· dziś/)).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Poprzedni tydzień' }));
    await userEvent.click(screen.getByRole('button', { name: 'Poprzedni tydzień' }));
    expect(rangeHeading(addDays(thisWeek(), -7))).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Dziś' }));
    expect(rangeHeading(thisWeek())).toBeInTheDocument();
    await screen.findByText(EMPTY_MINE); // domyka ostatnie pobranie przed końcem testu
  });

  describe('CoachOverviewPage — wiersz „Ja"', () => {
    afterEach(() => jest.restoreAllMocks());

    test('pokazuje własne plany z tygodnia, pytając o pełny tydzień pn–nd', async () => {
      const spy = mockFetch(
        { status: 200, body: [plan({ title: 'Salsa', plannedDate: toISODate(new Date()) })] },
        { status: 200, body: [] },
      );
      renderWithProviders(<CoachOverviewPage />, { user: coach });

      expect(await screen.findByTitle('Salsa')).toBeInTheDocument();
      expect(screen.getByRole('rowheader', { name: 'Ja' })).toBeInTheDocument();
      expect(String(spy.mock.calls[0][0])).toContain(`from=${toISODate(thisWeek())}`);
      expect(String(spy.mock.calls[0][0])).toContain(`to=${toISODate(addDays(thisWeek(), 6))}`);
    });

    test('plan z minionego tygodnia bez decyzji ma „?"', async () => {
      mockFetch(
        ...emptyWeeks(1),
        { status: 200, body: [plan({ title: 'Siłownia', plannedDate: toISODate(addDays(thisWeek(), -7)) })] },
        { status: 200, body: [] },
      );
      renderWithProviders(<CoachOverviewPage />, { user: coach });

      await userEvent.click(screen.getByRole('button', { name: 'Poprzedni tydzień' }));

      expect(await screen.findByTitle('Siłownia · termin minął, bez decyzji')).toHaveTextContent('?');
    });

    test('pusty tydzień to jedno zdanie zamiast siedmiu pustych komórek', async () => {
      mockFetch(...emptyWeeks(1));
      renderWithProviders(<CoachOverviewPage />, { user: coach });

      expect(await screen.findByText(EMPTY_MINE)).toBeInTheDocument();
    });

    test('wyłączenie „Moje treningi" chowa wiersz i przestaje pytać o własne dane', async () => {
      const spy = mockFetch(...emptyWeeks(1));
      renderWithProviders(<CoachOverviewPage />, { user: coach });
      await screen.findByText(EMPTY_MINE);

      await userEvent.click(screen.getByRole('checkbox', { name: 'Moje treningi' }));
      expect(screen.queryByRole('rowheader', { name: 'Ja' })).not.toBeInTheDocument();

      await userEvent.click(screen.getByRole('button', { name: 'Następny tydzień' }));
      expect(spy).toHaveBeenCalledTimes(2);
    });

    test('błąd pobrania własnych treningów pokazuje komunikat serwera', async () => {
      mockFetch({ status: 500, body: { message: 'Serwer niedostępny' } }, { status: 200, body: [] });
      renderWithProviders(<CoachOverviewPage />, { user: coach });

      expect(await screen.findByText('Serwer niedostępny')).toBeInTheDocument();
      expect(screen.queryByRole('rowheader', { name: 'Ja' })).not.toBeInTheDocument();
    });
  });
});
