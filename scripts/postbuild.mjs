import { fileURLToPath } from 'node:url';
import { writeSiteFiles } from './site-files.ts';

await writeSiteFiles(fileURLToPath(new URL('../build/client', import.meta.url)));
