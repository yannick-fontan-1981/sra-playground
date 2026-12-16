// Physical verification only. The controller never imports this module.
import assert from 'node:assert/strict';
import { compileLevel, initialState, stepDetailed } from '../experiments/sinking-star-ss12/src/core.ts';
import { SS12_LEVELS } from '../experiments/sinking-star-ss12/src/levels.ts';

const same = (p, q) => p.x === q.x && p.y === q.y;

export function measureDependentRelay(issued, continued) {
  const world = compileLevel(SS12_LEVELS[4]);
  let state = initialState(world);
  const events = [], moved = new Set();
  const mark = (kind, i) => events.push({ kind, first: i + 1, last: i + 1 });
  assert.ok(issued.length <= 43 && issued.every(t => !t.resets && t.outcome?.matched));
  assert.ok(continued * 43 >= 25 * issued.length);
  let opened = false, bridged = false;
  for (const [i, t] of issued.entries()) {
    const { state: next, phases } = stepDetailed(world, state, Number(t.action.slice(6)), t.data);
    if (state.gateClosed.some((closed, k) => closed && !next.gateClosed[k])) {
      mark('open distant passage', i);
      opened = true;
    }
    for (const phase of phases.filter(p => p.kind === 'reflect')) {
      for (const move of phase.moves.filter(m => m.actor === 'hero')) {
        const who = state.heroes.findIndex(h => same(h.at, move.from));
        assert.ok(who >= 0 && opened && same(next.heroes[who].at,move.to));
        moved.add(who);
        mark('transfer actor ' + who, i);
      }
    }
    if (next.supports.length > state.supports.length) {
      assert.equal(moved.size, state.heroes.length);
      bridged = true;
      mark('make crossing', i);
    }
    state = next;
  }
  assert.ok(opened && bridged && state.complete);
  return events;
}

export function measureReviewedRelease(issued) {
  const world = compileLevel(SS12_LEVELS[3]);
  let state = initialState(world);
  const events = [],
    moved = new Set();
  const mark = (kind, i) => events.push({ kind, first: i + 1, last: i + 1 });
  assert.ok(issued.length <= 51 && issued.every((t) => !t.resets), 'SS12 L4 lost its action budget');
  let pushed = false,
    released = false;
  for (const [i, t] of issued.entries()) {
    const { state: next, phases } = stepDetailed(world, state, Number(t.action.slice(6)), t.data);
    if (t.outcome?.matched === false) assert.ok(t.sealed, 'SS12 L4 continued a refuted prediction');
    for (const p of phases) {
      if (p.kind === 'song')
        for (const m of p.moves.filter((m) => m.actor === 'monster')) {
          const index = state.monsters.findIndex((x) => same(x.at ?? x, m.from));
          assert.ok(index >= 0);
          if (!moved.has(index)) mark('move independent subject ' + index, i);
          moved.add(index);
        }
      if (
        p.kind === 'push' &&
        p.moves.some((m) => m.actor === 'mirror') &&
        p.moves.some((m) => m.actor === 'stone')
      ) {
        pushed = true;
        mark('transmit to reflector and load', i);
      }
      if (p.kind === 'piston' && p.moves.some((m) => m.actor === 'stone')) {
        assert.ok(
          pushed &&
            t.outcome?.matched &&
            state.gateClosed.some((c, k) => c && !next.gateClosed[k]) &&
            state.gateClosed.some((c, k) => !c && next.gateClosed[k]),
          'Missing confirmed closure and opening',
        );
        released = true;
        mark('release load and open downstream gate', i);
      }
    }
    state = next;
  }
  assert.ok(moved.size >= 2 && released && state.complete, 'Incomplete SS12 L4 relay');
  return events;
}

export function measureInheritedSupport(issued) {
  const world = compileLevel(SS12_LEVELS[2]);
  let state = initialState(world);
  const events = [],
    carried = new Set(),
    transferred = new Set();
  const mark = (kind, i) => events.push({ kind, first: i + 1, last: i + 1 });
  assert.ok(issued.length <= 68 && issued.every((t) => !t.resets), 'SS12 L3 lost its action budget');
  assert.equal(state.supports.length, 1);
  let opened = false,
    shifted = false;
  for (const [i, t] of issued.entries()) {
    const { state: next, phases } = stepDetailed(world, state, Number(t.action.slice(6)), t.data);
    if (t.outcome?.matched === false) assert.ok(t.sealed, 'SS12 L3 continued a refuted prediction');
    assert.equal(next.supports.length, 1);
    if (!opened && state.gateClosed.some((closed, k) => closed && !next.gateClosed[k])) {
      opened = true;
      mark('open passage', i);
    }
    if (!shifted && !same(state.supports[0], next.supports[0])) {
      shifted = true;
      mark('move existing support', i);
    }
    for (const [actor, h] of next.heroes.entries()) {
      if (!carried.has(actor) && same(h.at, next.supports[0])) {
        carried.add(actor);
        mark('use support ' + actor, i);
      }
    }
    for (const phase of phases)
      if (phase.kind === 'reflect') {
        for (const move of phase.moves.filter((m) => m.actor === 'hero')) {
          const actor = state.heroes.findIndex((h) => same(h.at, move.from));
          assert.ok(carried.has(actor) && t.outcome?.matched && same(next.heroes[actor].at, move.to));
          transferred.add(actor);
          mark('transfer actor ' + actor, i);
        }
      }
    state = next;
  }
  assert.ok(opened && shifted && transferred.size === state.heroes.length && state.complete);
  return events;
}

export function measureProjectionInquiry(issued, continued) {
  const world = compileLevel(SS12_LEVELS[0]);
  let state = initialState(world);
  const moved = new Set(),
    events = [];
  const mark = (kind, index) => events.push({ kind, first: index + 1, last: index + 1 });
  let overlap = false,
    shifted = false;
  assert.ok(issued.length <= 77 && issued.every((t) => !t.resets), 'SS12 lost its first-level budget');
  assert.ok(77 * continued >= 50 * issued.length, 'SS12 lost its executed preparation');
  for (const [index, t] of issued.entries()) {
    const step = stepDetailed(world, state, Number(t.action.slice(6)), t.data);
    if (t.outcome?.matched === false) assert.ok(t.sealed, 'SS12 continued a refuted prediction');
    if (!overlap && step.state.stones.some((p) => step.state.supports.some((q) => same(p, q)))) {
      overlap = true;
      mark('load on support', index);
    }
    for (const phase of step.phases) {
      if (phase.kind === 'push' && phase.moves.some((m) => m.actor === 'mirror')) {
        shifted = true;
        mark('move reflector', index);
      }
      if (phase.kind !== 'reflect') continue;
      for (const move of phase.moves.filter((m) => m.actor === 'hero')) {
        const actor = state.heroes.findIndex((h) => same(h.at, move.from));
        assert.ok(
          actor >= 0 && t.outcome?.matched && same(step.state.heroes[actor].at, move.to),
          'SS12 missing confirmed transport',
        );
        moved.add(actor);
        mark('transfer actor ' + actor, index);
      }
    }
    state = step.state;
  }
  assert.ok(overlap && shifted, 'SS12 must retain the stacked load and the mobile reflector');
  assert.equal(moved.size, state.heroes.length, 'SS12 must transfer each controlled actor');
  assert.ok(state.complete, 'SS12 physical result does not match the level credit');
  return events;
}

export function measureRegressedCrossing(issued, continued) {
  const world = compileLevel(SS12_LEVELS[1]);
  let state = initialState(world);
  const events = [];
  const mark = (kind, i) => events.push({ kind, first: i + 1, last: i + 1 });
  let opened = false,
    peer = false,
    transmitted = false,
    stacked = false;
  assert.ok(issued.length <= 47 && issued.every((t) => !t.resets), 'SS12 L2 lost its action budget');
  assert.ok(47 * continued >= 31 * issued.length, 'SS12 L2 lost its executed preparation');
  for (const [i, t] of issued.entries()) {
    const step = stepDetailed(world, state, Number(t.action.slice(6)), t.data);
    const next = step.state;
    if (t.outcome?.matched === false) assert.ok(t.sealed, 'SS12 L2 continued a refuted prediction');
    if (state.gateClosed.some((closed, k) => closed && !next.gateClosed[k])) {
      mark('open under pressure', i);
      opened = true;
    }
    if (opened)
      assert.ok(
        next.gateClosed.every((closed) => !closed),
        'Lost the opening',
      );
    for (const p of step.phases) {
      if (p.kind !== 'push' || p.moves.filter((m) => m.actor === 'hero').length < 2) continue;
      if (!peer && opened) {
        mark('push another actor', i);
        peer = true;
      }
      if (
        p.moves.filter((m) => m.actor === 'stone').length >= 3 &&
        next.supports.length > state.supports.length
      ) {
        mark('transmit to a line of loads', i);
        transmitted = true;
      }
    }
    if (!stacked && next.stones.some((p) => next.supports.some((q) => same(p, q)))) {
      stacked = true;
      mark('load on earlier footing', i);
    }
    if (next.supports.length > state.supports.length) mark('create footing', i);
    state = next;
  }
  assert.ok(
    peer && transmitted && stacked && state.supports.length >= 3 && state.complete,
    'Incomplete physical relay',
  );
  return events;
}
