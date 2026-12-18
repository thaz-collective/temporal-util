import { defineConfig } from 'vite-plus';

import { oxfmtConfig } from '@thaz/oxfmt-config';
import {
  base,
  jsPluginVitePlusPluginEntry,
  jsPluginVitePlusDummyRuleMap,
  libraryCodeOverride,
} from '@thaz/oxlint-config';

// https://viteplus.dev/config/
export default defineConfig({
  // https://viteplus.dev/guide/commit-hooks
  // https://viteplus.dev/config/staged
  staged: {
    '*': 'vpr check:fix --no-error-on-unmatched-pattern',
  },

  // https://viteplus.dev/config/run
  // https://viteplus.dev/guide/run
  run: {
    cache: true,
  },

  resolve: {
    tsconfigPaths: true,
  },

  // https://viteplus.dev/config/pack
  // https://viteplus.dev/guide/pack
  pack: {
    dts: {
      tsc: {
        build: true,
      },
    },
    outputOptions: {
      preserveModules: true,
    },
    entry: {
      index: './src/index.ts',
      valibot: './src/valibot/index.ts',
    },
    exports: {
      customExports: {
        '.': {
          types: './dist/index.d.mts',
          import: './dist/index.mjs',
        },
        './valibot': {
          types: './dist/valibot.d.mts',
          import: './dist/valibot.mjs',
        },
      },
    },
  },

  // https://viteplus.dev/config/test
  // https://viteplus.dev/guide/test
  test: {
    setupFiles: ['test/setup.ts'],
    coverage: {
      enabled: true,
      include: ['src/**/*.ts'],
      provider: 'istanbul',
      thresholds: {
        branches: 80,
        functions: 80,
        lines: 80,
        statements: 80,
      },
    },
    projects: [
      {
        extends: true,
        test: {
          name: 'node',
          include: ['test/**/*.node.test.ts'],
        },
      },
      {
        extends: true,
        test: {
          name: 'types',
          include: ['test/**/*.test-d.ts'],
          typecheck: {
            enabled: true,
          },
        },
      },
    ],
  },

  // https://viteplus.dev/guide/check
  // https://viteplus.dev/config/fmt
  // https://viteplus.dev/guide/fmt
  fmt: oxfmtConfig,

  // https://viteplus.dev/guide/check
  // https://viteplus.dev/config/lint
  // https://viteplus.dev/guide/lint
  lint: {
    ...base,
    jsPlugins: [jsPluginVitePlusPluginEntry],
    rules: {
      ...base.rules,
      ...jsPluginVitePlusDummyRuleMap,
    },
    overrides: [...(base.overrides ?? []), libraryCodeOverride],
  },
});
