import manifest from './AN313.json' with { type: 'json' };
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';

export const hash = (x) => createHash('sha256').update(JSON.stringify(x)).digest('hex');
export function load(name) {
  const bytes = readFileSync(new URL(name, import.meta.url));
  if (createHash('sha256').update(bytes).digest('hex') !== manifest.sources[name])
    throw Error('Source changed ' + name);
  return JSON.parse(name.endsWith('.gz') ? gunzipSync(bytes) : bytes);
}
