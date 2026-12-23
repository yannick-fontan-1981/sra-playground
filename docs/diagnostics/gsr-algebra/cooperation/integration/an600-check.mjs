import { start, digest, progress, step, comparable } from './an469-native.mjs';
import { publish } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import { scene } from '../../../../../src/gsa/effect-laws.mjs';
import { context, facts, votes } from '../../../../../src/gsa/goal-views.mjs';
import { temporalFacts } from '../../../../../src/gsa/ordered-trigger.mjs';
import { applies } from '../../../../../src/gsa/local-trigger.mjs';
const cat = (n) => [0, 1, 2].flatMap((j) => unpack(n + '-' + j));
const ref = cat('AN576-protected'),
  local = cat('AN592'),
  contrast = cat('AN599'),
  data = [];
for (const g of cat('AN600-time'))
  for (const { i, need, tests } of g.results) {
    const { code } = g;
    const s = await start(code, 1),
      origin = scene(s.b.frame);
    const prior = local.find((t) => t.code === code);
    const known = new Set([s.root]),
      skip = new Set(),
      alphabet = new Set([i]);
    for (const r of ref.find((t) => t.code === code).branches.protected) {
      const path = [];
      for (const e of r.events) {
        known.add(e.state);
        skip.add(path.join('/'));
        path.push(e.i);
      }
    }
    for (const r of ref.find((t) => t.code === code).branches.protected.slice(0, 2))
      if (r.pass) for (const e of r.events) alphabet.add(e.i);
    for (const j of s.commands.keys()) alphabet.add(j);
    for (const e of [...tests, ...prior.probes, ...contrast.find((t) => t.code === code).examples]) {
      known.add(e.state);
      skip.add(e.path.join('/'));
    }
    const commands = [...alphabet].slice(0, 3);
    let paths = [[]],
      calls = 0;
    const examples = [];
    for (let depth = 1; depth <= 4; depth++) {
      paths = paths.flatMap((p) => commands.map((j) => [...p, j]));
      for (const path of paths) {
        if (skip.has(path.join('/'))) continue;
        let b = s.b,
          d,
          n = 0;
        for (const j of path) {
          if (!b.availableActionIds.includes(s.commands[j].id)) break;
          if (!d) {
            const r = await s.run(s.commands[j]);
            b = r.end;
            d = r.d;
          } else b = await step(d, s.commands[j]);
          calls++;
          n++;
          if (!comparable(s.b, b)) break;
        }
        if (n !== depth || !comparable(s.b, b) || !b.availableActionIds.includes(s.commands[i].id)) continue;
        const state = digest(b),
          prediction = applies(need, temporalFacts(path, i));
        const initial = votes(prior.revised, facts(context(origin, scene(b.frame), path), i), i);
        const pass = progress(s.b, await step(d, s.commands[i]));
        calls++;
        examples.push({ path, state, fresh: !known.has(state), prediction, initial, pass });
      }
    }
    data.push({ code, commands, i, need, calls, examples });
  }
publish('AN600-check.json', { digest: store('AN600-check', data), games: data.length });
console.log(
  'AN600-check',
  data.map((t) => [t.code, t.examples.length, t.calls]),
);
