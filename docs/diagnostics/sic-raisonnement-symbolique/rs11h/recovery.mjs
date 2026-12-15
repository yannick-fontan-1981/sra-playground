// Loaded before engine imports in detour.mjs, in this process only.
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
const edits = [
  ['inner-voice-return.ts', 'const declared = new Set(lesson.refs);', "if(globalThis.skip==='P07')return;"],
  [
    'inner-voice-recovery-value.ts',
    'const undo = undoCost !==',
    "const undo = globalThis.skip!=='P27' && undoCost !==",
  ],
  ['expected-coherences.ts', '      yield {', 'if(globalThis.skip===rule.id)continue;'],
];
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx),
      entry = edits.find(([file]) => url.endsWith('/sic/' + file));
    if (!entry) return mod;
    const [file, tag, guard] = entry,
      src = String(mod.source).replaceAll('\r', '');
    assert.equal(src.split(tag).length, 2, file);
    return {
      ...mod,
      source: src.replace(tag, guard + (file === 'inner-voice-recovery-value.ts' ? '' : tag)),
    };
  },
});
await import('./detour.mjs');
