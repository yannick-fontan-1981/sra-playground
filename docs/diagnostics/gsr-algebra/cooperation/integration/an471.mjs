import { audit } from '../../../../../src/gsa/branch-contrast.mjs';
import { unpack } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
const rows = unpack('AN469').map((s) => ({ code: s.code, level: s.level, ...audit(s) }));
const stats = Object.fromEntries(
  Object.keys(rows[0])
    .slice(2)
    .map((k) => [k, rows.reduce((sum, r) => sum + r[k], 0)]),
);
publish('AN471.json', { stats, rows });
console.log(stats);
