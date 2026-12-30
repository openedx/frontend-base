export const appId = 'org.openedx.frontend.app.header';
// Below the lg breakpoint the desktop header (logo, primary links, search,
// help, user menu, language menu) is wider than the window for apps with
// several primary links, so the mobile layout takes over there instead of
// at md. 991px is Bootstrap's lg breakpoint (992px) minus one.
export const headerMobileMaxWidth = 991;
// Above the old md breakpoint (768px) apps register navigation only as
// desktop primary links, so between here and headerMobileMaxWidth the
// mobile menu surfaces those links itself.
export const headerPrimaryLinksMenuMinWidth = 769;
export const providesCourseBarRolesId = 'org.openedx.frontend.provides.courseBarRoles.v1';
export const providesCourseBarMasqueradeRolesId = 'org.openedx.frontend.provides.courseBarMasqueradeRoles.v1';
