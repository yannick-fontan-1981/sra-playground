import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { appendFileSync } from 'node:fs';
import { instrument } from '../rs10c/laboratoire.mjs';

// Remove one presupposition only during P27. The experiment, physical
// response and subsequent memory (P07) remain untouched.
export function observe(emit) {
  globalThis.logPrice = emit;
  registerHooks({
    load(url, ctx, next) {
      const m = next(url, ctx);
      const modify = (anchor, text) => {
        assert.equal(String(m.source).split(anchor).length, 2, anchor);
        return { ...m, source: String(m.source).replace(anchor, text) };
      };
      if (url.endsWith('/sic/expected-coherences.ts')) {
        const anchor = 'if (!rule.needs.every';
        return modify(anchor, 'if(globalThis.inRecovery&&globalThis.noPrice===rule.id)continue;' + anchor);
      }
      if (url.endsWith('/sic/inner-voice-recovery-value.ts')) {
        return modify(
          'export function examineRecovery(',
          `export function examineRecovery(...args){
       globalThis.inRecovery=true;
       try{const analysis=examine(...args);globalThis.logPrice({trial:args[0],available:args[1],analysis});return analysis;}
       finally{delete globalThis.inRecovery;}
     }
     function examine(`,
        );
      }
      return m;
    },
  });
}
if (process.env.RS_PRICE) {
  const mode = process.env.RS_PRICE;
  assert.ok(['ordinary', 'probe', 'C17', 'C24'].includes(mode));
  const save = (stage, x) =>
    appendFileSync(process.argv[2] + '.checks', JSON.stringify({ stage, ...x }) + '\n');
  globalThis.noPrice = mode;
  observe((t) => save('choose', t));
  instrument({ probe: mode !== 'ordinary', capture: (t) => save('recover', t) });
  await import('../rs05g/run.mjs');
}
