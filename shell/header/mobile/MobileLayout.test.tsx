import '@testing-library/jest-dom';
import { render } from '@testing-library/react';
import { useMediaQuery } from 'react-responsive';

import MobileLayout from './MobileLayout';

jest.mock('react-responsive', () => ({
  useMediaQuery: jest.fn(),
}));

jest.mock('../../../runtime', () => ({
  Slot: () => null,
}));

const mockUseMediaQuery = useMediaQuery as jest.Mock;

describe('MobileLayout', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Answer the query the way a real window of the given width would.
    mockUseMediaQuery.mockImplementation(
      ({ maxWidth }: { maxWidth: number }) => window.innerWidth <= maxWidth,
    );
  });

  it.each([375, 480, 800, 920, 991])(
    'shows at %ipx, where the desktop header would overflow',
    (width) => {
      Object.defineProperty(window, 'innerWidth', { value: width, configurable: true });
      const { container } = render(<MobileLayout />);

      expect(mockUseMediaQuery).toHaveBeenCalledWith({ maxWidth: 991 });
      expect(container.firstChild).toHaveClass('d-flex');
    },
  );

  it.each([992, 1200])('stays hidden at %ipx', (width) => {
    Object.defineProperty(window, 'innerWidth', { value: width, configurable: true });
    const { container } = render(<MobileLayout />);

    expect(container.firstChild).toHaveClass('d-none');
  });
});
