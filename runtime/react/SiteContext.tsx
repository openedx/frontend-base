import { createContext } from 'react';
import { SiteConfig, User } from '../../types';
import { getSiteConfig } from '../config';
import type { ThemeState } from './reducers';

export interface ThemeContext {
  state: ThemeState;
  setThemeVariant: (themeVariant: string, persist?: boolean) => void;
}

export interface SiteContext {
  authenticatedUser: User | null;
  siteConfig: SiteConfig;
  locale: string;
  theme: ThemeContext;
}

/**
 * `SiteContext` provides data from `App` in a way that React components can readily consume, even
 * if it's mutable data. `SiteContext` contains the following data structure:
 *
 * ```
 * {
 *   authenticatedUser
 *   siteConfig
 *   locale
 * }
 * ```
 * If `authenticatedUser`, `siteConfig`, or `locale` data changes, `SiteContext` will be updated
 * accordingly and pass those changes onto React components using the context.
 *
 * `SiteContext` is used in a React application like any other `[React Context](https://reactjs.org/docs/context.html)
 * @memberof module:React
 */
const SiteContext = createContext<SiteContext>({
  authenticatedUser: null,
  siteConfig: getSiteConfig(),
  locale: 'en',
  theme: {
    state: {
      themeVariant: '',
      isThemeLoaded: false,
    },
    setThemeVariant: () => {},
  },
});

export default SiteContext;
