import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import { getAppConfig, getUrlByRouteRole, useSiteConfig } from '../../../runtime';
import { IntlProvider } from '../../../runtime/i18n';
import RegisterButton from './RegisterButton';

jest.mock('../../../runtime', () => ({
  ...jest.requireActual('../../../runtime'),
  getAppConfig: jest.fn(),
  getUrlByRouteRole: jest.fn(),
  useSiteConfig: jest.fn(),
}));

const mockGetUrlByRouteRole = getUrlByRouteRole as jest.MockedFunction<typeof getUrlByRouteRole>;
const mockGetAppConfig = getAppConfig as jest.MockedFunction<typeof getAppConfig>;
const mockUseSiteConfig = useSiteConfig as jest.MockedFunction<typeof useSiteConfig>;

function renderRegisterButton() {
  return render(
    <IntlProvider locale="en">
      <MemoryRouter>
        <RegisterButton />
      </MemoryRouter>
    </IntlProvider>
  );
}

describe('RegisterButton', () => {
  beforeEach(() => {
    mockUseSiteConfig.mockReturnValue({ lmsBaseUrl: 'http://localhost:18000' } as any);
    mockGetAppConfig.mockReturnValue({});
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('links to the route provided by an authentication app', () => {
    mockGetUrlByRouteRole.mockReturnValue('/authn/register');

    renderRegisterButton();

    expect(mockGetUrlByRouteRole).toHaveBeenCalledWith('org.openedx.frontend.role.register');
    expect(screen.getByRole('link', { name: 'Sign Up' })).toHaveAttribute('href', '/authn/register');
  });

  it('falls back to the LMS registration page when no app provides the register role', () => {
    mockGetUrlByRouteRole.mockReturnValue(null);

    renderRegisterButton();

    expect(screen.getByRole('link', { name: 'Sign Up' })).toHaveAttribute('href', 'http://localhost:18000/register');
  });

  it('reads SHOW_REGISTRATION_LINKS from the header app config', () => {
    mockGetUrlByRouteRole.mockReturnValue(null);

    renderRegisterButton();

    expect(mockGetAppConfig).toHaveBeenCalledWith('org.openedx.frontend.app.header');
  });

  it('renders nothing when SHOW_REGISTRATION_LINKS is false', () => {
    mockGetUrlByRouteRole.mockReturnValue('/authn/register');
    mockGetAppConfig.mockReturnValue({ SHOW_REGISTRATION_LINKS: false });

    renderRegisterButton();

    expect(screen.queryByRole('link', { name: 'Sign Up' })).not.toBeInTheDocument();
  });

  it.each([true, 'false', undefined])('still renders when SHOW_REGISTRATION_LINKS is %p', (value) => {
    mockGetUrlByRouteRole.mockReturnValue('/authn/register');
    mockGetAppConfig.mockReturnValue({ SHOW_REGISTRATION_LINKS: value });

    renderRegisterButton();

    expect(screen.getByRole('link', { name: 'Sign Up' })).toBeInTheDocument();
  });
});
