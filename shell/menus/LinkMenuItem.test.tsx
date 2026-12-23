import '@testing-library/jest-dom';
import { ComponentProps } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';

import { mergeSiteConfig, setActiveRouteRoles } from '../../runtime';
import { IntlProvider } from '../../runtime/i18n';
import LinkMenuItem from './LinkMenuItem';

const accountRole = 'org.openedx.frontend.role.linkMenuItemTest.account';
const passwordRole = 'org.openedx.frontend.role.linkMenuItemTest.password';
const profileRole = 'org.openedx.frontend.role.linkMenuItemTest.profile';
const externalUrl = 'https://apps.example.com/profile/';

mergeSiteConfig({
  apps: [{
    appId: 'org.openedx.frontend.app.linkMenuItemTest',
    routes: [{ path: '/account/*', handle: { roles: [accountRole] } }],
  }],
  externalRoutes: [{ role: profileRole, url: externalUrl }],
});

function LocationDisplay() {
  const { pathname } = useLocation();
  return <div data-testid="location">{pathname}</div>;
}

function renderItem(props: Partial<ComponentProps<typeof LinkMenuItem>>, initialEntry = '/home') {
  return render(
    <IntlProvider locale="en">
      <MemoryRouter initialEntries={[initialEntry]}>
        <LinkMenuItem label="Account" {...props} />
        <LocationDisplay />
      </MemoryRouter>
    </IntlProvider>
  );
}

// jsdom cannot navigate, so keep a plain anchor's click from reaching it.
function clickWithoutNavigating(link: HTMLElement) {
  link.addEventListener('click', (event) => event.preventDefault());
  fireEvent.click(link);
}

const variants = ['hyperlink', 'navLink', 'navDropdownItem', 'dropdownItem'] as const;

// Paragon's Hyperlink defaults target to _self and adds noopener noreferrer to any rel on a _blank
// link. The other variants render the rel LinkMenuItem passes them.
const plainExpectations = { defaultTarget: null, explicitNoopenerRel: 'noopener', newTabRel: null, newTabName: 'Account in a new tab' };
const expected = {
  hyperlink: { defaultTarget: '_self', explicitNoopenerRel: 'noopener noreferrer', newTabRel: 'noopener noreferrer', newTabName: 'Account in a new tab' },
  navLink: plainExpectations,
  navDropdownItem: plainExpectations,
  dropdownItem: plainExpectations,
};

describe('LinkMenuItem', () => {
  describe.each(variants)('as %s', (variant) => {
    it('navigates to a route an app provides without leaving the client', () => {
      renderItem({ role: accountRole, variant });

      const link = screen.getByRole('link', { name: 'Account' });
      expect(link).toHaveAttribute('href', '/account');

      fireEvent.click(link);
      expect(screen.getByTestId('location')).toHaveTextContent('/account');
    });

    it('links to an external route with a plain anchor', () => {
      renderItem({ role: profileRole, variant });

      const link = screen.getByRole('link', { name: 'Account' });
      expect(link).toHaveAttribute('href', externalUrl);

      clickWithoutNavigating(link);
      expect(screen.getByTestId('location')).toHaveTextContent('/home');
    });

    it('puts the id on the link', () => {
      renderItem({ role: accountRole, variant, id: 'account-link' });

      expect(screen.getByRole('link', { name: 'Account' })).toHaveAttribute('id', 'account-link');
    });

    it('renders neither target nor rel by default', () => {
      renderItem({ role: profileRole, variant });
      const link = screen.getByRole('link', { name: 'Account' });
      expect(link.getAttribute('target')).toBe(expected[variant].defaultTarget);
      expect(link).not.toHaveAttribute('rel');
    });

    it('adds no rel of its own when opening a new tab', () => {
      renderItem({ role: profileRole, variant, target: '_blank' });
      const link = screen.getByRole('link', { name: expected[variant].newTabName });
      expect(link).toHaveAttribute('target', '_blank');
      expect(link.getAttribute('rel')).toBe(expected[variant].newTabRel);
    });

    it('uses an explicit rel unchanged', () => {
      renderItem({ role: profileRole, variant, target: '_blank', rel: 'noopener' });
      const link = screen.getByRole('link', { name: expected[variant].newTabName });
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', expected[variant].explicitNoopenerRel);
    });

    it('passes any other target through without a rel', () => {
      renderItem({ role: profileRole, variant, target: 'studio-help' });
      const link = screen.getByRole('link', { name: 'Account' });
      expect(link).toHaveAttribute('target', 'studio-help');
      expect(link).not.toHaveAttribute('rel');
    });

    it('keeps target and rel on a route an app provides', () => {
      renderItem({ role: accountRole, variant, target: '_blank' });
      const link = screen.getByRole('link', { name: expected[variant].newTabName });
      expect(link).toHaveAttribute('href', '/account');
      expect(link).toHaveAttribute('target', '_blank');
      expect(link.getAttribute('rel')).toBe(expected[variant].newTabRel);
    });
  });

  it('treats a URL given directly the same way', () => {
    renderItem({ url: '/help', variant: 'navLink' });

    fireEvent.click(screen.getByRole('link', { name: 'Account' }));
    expect(screen.getByTestId('location')).toHaveTextContent('/help');
  });

  it('marks the nav link active on its own route', () => {
    renderItem({ role: accountRole, variant: 'navLink' }, '/account/');

    const link = screen.getByRole('link', { name: 'Account' });
    expect(link).toHaveClass('active');
    expect(link).toHaveAttribute('aria-current', 'page');
  });

  it('leaves the nav link unmarked on another route', () => {
    renderItem({ role: accountRole, variant: 'navLink' }, '/account/password');

    const link = screen.getByRole('link', { name: 'Account' });
    expect(link).not.toHaveClass('active');
    expect(link).not.toHaveAttribute('aria-current');
  });

  describe('with sectionRoles', () => {
    afterEach(() => {
      act(() => setActiveRouteRoles([]));
    });

    it('marks the nav link active while one of the roles is, wherever the link goes', () => {
      renderItem({ role: accountRole, variant: 'navLink', sectionRoles: [accountRole, passwordRole] }, '/account/password');

      const link = screen.getByRole('link', { name: 'Account' });
      expect(link).not.toHaveClass('active');

      act(() => setActiveRouteRoles([passwordRole]));
      expect(link).toHaveClass('active');
      expect(link).toHaveAttribute('aria-current', 'page');

      act(() => setActiveRouteRoles([profileRole]));
      expect(link).not.toHaveClass('active');
      expect(link).not.toHaveAttribute('aria-current');
    });

    it('marks it active from the start when a role already is', () => {
      act(() => setActiveRouteRoles([passwordRole]));
      renderItem({ role: accountRole, variant: 'navLink', sectionRoles: [passwordRole] }, '/account/password');

      expect(screen.getByRole('link', { name: 'Account' })).toHaveClass('active');
    });

    it('still marks it active on its own URL when none of the roles is', () => {
      renderItem({ role: accountRole, variant: 'navLink', sectionRoles: [passwordRole] }, '/account/');

      expect(screen.getByRole('link', { name: 'Account' })).toHaveClass('active');
    });

    it('goes by the URL alone when the list is empty', () => {
      act(() => setActiveRouteRoles([passwordRole]));
      renderItem({ role: accountRole, variant: 'navLink', sectionRoles: [] }, '/account/password');

      expect(screen.getByRole('link', { name: 'Account' })).not.toHaveClass('active');
    });
  });

  it('renders nothing when no app or external route provides the role', () => {
    renderItem({ role: 'org.openedx.frontend.role.linkMenuItemTest.missing', variant: 'dropdownItem' });

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
