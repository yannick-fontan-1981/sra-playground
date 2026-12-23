import { digest, step, comparable, progress } from './an469-native.mjs';
import { measure } from '../../../../../src/gsa/functional-effects.mjs';
export function traceBank(s) {
  const cache = new Map();
  let calls = 0;
  async function run(path) {
    const key = path.join('/');
    if (cache.has(key)) return cache.get(key);
    let b = s.b,
      d,
      previous = null;
    const trace = [];
    for (const i of path) {
      const c = s.commands[i];
      if (!b.availableActionIds.includes(c.id)) break;
      const before = b.frame,
        state = digest(b);
      if (!d) {
        const x = await s.run(c);
        d = x.d;
        b = x.end;
      } else b = await step(d, c);
      calls++;
      const valid = comparable(s.b, b);
      trace.push({
        i,
        state,
        after: digest(b),
        pass: progress(s.b, b),
        effect: valid ? measure(previous, before, b.frame) : null,
      });
      previous = before;
      if (!valid) break;
    }
    cache.set(key, trace);
    return trace;
  }

  return {
    run,
    get calls() {
      return calls;
    },
  };
}
