export const homeRole = 'org.openedx.frontend.role.home';
export const providesChromelessRolesId = 'org.openedx.frontend.provides.chromelessRoles.v1';
export const loginRole = 'org.openedx.frontend.role.login';
export const registerRole = 'org.openedx.frontend.role.register';

/**
 * The `provides` key under which apps list the roles of their full-width pages, e.g.:
 *
 *   provides: { [providesFullWidthRolesId]: ['org.openedx.frontend.role.example'] }
 *
 * While any of those roles is active, the header, the bars under it and the footer lay their
 * content out across the whole window, instead of within the usual maximum width.
 */
export const providesFullWidthRolesId = 'org.openedx.frontend.provides.fullWidthRoles.v1';
