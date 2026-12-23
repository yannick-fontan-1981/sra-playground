import assert from 'node:assert/strict';
import { digest, step, progress, comparable } from './an469-native.mjs';
import { actionRole, flatten, outcome } from '../../../../../src/gsa/interaction-evidence.mjs';
import { nextCommand, propose, requestAt } from '../../../../../src/gsa/response-chain.mjs';
import { hash } from './an313-receipts.mjs';
const at = (c) => (c.id === 6 ? c.data.x + 64 * c.data.y : undefined);
const send = async (s, d, c) => (d ? { d, end: await step(d, c) } : s.run(c));
export async function observe(s, tests) {
  const paid = [];
  for (const test of tests) {
    let b = s.b,
      d,
      parent;
    for (const e of test.events) {
      const cmd = s.commands[e.i];
      assert.equal(e.state, digest(b));
      const r = await send(s, d, cmd);
      d = r.d;
      assert.equal(e.after, digest(r.end));
      assert.equal(progress(s.b, r.end), e.pass);
      if (!comparable(s.b, r.end)) break;
      const before = flatten(b.frame);
      const effect = outcome(before, flatten(r.end.frame), cmd.id, at(cmd), false);
      paid.push({
        before,
        cmd,
        effect,
        root: e.state === s.root,
        parent,
        role: actionRole(cmd.id, parent && { id: parent.id, at: at(parent) }, at(cmd)),
      });
      parent = e.state === s.root ? cmd : undefined;
      b = r.end;
    }
  }
  return paid;
}
export const bind = (s, paid, library) => propose(s.b.availableActionIds, flatten(s.b.frame), paid, library);
export async function trial(s, paid, plan, mode = 'transfer', resolve) {
  let b = s.b,
    d,
    previous,
    k = 0;
  const trace = [],
    events = [];
  while (events.length < 8) {
    const before = flatten(b.frame);
    const request = k === 0 || !plan ? undefined : requestAt(plan, k - 1, mode);
    const cmd =
      !events.length && plan
        ? plan.initial
        : resolve
          ? resolve(b.frame, b.availableActionIds, before, previous, paid, events, request, mode)
          : nextCommand(b.availableActionIds, before, previous, paid, events, request, mode);
    if (!cmd) break;
    const r = await send(s, d, cmd);
    d = r.d;
    const pass = progress(s.b, r.end),
      valid = comparable(s.b, r.end);
    const effect = valid
      ? outcome(before, flatten(r.end.frame), cmd.id, at(cmd), false)
      : pass
        ? 'credit'
        : 'end';
    const expected = !events.length && plan ? plan.pattern.steps[0].effect : request?.effect;
    trace.push({ cmd, state: digest(b), after: digest(r.end), expected, effect, role: request?.role, pass });
    events.push({ before, cmd, effect });
    if (pass || !valid) break;
    // Try a different binding for the same role after a silent gesture.
    if (effect !== 'still' || expected === 'still') k++;
    if (effect !== 'still') previous = before;
    b = r.end;
  }
  return { trace, pass: !!trace.at(-1)?.pass };
}
export async function replay(s, cache, trace, pass) {
  const path = trace.map((e) => e.cmd ?? (e.point ? { id: 6, data: e.point } : s.commands[e.i]));
  const r = await cache.run(path);
  assert.deepEqual(
    r.after,
    trace.map((e) => e.after),
  );
  assert.equal(r.pass, pass);
  return hash(path);
}
