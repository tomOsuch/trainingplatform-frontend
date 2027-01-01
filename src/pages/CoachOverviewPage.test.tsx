import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../test-utils';
import CoachOverviewPage from './CoachOverviewPage';
import { addDays, startOfWeek, weekRangeLabel } from '../utils/calendar';

const coach = { userId: 7, email: 'trener@example.com', role: 'USER' as const, coach: true };
const thisWeek = () => startOfWeek(new Date());
const rangeHeading = (start: Date) => screen.getByRole('heading', { level: 2, name: weekRangeLabel(start) });

describe('CoachOverviewPage — nawigacja tygodnia', () => {
  test('startuje od bieżącego tygodnia i oznacza dzisiejszy dzień', () => {
    renderWithProviders(<CoachOverviewPage />, { user: coach });

    expect(rangeHeading(thisWeek())).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /· dziś/ })).toHaveAttribute('aria-current', 'date');
  });

  test('strzałki przesuwają o tydzień, „Dziś" wraca do bieżącego', async () => {
    renderWithProviders(<CoachOverviewPage />, { user: coach });

    await userEvent.click(screen.getByRole('button', { name: 'Następny tydzień' }));
    expect(rangeHeading(addDays(thisWeek(), 7))).toBeInTheDocument();
    expect(screen.queryByText(/· dziś/)).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Poprzedni tydzień' }));
    await userEvent.click(screen.getByRole('button', { name: 'Poprzedni tydzień' }));
    expect(rangeHeading(addDays(thisWeek(), -7))).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Dziś' }));
    expect(rangeHeading(thisWeek())).toBeInTheDocument();
  });
});