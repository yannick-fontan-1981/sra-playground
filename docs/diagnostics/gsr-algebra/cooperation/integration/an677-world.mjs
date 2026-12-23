import assert from 'node:assert/strict';
import { digest, comparable, progress, step } from './an469-native.mjs';
import { world } from './an630-world.mjs';
import { ColdPolicy } from '../../../../../src/gsa/cold-analogy.mjs';
import { pairedPoint, background, outcome } from '../../../../../src/gsa/procedure-compression.mjs';
import { edits, shared, contrast, applicable } from '../../../../../src/gsa/common-effects.mjs';
import { panel, ranked } from '../../../../../src/gsa/role-cues.mjs';
import { anchors } from '../../../../../src/gsa/interaction-conditions.mjs';
import { Autonomous } from '../../../../../src/gsa/autonomous.ts';
import { measureNativeObservation } from '../../../../../src/logos-engine/v6-native-observer.ts';
import { hash } from './an313-receipts.mjs';

export async function prepare(g, alt) {
  const s = await world(g.code, alt ? 'AN623/v1/' : undefined, g.level, g.entry),
    agent = new ColdPolicy(s.commands),
    tests = [],
    pairs = [];
  for (let j = 0; j < 2 && !tests.at(-1)?.pass; j++) {
    let prev;
    tests.push(
      await s.trial(agent, [], null, false, (events, frame) => {
        const e = events.at(-1);
        if (e) {
          const k = events.length - 1;
          (pairs[k] ??= []).push({ i: e.i, state: e.state, delta: edits(prev, frame) });
        }
        prev = frame;
        return null;
      }),
    );
  }
  if (g.tests) assert.deepEqual(tests, g.tests);
  else assert.ok(g.level > 1);
  const common = pairs.map((pair) => shared(pair));
  // Require the previous two-prefix check before predicting a running clock.
  const tick = background(tests, s.commands, pairs[0]?.[0].delta);
  return { s, common, tick, tests };
}
async function board(b, n) {
  const rows = b.frame;
  const o = await measureNativeObservation(
    {
      frame_rows: rows,
      frame_hash: hash(rows),
      level: b.level,
      levels_completed: b.levelsCompleted,
      state: b.state,
      available_action_refs: b.availableActionIds.map((i) => 'ACTION' + i),
    },
    n,
  );
  const inputs = anchors(rows).map((t) => ({ action_ref: 'ACTION6', data: t.point }));
  return { o, rows, inputs, left: 8 - n };
}
// No source fold, inherited transfer or access to outcomes. The controller
// can only select a click already in the current AN menu.
export async function nativeProposal(s) {
  const pilot = new Autonomous();
  const trace = [];
  let b = s.b,
    d,
    view = await board(b, 0),
    stop = 'budget';
  while (trace.length < 8 && b.availableActionIds.includes(6)) {
    const p = await pilot.decide(view);
    if (!p?.prediction) {
      stop = 'abstain';
      break;
    }
    const q = p.action.data;
    const hit = view.inputs.find((c) => c.data.x === q?.x && c.data.y === q?.y);
    if (!hit || p.action.action_ref !== 'ACTION6') {
      stop = 'outside';
      break;
    }
    const state = digest(b),
      cmd = { id: 6, data: hit.data };
    if (!d) {
      const t = await s.run(cmd);
      b = t.end;
      d = t.d;
    } else b = await step(d, cmd);
    const pass = progress(s.b, b);
    const next = await board(b, trace.length + 1);
    const verdict = await pilot.feedback(next);
    trace.push({ point: cmd.data, state, after: digest(b), pass, rule: p.strategy, cost: p.cost, verdict });
    if (pass || !comparable(s.b, b)) {
      stop = 'end';
      break;
    }
    if (verdict === 'refuted') {
      stop = 'refuted';
      break;
    }
    view = next;
  }
  return { stop, trace, pass: !!trace.at(-1)?.pass };
}
export async function play(ctx, library, model, cues, arm) {
  const { s, common, tick } = ctx;
  const history = [],
    trace = [],
    virtual = [],
    pending = [];
  let b = s.b,
    d,
    retired = false;
  const usePanel = arm !== 'guard' && !!panel(b.frame);
  let closed = !usePanel;
  while (trace.length < 8 && b.availableActionIds.includes(6)) {
    const n = trace.length;
    const pred = common[n];
    const active = tick.length > 0 && !retired && applicable(pred, b.frame);
    const bg = active ? pred : [];
    const grid = closed ? null : panel(b.frame);
    const pick = grid
      ? ranked(
          grid,
          cues,
          history.map((h) => h.point),
          arm,
        )
      : null;
    if (!pick) closed = true;
    let decision;
    if (pick)
      decision = {
        p: pick.p,
        why: 'panel',
        from: arm === 'local' || arm === 'rare' ? [] : cues.map((m) => m.id),
        expect: pick.score,
      };
    else if (pending.length && retired) {
      const retry = pending.shift();
      const p = anchors(b.frame).find((t) => t.point.x === retry.x && t.point.y === retry.y);
      if (!p) continue;
      decision = { p, why: 'restore', from: [] };
    } else decision = pairedPoint(b.frame, history, library, model, bg, retired ? 'real' : 'joint');
    if (!decision) break;
    const { p, from, why, skip, expect } = decision;
    const state = digest(b),
      point = p.point;
    if (skip) {
      virtual.push({ at: n, state, point, kind: skip.kind, expected: skip.delta.length });
      pending.push(point);
      history.push({ ...p, from, why, virtual: true, delta: skip.delta, distal: false });
      continue;
    }
    const frame = b.frame,
      c = { id: 6, data: point };
    if (!d) {
      const launch = await s.run(c);
      b = launch.end;
      d = launch.d;
    } else b = await step(d, c);
    const pass = progress(s.b, b),
      valid = comparable(s.b, b);
    const delta = valid ? edits(frame, b.frame) : null;
    const assessment = active ? contrast(bg, delta) : null;
    const residual = assessment?.residual ?? delta ?? [];
    // On a failed prediction stop suppressing real gestures. Reconsider
    // skipped positions only if the observed sequence actually diverged.
    const revoke = !!(assessment?.missing.length || (pending.length && valid && !residual.length));
    if (revoke) retired = true;
    if (!revoke) pending.length = 0;
    const distal = outcome(p, residual, []).distal;
    trace.push({
      point,
      from,
      why,
      expect,
      state,
      after: digest(b),
      pass,
      n: delta?.length ?? null,
      predicted: active ? bg.length : null,
      residual: assessment?.residual.length,
      missing: assessment?.missing.length,
      revoke,
    });
    if (!valid || pass) break;
    history.push({ ...p, from, why, virtual: false, delta, distal });
  }
  return { trace, virtual, pass: !!trace.at(-1)?.pass };
}
