import '@testing-library/jest-dom';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LayoutOperationTypes, WidgetOperationTypes } from '../../runtime';
import { getSiteConfig, setActiveRouteRoles, setSiteConfig } from '../../runtime/config';
import { IntlProvider } from '../../runtime/i18n';
import { initializeMockApp } from '../../runtime/testing';
import footerApp from './app';
import Footer from './Footer';

function renderFooter() {
  return render(
    <IntlProvider locale="en">
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    </IntlProvider>
  );
}

describe('Footer', () => {
  let baseSiteConfig: ReturnType<typeof getSiteConfig>;

  beforeAll(() => {
    initializeMockApp();
    baseSiteConfig = getSiteConfig();
  });

  afterEach(() => {
    setSiteConfig({ ...baseSiteConfig, apps: [] });
  });

  it('renders the default desktop footer layout', () => {
    setSiteConfig({ ...baseSiteConfig, apps: [footerApp] });

    const { container } = renderFooter();

    expect(container.querySelector('footer')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /powered by/i })).toBeInTheDocument();
  });

  it('labels the top slot\'s reveal button "More" when the slot has no label option', () => {
    setSiteConfig({
      ...baseSiteConfig,
      apps: [
        footerApp,
        {
          appId: 'test-app',
          slots: [
            {
              slotId: 'org.openedx.frontend.slot.footer.desktopTop.v1',
              id: 'test-app.revealedLink',
              op: WidgetOperationTypes.APPEND,
              element: <a href="https://example.com/help">Revealed link</a>,
            },
          ],
        },
      ],
    });

    renderFooter();

    expect(screen.getByTestId('helpToggleButton')).toHaveTextContent('More');
  });

  it('replaces the entire footer when desktopLayout.v1 widget is replaced', () => {
    setSiteConfig({
      ...baseSiteConfig,
      apps: [
        footerApp,
        {
          appId: 'test-app',
          slots: [
            {
              slotId: 'org.openedx.frontend.slot.footer.desktop.v1',
              id: 'test-app.customFooter',
              relatedId: 'org.openedx.frontend.widget.footer.desktopLayout.v1',
              op: WidgetOperationTypes.REPLACE,
              element: <div>Custom Footer Replacement</div>,
            },
          ],
        },
      ],
    });

    const { container } = renderFooter();

    expect(screen.getByText('Custom Footer Replacement')).toBeInTheDocument();
    expect(container.querySelector('footer')).not.toBeInTheDocument();
    expect(screen.queryByRole('img', { name: /powered by/i })).not.toBeInTheDocument();
  });

  it('replaces the entire footer when the desktop slot layout is replaced', () => {
    function CustomFooterLayout() {
      return <div>Custom Layout Replacement</div>;
    }

    setSiteConfig({
      ...baseSiteConfig,
      apps: [
        footerApp,
        {
          appId: 'test-app',
          slots: [
            {
              slotId: 'org.openedx.frontend.slot.footer.desktop.v1',
              op: LayoutOperationTypes.REPLACE,
              component: CustomFooterLayout,
            },
          ],
        },
      ],
    });

    const { container } = renderFooter();

    expect(screen.getByText('Custom Layout Replacement')).toBeInTheDocument();
    expect(container.querySelector('footer')).not.toBeInTheDocument();
    expect(screen.queryByRole('img', { name: /powered by/i })).not.toBeInTheDocument();
  });

  it('reveals the top slot\'s widgets with a single button', () => {
    setSiteConfig({
      ...baseSiteConfig,
      apps: [
        footerApp,
        {
          appId: 'test-app',
          slots: [
            {
              slotId: 'org.openedx.frontend.slot.footer.desktopTop.v1',
              op: LayoutOperationTypes.OPTIONS,
              options: { label: 'More links' },
            },
            {
              slotId: 'org.openedx.frontend.slot.footer.desktopTop.v1',
              id: 'test-app.revealedLink',
              op: WidgetOperationTypes.APPEND,
              element: <a href="https://example.com/help">Revealed link</a>,
            },
          ],
        },
      ],
    });

    renderFooter();

    // One control, not a button inside another element with the button role.
    const toggle = screen.getByRole('button', { name: 'More links' });
    expect(toggle.tagName).toBe('BUTTON');
    expect(toggle.parentElement?.closest('[role="button"]')).toBeNull();
    expect(toggle.querySelector('button, [role="button"]')).toBeNull();
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('link', { name: 'Revealed link' })).not.toBeInTheDocument();

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('link', { name: 'Revealed link' })).toBeVisible();

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });
  it('comes back closed after the top slot\'s widgets go away and return', () => {
    const role = 'org.openedx.frontend.role.footerTest.withHelp';
    setSiteConfig({
      ...baseSiteConfig,
      apps: [
        footerApp,
        {
          appId: 'test-app',
          slots: [
            {
              slotId: 'org.openedx.frontend.slot.footer.desktopTop.v1',
              op: LayoutOperationTypes.OPTIONS,
              options: { label: 'More links' },
            },
            {
              slotId: 'org.openedx.frontend.slot.footer.desktopTop.v1',
              id: 'test-app.revealedLink',
              op: WidgetOperationTypes.APPEND,
              element: <a href="https://example.com/help">Revealed link</a>,
              condition: { active: [role] },
            },
          ],
        },
      ],
    });
    act(() => setActiveRouteRoles([role]));

    renderFooter();

    fireEvent.click(screen.getByRole('button', { name: 'More links' }));
    expect(screen.getByRole('button', { name: 'More links' })).toHaveAttribute('aria-expanded', 'true');

    act(() => setActiveRouteRoles([]));
    expect(screen.queryByRole('button', { name: 'More links' })).not.toBeInTheDocument();

    act(() => setActiveRouteRoles([role]));
    expect(screen.getByRole('button', { name: 'More links' })).toHaveAttribute('aria-expanded', 'false');

    act(() => setActiveRouteRoles([]));
  });
});
