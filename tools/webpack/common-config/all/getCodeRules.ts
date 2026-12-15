import { transform } from '@formatjs/ts-transformer';
import ReactRefreshTypeScript from 'react-refresh-typescript';

import { RuleSetRule } from 'webpack';

const NODE_MODULES = /[\\/]node_modules[\\/]/;

/** The project's own code, including packages mounted as workspaces. */
export const isProjectCode = (resource: string) => !NODE_MODULES.test(resource);

export const FRONTEND_BASE = /[\\/]node_modules[\\/]@openedx[\\/]frontend-base[\\/]/;

export default function getCodeRules(mode: 'dev' | 'production', resolvedSiteConfigPath: string) {
  const rules: RuleSetRule[] = [
    {
      test: /\.(js|jsx|ts|tsx)$/,
      include: [
        isProjectCode,
        FRONTEND_BASE,
        resolvedSiteConfigPath,
      ],
      use: {
        loader: require.resolve('ts-loader'),
        options: {
          transpileOnly: true,
          compilerOptions: {
            noEmit: false,
          },
          getCustomTransformers() {
            const before = [
              transform({
                overrideIdFn: '[sha512:contenthash:base64:6]',
              }),
            ];
            if (mode === 'dev') {
              before.push(ReactRefreshTypeScript());
            }
            return {
              before,
            };
          },
        },
      },
    },
  ];

  if (mode === 'production') {
    rules.push({
      test: /\.(js|jsx|ts|tsx)$/,
      use: [
        require.resolve('source-map-loader'),
      ],
      enforce: 'pre',
    });
  }

  return rules;
}
