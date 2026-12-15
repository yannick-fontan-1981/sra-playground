import './observer.mjs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
const id = process.env.RS_WITHOUT;
assert.ok(id === 'C01' || id === 'C03');
// Remove a single expectation in the new reader only. Other readers,
// agents and fallback policies are left unchanged.
registerHooks({
  load(url, c, n) {
    const m = n(url, c);
    if (!url.endsWith('/sic/inner-voice-ownership.ts')) return m;
    const source = String(m.source),
      target = 'expectationFor(';
    assert.equal(source.split(target).length, 3);
    return {
      ...m,
      source:
        source.replaceAll(target, 'retained(') +
        "\nfunction retained(...args){return args[0]==='" +
        id +
        "'?undefined:expectationFor(...args)}\n",
    };
  },
});
