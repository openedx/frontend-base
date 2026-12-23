import {
  SET_THEME_VARIANT,
  SET_IS_THEME_LOADED,
} from './constants';

export interface ThemeState {
  themeVariant?: string;
  isThemeLoaded: boolean;
}

export type ThemeAction =
  | { type: typeof SET_THEME_VARIANT; payload: string }
  | { type: typeof SET_IS_THEME_LOADED; payload: boolean };

export function themeReducer(state: ThemeState, action: ThemeAction): ThemeState {
  switch (action.type) {
    case SET_THEME_VARIANT: {
      const requestedThemeVariant = action.payload;
      if (requestedThemeVariant === state.themeVariant) {
        return state;
      }
      return {
        ...state,
        themeVariant: requestedThemeVariant,
      };
    }
    case SET_IS_THEME_LOADED: {
      const requestedIsThemeLoaded = action.payload;
      return {
        ...state,
        isThemeLoaded: requestedIsThemeLoaded,
      };
    }
    default:
      return state;
  }
}

const setThemeVariant = (payload: string): ThemeAction => ({
  type: SET_THEME_VARIANT,
  payload,
});

const setThemeLoaded = (payload: boolean): ThemeAction => ({
  type: SET_IS_THEME_LOADED,
  payload,
});

export const themeActions = {
  setThemeVariant,
  setThemeLoaded,
};
