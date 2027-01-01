import { screen } from '@testing-library/react';
import { renderWithProviders } from '../test-utils';
import Navbar from './Navbar';

const user = { userId: 7, email: 'ja@example.com', role: 'USER' as const, firstName: 'Tomasz', lastName: 'Testowy' };

describe('Navbar — zakładka „Podopieczni"', () => {
  test('widoczna z trybem trenera', () => {
    renderWithProviders(<Navbar />, { user: { ...user, coach: true } });
    expect(screen.getByRole('link', { name: 'Podopieczni' })).toHaveAttribute('href', '/podopieczni');
  });

  test('ukryta bez trybu trenera i dopóki flaga nie jest znana', () => {
    const { unmount } = renderWithProviders(<Navbar />, { user: { ...user, coach: false } });
    expect(screen.queryByRole('link', { name: 'Podopieczni' })).not.toBeInTheDocument();
    unmount();

    renderWithProviders(<Navbar />, { user: { ...user, coach: undefined } });
    expect(screen.queryByRole('link', { name: 'Podopieczni' })).not.toBeInTheDocument();
  });
});
