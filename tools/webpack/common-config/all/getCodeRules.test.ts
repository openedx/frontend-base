import {
  FRONTEND_BASE,
  isProjectCode,
} from './getCodeRules';

describe('code rule classification', () => {
  describe('isProjectCode', () => {
    it('matches site source', () => {
      expect(isProjectCode('/openedx/site/src/index.tsx')).toBe(true);
    });

    it('matches project code outside a src directory', () => {
      expect(isProjectCode('/openedx/site/dev/devApp.tsx')).toBe(true);
    });

    it('matches a package mounted as a workspace', () => {
      expect(isProjectCode('/openedx/site/packages/some-app/dist/index.js')).toBe(true);
    });

    it('does not match a dependency', () => {
      expect(isProjectCode('/openedx/site/node_modules/some-pkg/index.js')).toBe(false);
    });

    it('does not match a dependency with a src directory', () => {
      expect(isProjectCode('/openedx/site/node_modules/some-pkg/src/index.js')).toBe(false);
    });

    it('does not match a dependency when the checkout path contains "src"', () => {
      expect(isProjectCode('/home/user/src/site/node_modules/some-pkg/index.js')).toBe(false);
    });
  });

  describe('FRONTEND_BASE', () => {
    it('matches frontend-base as a dependency', () => {
      expect(FRONTEND_BASE.test('/site/node_modules/@openedx/frontend-base/dist/index.js')).toBe(true);
    });

    it('does not match other packages', () => {
      expect(FRONTEND_BASE.test('/site/node_modules/@openedx/frontend-base-extras/index.js')).toBe(false);
    });
  });
});
