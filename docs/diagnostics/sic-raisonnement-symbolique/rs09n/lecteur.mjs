import { registerHooks } from 'node:module';
const hook = registerHooks({
  load(url, c, n) {
    const m = n(url, c);
    if (url.endsWith('/sic/expected-coherences.ts')) {
      const source = String(m.source),
        point = 'if (!rule.needs.every';
      if (source.split(point).length !== 2) throw Error('unexpected opening');
      return { ...m, source: source.replace(point, 'if(globalThis.omit===rule.id)continue;' + point) };
    }
    return url.endsWith('/sic/observed-rail-transfers.ts')
      ? {
          ...m,
          source:
            String(m.source) +
            '\n export {moves,track,project,compareRailEffects,planTransfers,key,at,nextOnRoute,chooseRailResponse,responseFacts,retainedRailChoiceFacts,railTransferEvidence};',
        }
      : m;
  },
});
export const rail = await import('../../../../src/sic/observed-rail-transfers.ts');
hook.deregister();
