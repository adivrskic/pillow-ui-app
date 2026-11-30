import type { Config } from '@react-router/dev/config';
import { paths } from './scripts/paths.ts';

export default {
  appDirectory: 'app',
  // Every page is written out as HTML at build time. There is no server to run.
  ssr: false,
  prerender: paths,
  future: {
    v8_middleware: true,
    v8_splitRouteModules: true,
    v8_viteEnvironmentApi: true,
  },
} satisfies Config;
