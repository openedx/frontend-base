import '@testing-library/jest-dom';
import { fireEvent, render } from '@testing-library/react';
import { useMediaQuery } from 'react-responsive';

import MobileLayout from './MobileLayout';

jest.mock('react-responsive', () => ({
  useMediaQuery: jest.fn(),
}));

jest.mock('../../../runtime', () => ({
  Slot: ({ id }: { id: string }) => <div data-slot-id={id} />,
}));

const mockUseMediaQuery = useMediaQuery as jest.Mock;

describe('MobileLayout', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Answer the query the way a real window of the given width would.
    mockUseMediaQuery.mockImplementation(
      ({ minWidth, maxWidth }: { minWidth?: number; maxWidth: number }) => (
        window.innerWidth <= maxWidth
        && (minWidth === undefined || window.innerWidth >= minWidth)
      ),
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

  // 769-991px used to get the desktop layout, so apps register their
  // navigation only as desktop primary links; the hamburger menu has
  // to surface those links in that band or they are unreachable.
  it.each([769, 800, 991])(
    'surfaces desktop primary links in the menu at %ipx',
    (width) => {
      Object.defineProperty(window, 'innerWidth', { value: width, configurable: true });
      const { container } = render(<MobileLayout />);
      fireEvent.click(container.querySelector('button') as HTMLElement);

      expect(
        container.querySelector('[data-slot-id="org.openedx.frontend.slot.header.primaryLinks.v1"]'),
      ).not.toBeNull();
    },
  );

  // At <=768px apps register mobileMenuLinks themselves, and at
  // >=992px the desktop layout shows the primary links, so the menu
  // must not render a second copy in either range.
  it.each([375, 768, 992])(
    'does not duplicate primary links in the menu at %ipx',
    (width) => {
      Object.defineProperty(window, 'innerWidth', { value: width, configurable: true });
      const { container } = render(<MobileLayout />);
      fireEvent.click(container.querySelector('button') as HTMLElement);

      expect(
        container.querySelector('[data-slot-id="org.openedx.frontend.slot.header.primaryLinks.v1"]'),
      ).toBeNull();
    },
  );
});
