import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { appendFileSync } from 'node:fs';
const seen = new Set();
globalThis.observeOwnership = (name, args, result) => {
  const row = JSON.stringify({ name, args, result: result ?? null });
  if (seen.has(row)) return;
  seen.add(row);
  const path = process.env.RS_PROGRESS || process.env.RS_WINDOW + '.' + process.argv[2];
  appendFileSync(path + '.ownership', row + '\n');
};
registerHooks({
  load(url, c, n) {
    const m = n(url, c);
    if (!url.endsWith('/sic/inner-voice-ownership.ts')) return m;
    let source = String(m.source);
    for (const name of ['attributeMark', 'reflectedOutline']) {
      const tag = 'export function ' + name + '(';
      assert.equal(source.split(tag).length, 2);
      source =
        source.replace(tag, 'function real_' + name + '(') +
        '\nexport function ' +
        name +
        '(...args){const r=real_' +
        name +
        '(...args);globalThis.observeOwnership("' +
        name +
        '",args,r);return r;}\n';
    }
    return { ...m, source };
  },
});
