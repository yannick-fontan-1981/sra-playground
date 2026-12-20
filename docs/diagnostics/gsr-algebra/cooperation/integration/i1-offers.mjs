// Supplement for multiple positive replies by one family on one observation.
// Track original actions across shallow copies, without adding a field to a proposal.
import { registerHooks } from 'node:module';
import { appendFileSync } from 'node:fs';
import assert from 'node:assert/strict';

if (process.env.SIC_REPLAY_CHILD === '1' && process.send) {
  const answer = globalThis.i1Answer;
  const map = new WeakMap();
  globalThis.i1Answer = (key, p) => {
    if (p?.actions && typeof p.actions === 'object') {
      const ids = map.get(p.actions) ?? [];
      ids.push(key[0]);
      map.set(p.actions, ids);
    }
    return answer(key, p);
  };
  globalThis.i1Pick = (ref, offer) => {
    const ids = map.get(offer.proposal.actions) ?? [];
    appendFileSync(process.argv[4] + '.picks', JSON.stringify([ref, offer.family.id, ids]) + '\n');
  };
  registerHooks({
    load(url, ctx, next) {
      const result = next(url, ctx);
      if (url.endsWith('/v6-native-runtime.ts')) {
        const line = 'const offered = this.planning.offers.get(result.selected);';
        const s = String(result.source);
        assert.equal(s.split(line).length, 2);
        result.source = s.replace(
          line,
          line + 'if(offered)globalThis.i1Pick(this.observation.observation_ref,offered);',
        );
      }
      return result;
    },
  });
}
