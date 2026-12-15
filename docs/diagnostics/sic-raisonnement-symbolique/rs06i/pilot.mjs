import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
const mode = process.argv[3];
assert.ok(['local', 'blind'].includes(mode));
registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (mode === 'blind' && url.endsWith('/rs06g/transfer.mjs')) {
      // The mirror branch contains no rejected prediction. The local trace suffices there.
      const src = String(r.source),
        token = '[true, 0, 3],';
      assert.equal(src.split(token).length, 2);
      r.source = src.replace(token, '');
    }
    if (url.endsWith('/sic/slot-permutation.ts')) {
      let src = String(r.source);
      function edit(token, replacement) {
        assert.equal(src.split(token).length, 2, token);
        src = src.replace(token, replacement);
      }
      edit('.sort((a, b) => compare(a.key, b.key));', ';');
      edit(
        'if (models.some(m => !m.permutations.length)) return null;',
        mode === 'blind'
          ? ''
          : `
 if(models.some(m=>!m.permutations.length)&&(!models.some(m=>m.permutations.length===1)||models.some(m=>!m.permutations.length&&!m.unexplained)))return null;
 `,
      );
      edit(
        'if (!permutations.length || (prediction && key(actual) !== key(prediction))) success = null;',
        `
 const unexplained = !prior && !prediction && actual.length===values.length && key(values)!==key(actual)
    && Object.values(local.models).some(m=>m.permutations.length===1);
 ` +
          (mode === 'local'
            ? 'if ((!permutations.length && !unexplained) || (prediction && key(actual) !== key(prediction))) success = null;'
            : ''),
      );
      edit(
        'const model = { key: control, permutations, evidence:',
        'const model = { unexplained, key: control, permutations, evidence:',
      );
      r.source = src;
    }
    return r;
  },
});
await import('../rs06h/observe.mjs');
