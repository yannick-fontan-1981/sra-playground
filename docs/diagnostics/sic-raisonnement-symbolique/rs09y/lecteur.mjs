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
    return m;
  },
});
export const { intermediateAccess, comparePreservation } = await import(
  '../../../../src/sic/inner-voice-intermediate.ts'
);
h.deregister();
export function without(fn, args, id) {
  try {
    globalThis.omit = id;
    return fn(...args);
  } finally {
    delete globalThis.omit;
  }
}
