import { registerHooks } from 'node:module';
const h = registerHooks({
  load(url, c, n) {
    const m = n(url, c);
    if (url.endsWith('/sic/expected-coherences.ts')) {
      const source = String(m.source),
        point = 'if (!rule.needs.every';
      if (source.split(point).length !== 2) throw Error('unexpected opening');
      return { ...m, source: source.replace(point, 'if(globalThis.omit===rule.id)continue;' + point) };
    }
    if (!url.endsWith('/sic/reactive-target.ts')) return m;
    return {
      ...m,
      source:
        String(m.source) +
        '\n export {inputs,layoutFor,positions,leadingReactions,permutations,choose,compareTrackedStarts,legsOf,pairKey,edgeKey,geometricComponents,prediction,shift};',
    };
  },
});
export const motion = await import('../../../../src/sic/reactive-target.ts');
h.deregister();
