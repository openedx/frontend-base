import '@testing-library/jest-dom';
import { render } from '@testing-library/react';
import { useMediaQuery } from 'react-responsive';

import DesktopLayout from './DesktopLayout';

jest.mock('react-responsive', () => ({
  useMediaQuery: jest.fn(),
}));

jest.mock('../../../runtime', () => ({
  Slot: () => null,
}));

const mockUseMediaQuery = useMediaQuery as jest.Mock;

describe('DesktopLayout', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Answer the query the way a real window of the given width would.
    mockUseMediaQuery.mockImplementation(
      ({ maxWidth }: { maxWidth: number }) => window.innerWidth <= maxWidth,
    );
  });

  it.each([375, 480, 800, 920, 991])(
    'stays hidden at %ipx, where the mobile layout takes over',
    (width) => {
      Object.defineProperty(window, 'innerWidth', { value: width, configurable: true });
      const { container } = render(<DesktopLayout />);

      expect(mockUseMediaQuery).toHaveBeenCalledWith({ maxWidth: 991 });
      expect(container.firstChild).toHaveClass('d-none');
    },
  );

  it.each([992, 1200])('shows at %ipx', (width) => {
    Object.defineProperty(window, 'innerWidth', { value: width, configurable: true });
    const { container } = render(<DesktopLayout />);

    expect(container.firstChild).toHaveClass('d-flex');
  });
});
