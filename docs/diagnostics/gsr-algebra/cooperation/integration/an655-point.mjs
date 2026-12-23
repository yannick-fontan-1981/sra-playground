import { step, progress, comparable, digest } from './an469-native.mjs';
import { anchors, changes, nominate } from '../../../../../src/gsa/interaction-conditions.mjs';
export async function pointTrial(s, cases, arm, choose = nominate) {
  const history = [],
    events = [];
  let b = s.b,
    d;
  for (let n = 0; n < 8 && b.availableActionIds.includes(6); n++) {
    const decision = choose(anchors(b.frame, history), history, cases, arm);
    if (!decision) break;
    const { p, from, why } = decision;
    const c = { id: 6, data: p.point },
      before = b.frame,
      state = digest(b);
    if (!d) {
      const launch = await s.run(c);
      d = launch.d;
      b = launch.end;
    } else b = await step(d, c);
    const valid = comparable(s.b, b),
      pass = progress(s.b, b);
    const delta = valid ? changes(before, b.frame) : [];
    events.push({ point: p.point, from, why, state, after: digest(b), n: valid ? delta.length : null, pass });
    if (!valid || pass) break;
    history.push({ ...p, delta });
  }
  return { events, pass: events.some((e) => e.pass) };
}
