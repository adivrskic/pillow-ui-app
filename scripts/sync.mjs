// Builds the library next door, packs it into vendor/ and installs the result.
import { execSync } from 'node:child_process';
import { readdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('..', import.meta.url));
const library = resolve(here, process.env.PILLOW ?? '../pillow-ui');
const run = (command, cwd) => execSync(command, { cwd, stdio: 'inherit' });

for (const file of readdirSync(resolve(here, 'vendor')).filter((f) => f.endsWith('.tgz'))) rmSync(resolve(here, 'vendor', file));
run(`npm pack --silent --pack-destination "${resolve(here, 'vendor')}"`, library);
const packed = readdirSync(resolve(here, 'vendor')).find((f) => f.endsWith('.tgz'));
run(`npm install --no-audit --no-fund ./vendor/${packed}`, here);
