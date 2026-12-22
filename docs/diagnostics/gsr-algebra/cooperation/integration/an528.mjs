import { read, publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import assert from 'node:assert/strict';
const load = (name) => new Map([0, 1, 2].flatMap((i) => unpack(name + '-' + i)).map((g) => [g.code, g]));
const frozen = load('AN514'),
  active = load('AN526'),
  actor = unpack('AN491');
const sum = (a, f) => a.reduce((s, t) => s + Number(f(t)), 0);
const arms = ['fixed', 'simple', 'position', 'revision'];
const games = unpack('AN513').map(({ code, fold, split, plans }, i) => {
  const { branches } = active.get(code);
  const old = frozen.get(code).branches;
  assert.equal(actor[i].code, code);
  const chart = { code, fold, split, reference: actor[i].branches.actor.pass };
  for (const arm of arms) {
    const episodes = branches[arm]?.runs ?? old[arm === 'fixed' ? 'causal' : 'simple'];
    const first = episodes.findIndex((e) => e.pass);
    const paths = episodes.map((r) => (r.events ?? r.steps).map((e) => e.i));
    chart[arm] = { actions: sum(paths, (p) => p.length), pass: first >= 0, first, paths };
    assert.equal(episodes.length, 3);
    if (branches[arm]) {
      for (const [j, p] of paths.entries()) {
        assert.equal(plans.causal[j].path[0], p[0]);
        assert.ok(p.length <= 8);
      }
    }
  }
  return chart;
});
assert.equal(new Set(games.map((t) => t.code)).size, 137);
const same = (a, b) => a.join() === b.join();
function metrics(list, arm) {
  const events = list.flatMap((t) => active.get(t.code).branches[arm].runs.flatMap((r) => r.events));
  const forecasts = events.filter((e) => e.motion).map((e) => e.motion);
  const readable = forecasts.filter((f) => f.actual);
  const patched = readable.filter((t) => t.source === 'condition');
  const learned = readable.filter((t) => t.source !== 'translation');
  const codes = (f) => list.filter(f).map((t) => t.code);
  return {
    actions: events.length,
    booleanHits: sum(events, (e) => e.changed === e.changePrediction),
    diverged: sum(list, (g) => g[arm].paths.some((p, i) => !same(p, g.fixed.paths[i]))),
    revised: sum(events, (e) => e.i !== e.alternative),
    revisedGames: sum(list, (g) =>
      active.get(g.code).branches[arm].runs.some((r) => r.events.some((e) => e.i !== e.alternative)),
    ),
    revisedPaths: sum(list, (g) => g[arm].paths.filter((p, i) => !same(p, g.position.paths[i])).length),
    reroutes: sum(events, (e) => e.route.length > 0),
    contradictions: sum(events, (e) => !!e.contradiction),
    suspended: sum(events, (e) => e.binding === 'suspended'),
    recovered: sum(events, (e) => e.binding === 'recovered'),
    motion: {
      n: forecasts.length,
      readable: readable.length,
      correct: sum(readable, (t) => t.hit),
      original: sum(readable, (t) => t.originalHit),
      substitutions: sum(readable, (t) => t.expected?.join() !== t.original.join()),
      patched: patched.length,
      patchHits: sum(patched, (t) => t.hit),
      learned: learned.length,
      abstain: sum(readable, (t) => !t.expected),
      inferredConditions: sum(readable, (t) => !!t.condition),
      stationary: sum(readable, (t) => !t.actual.some(Boolean)),
      hitOnMotion: sum(readable, (t) => t.hit && t.actual.some(Boolean)),
      patchBaseline: sum(patched, (t) => t.originalHit),
      patchMoving: sum(patched, (t) => t.hit && t.actual.some(Boolean)),
      fromScene: sum(readable, (t) => t.source === 'observed'),
      sceneHits: sum(readable, (t) => t.source === 'observed' && t.hit),
      sceneBaseline: sum(readable, (t) => t.source === 'observed' && t.originalHit),
    },
    wonOverFixed: codes((g) => g[arm].pass && !g.fixed.pass),
    lostFromFixed: codes((g) => !g[arm].pass && g.fixed.pass),
    wonOverPosition: codes((g) => g[arm].pass && !g.position.pass),
    lostFromPosition: codes((g) => !g[arm].pass && g.position.pass),
  };
}
function panel(list) {
  const totals = { games: list.length };
  for (const k of arms) {
    const a = list.filter((t) => t[k].pass);
    totals[k] = {
      actions: sum(list, (g) => g[k].actions),
      wins: a.map((g) => g.code),
      withReference: list.filter((g) => g[k].pass || g.reference).map((g) => g.code),
    };
  }
  return { ...totals, reactive: metrics(list, 'position'), online: metrics(list, 'revision') };
}
const total = panel(games),
  reserved = panel(games.filter((g) => g.split !== 'development'));
publish('AN528.json', { total, reserved, games, calibration: read('AN516.json').calibration, player: false });
console.log(JSON.stringify(total.revision));
console.log(JSON.stringify(total.position));
console.log(JSON.stringify(total.online));
console.log(JSON.stringify(total.online.motion));
console.log(JSON.stringify(reserved.revision));
