import { unpack } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
import { start, comparable } from './an469-native.mjs';
import { localEffect } from '../../../../../src/gsa/effect-binding.mjs';
import { contrast } from '../../../../../src/gsa/branch-contrast.mjs';
import { equal } from '../../../../../src/gsa/learn-motion.mjs';
import { opening } from '../../../../../src/gsa/opening-laws.mjs';
import { induce, inspect } from '../../../../../src/gsa/applicability.mjs';
import { hash } from './an313-receipts.mjs';
import assert from 'node:assert/strict';
const bindings = unpack('AN493');
const sum = (rows, f) => rows.reduce((n, t) => n + Number(f(t)), 0);
const actorRows = (g) =>
  g.plans.flatMap(({ N, A, G, c }, i) => {
    if (!N?.v) return [];
    const e = contrast(g.rows, i, N.role);
    if (!e) return [];
    const t = {
      pointer: c.id === 6,
      key: c.id <= 4,
      opposed: !!A && !equal(A.v, N.v),
      sameRole: N.role === A?.role,
      sameVote: !!A && A.role === N.role && equal(N.v, A.v),
      near: N.role === G?.role,
      scale: N.scale > 0.5,
      certain: N.p >= 0.5,
      possible: N.p >= 0.1,
      rare: N.p >= 0.03,
      groups: N.support >= 2,
      consensus: N.reason.length > 1,
    };
    return [
      {
        t,
        i,
        y: e.specific && equal(e.v, N.v) ? 1 : e.v.some(Boolean) ? 0 : 2,
        actor: e.specific,
        ref: i,
        w: 1,
        f: g.fold,
      },
    ];
  });
function pointerFeatures(frame, c, legal) {
  const roles = opening(frame, c, legal);
  const selected = roles.filter((q) => q.t.targeted);
  const [f] = selected;
  return {
    targeted: !!f,
    single: selected.length === 1,
    compact: !!f?.t.narrow,
    point: !!f?.t.tiny,
    square: !!f?.t.square,
    dense: !!f?.t.dense,
    aligned: !!f?.t.aligned,
    minor: !!f?.t.smallest,
    rare: !!f?.t.uniqueSize,
    margin: !!f?.t.margin,
    unique: !!f && !f.t.otherInk,
    crowded: roles.length >= 10,
    empty: !roles.length,
    offInk: frame[c.data.y][c.data.x] === frame[0][0],
  };
}
function train(items) {
  const m = induce(items, { depth: 4 });
  if (m.interrupted) throw Error('budget');
  return m.tree;
}
const develop = unpack('AN486'),
  examples = [],
  actors = [];
for (const [j, g] of develop.entries()) {
  if (g.split !== 'development') continue;
  actors.push(...actorRows(g));
  const pointers = bindings[j].pointers.filter((t) => t.effect);
  if (!pointers.length) continue;
  const { b } = await start(g.code, 1);
  assert.equal(hash(b.frame), g.scene);
  for (const p of pointers)
    examples.push({
      t: pointerFeatures(b.frame, g.rows[p.i].c, b.availableActionIds),
      f: g.fold,
      w: 1,
      y: p.effect.exclusive > 0 ? 1 : 2,
      ref: p.i,
    });
}
const fits = new Map();
const totals = [];
for (const tag of ['AN486', 'AN486-fifth']) {
  const data = tag === 'AN486' ? develop : unpack(tag);
  const results = [];
  for (const [j, g] of data.entries()) {
    if (!fits.has(g.fold))
      fits.set(g.fold, {
        actor: train(actors.filter((e) => e.f !== g.fold)),
        click: train(examples.filter((e) => e.f !== g.fold)),
      });
    const models = fits.get(g.fold);
    const obs = actorRows(g);
    const selected = obs.filter((r) => inspect(models.actor, r.t).use);
    const score = (items) => ({
      n: items.length,
      exact: sum(items, (e) => e.y === 1),
      wrongStill: sum(items, (e) => e.y === 2),
    });
    const result = { code: g.code, split: g.split, full: score(obs), kept: score(selected) };
    results.push(result);
    const taps = g.rows.flatMap((r, i) => (r.c.id === 6 ? [{ i, c: r.c }] : []));
    if (taps.length < 2) continue;
    const s = await start(g.code, g.level);
    assert.equal(hash(s.b.frame), g.scene);
    assert.deepEqual(
      s.commands,
      g.rows.map((t) => t.c),
    );
    const guesses = taps.map((r) => {
      const t = pointerFeatures(s.b.frame, r.c, s.b.availableActionIds);
      return { p: inspect(models.click, t).p, base: Number(t.targeted) };
    });
    if (tag !== 'AN486')
      for (const r of taps) {
        const { end } = await s.run(r.c);
        r.next = comparable(s.b, end) ? end.frame : null;
      }
    const clicks = taps.map((r, i) =>
      tag === 'AN486' ? bindings[j].pointers[i].effect : localEffect(s.b.frame, taps, i),
    );
    if (clicks.some((e) => !e)) continue;
    const pick = (k) => {
      const best = Math.max(...guesses.map((t) => t[k]));
      const chosen = clicks.filter((e, i) => guesses[i][k] === best);
      return sum(chosen, (e) => e.exclusive > 0) / chosen.length;
    };
    result.tap = {
      n: taps.length,
      hits: sum(clicks, (e) => e.exclusive > 0),
      learned: pick('p'),
      target: pick('base'),
      uniform: sum(clicks, (e) => e.exclusive > 0) / clicks.length,
    };
  }
  function report(games) {
    const taps = games.flatMap((g) => (g.tap ? [g.tap] : []));
    const collect = (items, keys) => Object.fromEntries(keys.map((k) => [k, sum(items, (t) => t[k])]));
    const actor = (k) =>
      collect(
        games.map((t) => t[k]),
        ['n', 'exact', 'wrongStill'],
      );
    return {
      games: games.length,
      full: actor('full'),
      kept: actor('kept'),
      clickGames: taps.length,
      ...collect(taps, ['n', 'hits', 'learned', 'target', 'uniform']),
    };
  }
  const total = report(results),
    reserved = report(results.filter((t) => t.split !== 'development'));
  totals.push({ tag, total, reserved, results });
  console.log(JSON.stringify(total));
  console.log(JSON.stringify(reserved));
}
publish('AN498.json', { totals });
