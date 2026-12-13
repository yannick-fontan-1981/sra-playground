import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
const mode = process.env.TEST_ROLE;
assert.ok(['complet', 'premier', 'imitation', 'sans-bca', 'sans-voix', 'sans-transfert'].includes(mode));
let loaded = false;
registerHooks({
  load(url, context, next) {
    if (
      url.endsWith('/scripts/sic-study-source-interface.mjs') &&
      process.env.SIC_STUDY_SOURCE_INTERFACE === 'panneau'
    ) {
      const source =
        "export { mirrorPanel as sourceInterface } from '" + new URL('variation.mjs', import.meta.url).href + "';";
      return { source, format: 'module', shortCircuit: true };
    }
    if (!url.endsWith('/src/sic/control-memory.ts')) return next(url, context);
    loaded = true;
    let source = readFileSync(new URL(url), 'utf8');
    const change = (old, value) => {
      assert.equal(source.split(old).length, 2, old);
      source = source.replace(old, value);
    };
    if (mode === 'sans-transfert') change('if(!memory?.length)return;', 'return;');
    if (mode === 'sans-bca') change('const selected=tests[0];', 'const selected=undefined;');
    if (mode === 'sans-voix')
      change("const confirmed=checked.propose.keep.includes('remote');", 'const confirmed=false;');
    if (mode === 'imitation' || mode === 'premier') {
      const pick = mode === 'premier' ? 'options[0]' : 'options.find(o=>o.ink===witness.ink)';
      change(
        'const selected=tests[0];',
        `const pick=${pick};const selected=pick&&{action:pick.action,rule:'direct',predictions:[]};`,
      );
    }
    return { source, format: 'module-typescript', shortCircuit: true };
  },
});
process.on('exit', () => assert.ok(loaded));
