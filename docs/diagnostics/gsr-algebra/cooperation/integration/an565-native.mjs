import { digest, step, progress, comparable } from './an469-native.mjs';
import { scene, edits } from '../../../../../src/gsa/effect-laws.mjs';

// Replay through the public dispatcher only. No action is credited after
// termination. A null amplitude means a terminal or incomparable image.
export async function follow(s, path) {
  let b = s.b,
    d;
  const edges = [];
  for (const i of path) {
    const c = s.commands[i];
    if (!comparable(s.b, b) || !c || !b.availableActionIds.includes(c.id)) break;
    const before = digest(b),
      frame = b.frame;
    if (!d) {
      const launch = await s.run(c);
      d = launch.d;
      b = launch.end;
    } else b = await step(d, c);
    const pass = progress(s.b, b),
      valid = comparable(s.b, b);
    edges.push({
      before,
      i,
      after: digest(b),
      pass,
      valid,
      n: valid ? edits(scene(frame), scene(b.frame)).size : null,
    });
  }
  return { edges, b, pass: progress(s.b, b), valid: comparable(s.b, b) };
}
