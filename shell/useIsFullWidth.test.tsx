import '@testing-library/jest-dom';
import { act, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { setActiveRouteRoles } from '../runtime';
import { getSiteConfig, setSiteConfig } from '../runtime/config';
import { IntlProvider } from '../runtime/i18n';
import { initializeMockApp } from '../runtime/testing';
import { App } from '../types';
import { providesFullWidthRolesId } from './constants';
import { Footer, footerApp } from './footer';
import DesktopLayout from './header/desktop/DesktopLayout';

const fullWidthRole = 'org.openedx.frontend.role.fullWidthTest.wide';
const otherRole = 'org.openedx.frontend.role.fullWidthTest.other';

const wideApp: App = {
  appId: 'test-wide',
  provides: { [providesFullWidthRolesId]: [fullWidthRole] },
};

function renderChrome() {
  return render(
    <IntlProvider locale="en">
      <MemoryRouter>
        <header><DesktopLayout /></header>
        <Footer />
      </MemoryRouter>
    </IntlProvider>
  );
}

describe('full-width roles', () => {
  let baseSiteConfig: ReturnType<typeof getSiteConfig>;

  beforeAll(() => {
    initializeMockApp();
    baseSiteConfig = getSiteConfig();
  });

  beforeEach(() => {
    setSiteConfig({ ...baseSiteConfig, apps: [footerApp, wideApp] });
  });

  afterEach(() => {
    act(() => setActiveRouteRoles([]));
    setSiteConfig({ ...baseSiteConfig, apps: [] });
  });

  it('keeps the header and the footer to the usual maximum width by default', () => {
    const { container } = renderChrome();

    expect(container.querySelector('header .container-mw-xl')).toBeInTheDocument();
    expect(container.querySelector('footer .container-mw-xl')).toBeInTheDocument();
  });

  it('keeps them there while a role nobody listed is active', () => {
    const { container } = renderChrome();

    act(() => setActiveRouteRoles([otherRole]));

    expect(container.querySelector('header .container-mw-xl')).toBeInTheDocument();
    expect(container.querySelector('footer .container-mw-xl')).toBeInTheDocument();
  });

  it('gives both the whole window while a full-width role is active', () => {
    const { container } = renderChrome();

    act(() => setActiveRouteRoles([fullWidthRole]));

    expect(container.querySelector('header .container-fluid')).toBeInTheDocument();
    expect(container.querySelector('footer .container-fluid')).toBeInTheDocument();
    expect(container.querySelector('.container-mw-xl')).not.toBeInTheDocument();

    act(() => setActiveRouteRoles([]));

    expect(container.querySelector('header .container-mw-xl')).toBeInTheDocument();
    expect(container.querySelector('footer .container-mw-xl')).toBeInTheDocument();
  });
});
