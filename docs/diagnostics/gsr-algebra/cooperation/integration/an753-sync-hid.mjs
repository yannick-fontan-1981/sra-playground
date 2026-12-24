// Post-AN753 factorial comparison. The pilot never consumes any reference receipt.
// Reuse HID-13's checked paired controls, supplement the missing game on both arms,
// then check two fresh complete runs against them without merging game scores.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync, gunzipSync } from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { hash } from './an313-receipts.mjs';
import { archive, compare, index, panel, path } from './an752-audit.mjs';

const name = 'AN753-SYNC-HID13';
const published = JSON.parse(
  readFileSync(new URL('../../../../../docs/hid/HID-13/axes/results.json', import.meta.url)),
);
const refs = new Map(published.games.map((g) => [g.code, g]));
assert.equal(refs.size, published.games.length);
assert.equal(refs.size, 137);
const base = index('AN753-control'),
  solo = index('AN753-repeat');
const [mode, root] = process.argv.slice(2);
const digest = (xs) => hash(xs ?? []);
const total = (a, f) => a.reduce((s, t) => s + Number(f(t)), 0);
assert.ok(!mode || ['--capture', '--write'].includes(mode));
const file = path(name + '.json.gz');

function receipt(g, arm, source) {
  const {
    receipt: r,
    configuration,
    sha256,
    source: rev,
  } = JSON.parse(gunzipSync(readFileSync(join(root, 'mix13-' + arm, g.code + '.json.gz'))));
  assert.equal(rev, source);
  assert.deepEqual(configuration, {
    compose: arm === 'no-view' ? '-view' : arm === 'solo' || arm === 'joint' ? 'all' : 'off',
    revision: ['joint', 'hid', 'no-view'].includes(arm) ? 'full' : 'off',
  });
  assert.equal(hash(r), sha256);
  assert.equal(r.code, g.code);
  assert.equal(r.group, g.group);
  assert.equal(r.fold, g.fold);
  assert.equal(r.levels, g.levels);
  assert.deepEqual(r.budgets, g.budgets);
  assert.equal(r.summary.mode, 'gsa-only');
  assert.equal(r.summary.authority, 0);
  assert.equal(r.opening, base.get(g.code).opening);
  assert.equal(r.state === 'WIN', r.summary.levels === g.levels);
  assert.equal(r.steps.length, r.summary.actions);
  const events = new Set();
  for (const entry of [...r.revisions, ...(r.simulations ?? [])]) {
    const i = Number(entry.ticket.split('/').at(-1)) - 1;
    assert.equal(entry.ticket, 'solo/' + (i + 1));
    assert.ok(!events.has(i) && r.steps[i]);
    events.add(i);
    const level = r.steps[i].level;
    assert.equal(entry.outcome === 'credit', level <= r.summary.levels && r.steps[i + 1]?.level !== level);
  }
  const native = r.summary.levelStats.map((l) => l.actions);
  assert.equal(
    total(native, (n) => n),
    r.steps.length,
  );
  for (const [i, n] of native.entries()) assert.ok(n <= g.budgets[i]);
  return {
    ...(arm === 'no-view' ? { controls: r.steps } : {}),
    seed: r.seed,
    hash: hash(r.steps),
    won: r.summary.levels,
    state: r.state,
    native,
    revision: digest(r.revisions),
    count: r.revisions.length,
    forecasts: hash(r.revisions.map(({ ticket, ...rest }) => rest)),
    composition: digest(r.simulations),
  };
}
function capture() {
  assert.ok(root);
  execFileSync(process.execPath, [path('an741-report.mjs'), join(root, 'mix13-joint'), name]);
  const data = archive(name),
    src = data.games[0].source;
  data.witnesses = panel.map((g, i) => {
    const row = { code: g.code, solo: receipt(g, 'solo', src), joint: receipt(g, 'joint', src) };
    if (data.games[i].simulations?.some((s) => s.rule === 'compose-view'))
      row.noView = receipt(g, 'no-view', src);
    if (!refs.has(g.code)) {
      row.base = receipt(g, 'base', src);
      row.hid = receipt(g, 'hid', src);
    }
    return row;
  });
  writeFileSync(file, gzipSync(JSON.stringify(data), { level: 9 }));
}
if (mode === '--capture') capture();

const data = archive(name),
  joint = index(name),
  hid = new Map(),
  previous = index('AN753-both');
const source = data.games[0].source;
const rows = [],
  withdrawals = [];
const effects = (a, c, h, j, f) => f(j) - f(h) - f(c) + f(a);
const wins = (g) => Number(g.complete);
assert.equal(data.witnesses.length, panel.length);
for (const [i, g] of panel.entries()) {
  const { code, levels, budgets, fold } = g,
    a = base.get(code),
    c = solo.get(code),
    j = joint.get(code),
    w = data.witnesses[i],
    ref = refs.get(code);
  assert.equal(w.code, code);
  assert.equal(j.source, source);
  assert.deepEqual(j.configuration, { compose: 'all', revision: 'full' });
  assert.equal(w.solo.seed, w.joint.seed);
  for (const [r, t] of [
    [w.solo, c],
    [w.joint, j],
  ]) {
    assert.equal(r.hash, t.hash, code);
    assert.equal(r.won, t.won);
    assert.deepEqual(r.native, t.native);
    assert.equal(r.state, t.state);
    assert.equal(r.composition, digest(t.simulations));
  }
  assert.equal(w.solo.count, 0);
  assert.equal(w.solo.revision, hash([]));
  let h;
  if (ref) {
    assert.equal(ref.seed, w.joint.seed);
    assert.equal(ref.opening, a.opening);
    assert.deepEqual(ref.budgets, budgets);
    assert.equal(ref.group, g.group);
    assert.equal(ref.fold, fold);
    assert.equal(ref.levels, levels);
    assert.equal(ref.runs.base.hash, a.hash);
    assert.equal(ref.runs.base.won, a.won);
    assert.equal(ref.runs.base.evidence, hash([]));
    const f = ref.runs.full;
    h = {
      won: f.won,
      hash: f.hash,
      state: f.state,
      native: f.native.map((x) => x[0]),
      revision: f.evidence,
      count: f.actions.length,
    };
  } else {
    assert.equal(w.base.seed, w.joint.seed);
    assert.equal(w.base.hash, a.hash);
    assert.equal(w.base.won, a.won);
    assert.equal(w.base.composition, digest([]));
    assert.equal(w.hid.composition, digest([]));
    assert.equal(w.base.count, 0);
    assert.equal(w.hid.seed, w.joint.seed);
    h = w.hid;
  }
  Object.assign(h, {
    code,
    opening: a.opening,
    complete: h.state === 'WIN',
    levels,
    steps: total(h.native, (v) => v),
  });
  assert.equal(h.complete, h.won === levels);
  hid.set(code, h);
  const sims = j.simulations ?? [],
    nr = w.joint.count;
  assert.ok(nr + sims.length <= j.steps);
  const view = sims.filter((t) => t.rule === 'compose-view');
  assert.equal(Boolean(view.length), Boolean(w.noView));
  if (w.noView) {
    const r = w.noView;
    assert.equal(r.seed, w.joint.seed);
    assert.equal(r.hash, hash(r.controls));
    assert.equal(r.hash, h.hash);
    assert.equal(r.revision, h.revision);
    assert.equal(r.composition, digest([]));
    assert.equal(r.won, h.won);
    assert.equal(r.state, h.state);
    assert.deepEqual(r.native, h.native);
    const a = r.controls,
      b = j.controls;
    const limit = Math.min(a.length, b.length);
    let prefix = 0,
      suffix = 0;
    while (prefix < limit && hash(a[prefix]) === hash(b[prefix])) prefix++;
    while (suffix < limit - prefix && hash(a.at(-1 - suffix)) === hash(b.at(-1 - suffix))) suffix++;
    let rejoin = null;
    if (prefix < limit) {
      const k = b.findIndex((t, i) => i >= prefix && t.after === a[prefix].after);
      if (k >= 0) rejoin = { before: prefix + 1, after: k + 1 };
    }
    withdrawals.push({
      code,
      wonWith: j.won,
      wonWithout: r.won,
      stepsWith: b.length,
      stepsWithout: a.length,
      prefix,
      suffix,
      rejoin,
      identicalHidWithoutTicketIds: r.forecasts === w.joint.forecasts,
      affectedLevels: j.native.flatMap((n, i) =>
        n !== h.native[i] ? [{ level: i + 1, withView: n, without: h.native[i] ?? null }] : [],
      ),
      view: view.length,
      refuted: total(view, (t) => t.outcome === 'refuted'),
    });
  }
  assert.equal(h.native.length, Math.min(levels, h.won + 1));
  for (const [level, cost] of h.native.entries())
    assert.ok(Number.isSafeInteger(cost) && cost >= 0 && cost <= budgets[level]);
  const v = [a, c, h, j];
  const common = Math.min(...v.map((t) => t.won));
  const cost = (t) => total(t.native.slice(0, common), (n) => n);
  rows.push({
    code,
    levels,
    won: v.map((t) => t.won),
    steps: v.map((t) => t.steps),
    commonCost: v.map(cost),
    interactionGames: effects(...v, wins),
    interactionLevels: effects(...v, (t) => t.won),
    interactionActions: effects(...v, (t) => t.steps),
    sharedGain: c.won > a.won && h.won > a.won,
    beatsBest: j.won > Math.max(c.won, h.won),
    belowBest: j.won < Math.max(c.won, h.won),
    uniqueWin: j.complete && !c.complete && !h.complete,
    affectedByBoth: a.hash !== c.hash && a.hash !== h.hash,
    unexpectedPath: j.hash !== c.hash && j.hash !== h.hash,
    sameCompositions: w.joint.composition === w.solo.composition,
    sameRevisions: w.joint.revision === h.revision && nr === h.count,
    compositions: sims.length,
    revisions: nr,
    other: j.steps - sims.length - nr,
  });
}
const codes = (f) => rows.filter(f).map((t) => t.code);
const groups = { base, solo, hid, joint };
const totals = Object.fromEntries(
  Object.entries(groups).map(([key, group]) => {
    const games = [...group.values()];
    return [
      key,
      {
        games: group.size,
        complete: total(games, wins),
        levels: total(games, (g) => g.won),
        steps: total(games, (g) => g.steps),
      },
    ];
  }),
);
const comparison = {
  composition: compare(base, solo),
  hid: compare(base, hid),
  combined: compare(base, joint),
  compositionWithHID: compare(hid, joint),
  hidWithComposition: compare(solo, joint),
};
const replay = mode === '--capture' ? null : JSON.parse(readFileSync(path(name + '-replay.json')));
if (replay) {
  assert.equal(replay.source, source);
  assert.equal(replay.name, name);
  assert.equal(replay.choice, 'all');
  assert.deepEqual(
    replay.records.map((r) => r.code),
    [...joint.keys()],
  );
  for (const t of replay.records) {
    const g = joint.get(t.code);
    for (const key of ['state', 'won', 'steps', 'hash']) assert.equal(t[key], g[key]);
    assert.deepEqual(
      t.reached,
      g.native.slice(0, g.won).map((_, i) => total(g.native.slice(0, i + 1), (v) => v)),
    );
  }
}
// Keep the native costs of identical objectives apart from the cost of failed
// attempts or extra levels only reached after the new options are enabled.
function commonWins(left, right) {
  let levels = 0,
    before = 0,
    after = 0,
    faster = 0,
    slower = 0;
  for (const [code, b] of right) {
    const a = left.get(code),
      n = Math.min(a.won, b.won);
    levels += n;
    for (let i = 0; i < n; i++) {
      before += a.native[i];
      after += b.native[i];
      faster += Number(a.native[i] > b.native[i]);
      slower += Number(a.native[i] < b.native[i]);
    }
  }
  return { levels, before, after, faster, slower };
}
const priorSource = previous.values().next().value.source;
for (const [code, g] of previous) {
  assert.equal(g.source, priorSource);
  assert.deepEqual(g.configuration, joint.get(code).configuration);
}
const report = {
  source,
  priorSource,
  previousJoint: compare(previous, joint),
  matchedWins: Object.fromEntries(
    Object.entries({ base, solo, hid, previous }).map(([arm, group]) => [arm, commonWins(group, joint)]),
  ),
  controlSource: published.summary.source,
  archiveGames: refs.size,
  addedControls: codes((t) => !refs.has(t.code)),
  totals,
  comparison,
  withdrawals,
  interactions: {
    additionalWins: codes((t) => t.uniqueWin),
    aboveBest: codes((t) => t.beatsBest),
    belowBest: codes((t) => t.belowBest),
    commonGain: codes((t) => t.sharedGain),
    effectOnCompletion: codes((t) => t.interactionGames !== 0),
    effectOnLevels: codes((t) => t.interactionLevels !== 0),
    effectOnActions: codes((t) => t.interactionActions !== 0),
    bothChangePath: codes((t) => t.affectedByBoth),
    newPaths: codes((t) => t.unexpectedPath),
    compositions: total(rows, (t) => t.compositions),
    revisions: total(rows, (t) => t.revisions),
    usedComposition: codes((t) => t.compositions),
    usedRevisions: codes((t) => t.revisions),
    mixed: codes((t) => t.compositions && t.revisions),
    changedCompositions: codes((t) => !t.sameCompositions),
    changedRevisions: codes((t) => !t.sameRevisions),
    commonPrefixCost: Object.keys(groups).map((_, i) => total(rows, (t) => t.commonCost[i])),
  },
  recordsReplayed: replay ? total(replay.records, (t) => t.steps) : 0,
};
const csv =
  [
    [
      'jeu',
      'niveaux',
      'socle',
      'composition',
      'hid13',
      'ensemble',
      'gestes_socle',
      'gestes_composition',
      'gestes_hid13',
      'gestes_ensemble',
      'interaction_jeux',
      'interaction_niveaux',
      'interaction_gestes',
      'decisions_composition',
      'decisions_hid13',
      'autres_decisions',
      'trajectoire_inedite',
    ],
    ...rows.map((t) => [
      t.code,
      t.levels,
      ...t.won,
      ...t.steps,
      t.interactionGames,
      t.interactionLevels,
      t.interactionActions,
      t.compositions,
      t.revisions,
      t.other,
      Number(t.unexpectedPath),
    ]),
  ]
    .map((t) => t.join(','))
    .join('\n') + '\n';
if (replay) {
  for (const [file, body] of [
    [name + '.json', JSON.stringify(report, null, 2) + '\n'],
    [name + '.csv', csv],
  ]) {
    if (mode === '--write') writeFileSync(path(file), body);
    else assert.equal(readFileSync(path(file), 'utf8').replaceAll('\r\n', '\n'), body);
  }
}
console.log(report.totals, report.interactions, report.recordsReplayed);
