import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const rawApiUrl = (process.env.API_URL || '').trim().replace(/\/+$/, '');
const target = resolve('public/env.js');
mkdirSync(dirname(target), { recursive: true });
writeFileSync(
  target,
  `window.__LEDGE_ENV__ = ${JSON.stringify({ apiUrl: rawApiUrl })};\n`,
  'utf8'
);
