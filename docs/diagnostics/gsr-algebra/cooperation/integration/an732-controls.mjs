import assert from 'node:assert/strict';
import { start } from './an469-native.mjs';
import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { hash } from './an313-receipts.mjs';
import { investigate } from './an704-native.mjs';
import { learner, teacherFor } from '../../../../../src/gsa/revise-search.mjs';
import { controller } from '../../../../../src/gsa/goal-search.mjs';
const alt = process.argv.includes('--replicate');
const groups = [0, 1, 2].flatMap((i) => unpack('AN731' + (alt ? '-alt-' : '-') + i));
const library = read('AN729.json').library,
  output = [];
for (const { code, fold, arms, root } of groups) {
  if (new Set(Object.values(arms).map((r) => r.pass)).size === 1) continue;
  const s = await start(code, 1, alt ? 'AN623/v1/' : undefined);
  assert.equal(s.root, root);
  const results = {};
  for (const [mode, original] of Object.entries(arms)) {
    async function run({ reverse = false, scale, without } = {}) {
      const log = [];
      const data = structuredClone(library);
      if (without) {
        const r = teacherFor(data, fold);
        // Hold coefficients and all other rank positions fixed.
        r[without.kind][without.index].sign = 0;
      }
      const policy = mode === 'base' ? controller : learner(data, mode, log, scale);
      const factory = (...args) => {
        const source = policy(...args);
        return {
          ...source,
          open(...input) {
            const node = source.open(...input);
            if (reverse) node.offers.reverse();
            return node;
          },
        };
      };
      const r = await investigate(
        s,
        [],
        fold,
        'transfer',
        24,
        [],
        mode === 'base' && !reverse ? {} : { factory },
      );
      if (!reverse && !scale && !without) assert.equal(hash({ ...r, log }), hash(original));
      return { pass: r.pass, calls: r.calls, route: r.pass ? hash(r.path) : null };
    }
    const a = (results[mode] = { full: await run(), reverse: await run({ reverse: true }) });
    if (mode === 'base') continue;
    if (mode !== 'frozen') {
      a.inverted = await run({ scale: () => -1 });
      const partition = new Map(
        original.log.filter((t) => t.candidate).map((t) => [JSON.stringify(t.candidate), t.candidate]),
      );
      a.without = [];
      for (const [key, rule] of partition)
        a.without.push({ rule, ...(await run({ scale: (t) => Number(JSON.stringify(t) !== key) })) });
    }
    if (mode !== 'localRevision') {
      a.foreign = [];
      for (const kind of new Set(original.log.map((t) => t.kind))) {
        for (const [index, t] of (teacherFor(library, fold)[kind] ?? []).entries()) {
          a.foreign.push({ kind, index, ...(await run({ without: { kind, index } })) });
        }
      }
    }
  }
  output.push({ code, results });
  console.log(
    code,
    Object.values(results)
      .map((t) => [t.full.pass, t.reverse.pass].map(Number).join(''))
      .join(' '),
  );
}
publish(alt ? 'AN732-controls-alt.json' : 'AN732-controls.json', output);
