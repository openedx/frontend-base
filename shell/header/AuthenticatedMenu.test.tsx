import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';

import AuthenticatedMenu from './AuthenticatedMenu';

jest.mock('../../runtime', () => ({
  Slot: () => null,
  useAuthenticatedUser: () => ({
    name: 'A Very Long User Name That Would Overflow',
    username: 'longusername',
    avatar: undefined,
  }),
}));

describe('AuthenticatedMenu', () => {
  it('names the toggle for assistive technology at every width', () => {
    render(<AuthenticatedMenu />);

    expect(screen.getByRole('button', {
      name: 'A Very Long User Name That Would Overflow',
    })).toBeInTheDocument();
  });

  it('hides the user name below sm and caps it at wider widths', () => {
    render(<AuthenticatedMenu />);

    const name = screen.getByText('A Very Long User Name That Would Overflow');
    expect(name).toHaveClass('d-none', 'd-sm-inline-block', 'text-truncate');
    expect(name).toHaveStyle({ maxWidth: '7rem' });
  });
});
