import assert from 'node:assert/strict';
import { step, digest, progress, comparable } from './an469-native.mjs';
import { world } from './an630-world.mjs';
import { ColdPolicy } from '../../../../../src/gsa/cold-analogy.mjs';
import { anchors, changes } from '../../../../../src/gsa/interaction-conditions.mjs';
import { background, selectPoint, outcome } from '../../../../../src/gsa/procedure-compression.mjs';
export async function opening(g, alt) {
  const s = await world(g.code, alt ? 'AN623/v1/' : undefined),
    agent = new ColdPolicy(s.commands);
  let delta;
  const tests = [];
  for (let j = 0; j < 2 && !tests.at(-1)?.pass; j++) {
    tests.push(
      await s.trial(agent, [], null, false, (events, frame) => {
        if (!j && events.length === 1) delta = changes(s.b.frame, frame);
        return null;
      }),
    );
  }
  assert.deepEqual(tests, g.tests);
  return { s, tick: background(tests, s.commands, delta) };
}
export async function trial(s, tick, library, model, arm, choose = selectPoint) {
  const history = [],
    events = [],
    trace = [];
  let b = s.b,
    d;
  while (events.length < 8 && b.availableActionIds.includes(6)) {
    const decision = choose(b.frame, history, library, model, tick, arm);
    if (!decision) break;
    const { p, why, from, skip, expect } = decision;
    const virtual = !!skip,
      point = p.point,
      state = digest(b);
    let delta,
      pass = false,
      valid = true;
    if (virtual) delta = skip.delta;
    else {
      const cmd = { id: 6, data: point };
      const before = b.frame;
      if (!d) {
        const launch = await s.run(cmd);
        d = launch.d;
        b = launch.end;
      } else b = await step(d, cmd);
      valid = comparable(s.b, b);
      pass = progress(s.b, b);
      delta = valid ? changes(before, b.frame) : [];
    }
    const e = {
      point,
      from,
      why,
      at: events.length,
      state,
      after: digest(b),
      pass,
      n: valid ? delta.length : null,
      virtual,
      reason: skip?.kind,
      expect,
      ...outcome(p, delta, tick),
    };
    trace.push(e);
    if (!virtual) events.push(e);
    assert.ok(trace.length <= 16);
    if (pass || !valid) break;
    history.push({ ...p, from, why, virtual, delta, distal: e.distal });
  }
  return { trace, pass: events.some((e) => e.pass) };
}
