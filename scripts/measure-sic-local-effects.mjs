/** Synthetic marker ablations, with a pixel-checked physical replay of SIC. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { loadRosterPhysics, playRosterWorld } from './sic-roster-worlds.mjs';
import { searchArena } from './sic-shared-arena-search.mjs';
import { executePublicWorld, loadNative } from './sic-public-world-replay.mjs';
import { exchangePrograms } from './sic-composite-arena-corpus.mjs';

const [mode, output, input, id] = process.argv.slice(2);
assert.ok(['qualify', 'qualify-support', 'qualify-transport', 'qualify-handoff', 'qualify-optics',
  'qualify-local-control', 'qualify-hazards', 'qualify-frontier', 'qualify-anchors',
  'qualify-targeted', 'qualify-final-link', 'qualify-peer-variants', 'qualify-cascade-variants', 'replay'].includes(mode) && output);
const engine = '443108f7a19c8454a361ca610c36b6ff7d838dab';
const budget = { actions: 96, activeTimeMs: 45000, source: 'matched_comparison' };
const supportBudget = { ...budget, activeTimeMs: 90000 };
const bounds = { budget: budget.actions, stateCap: 120000 };
const read = async file => JSON.parse(await readFile(file, 'utf8'));
const previous = await read(new URL('../docs/diagnostics/sic-plan-arbitration/cycle-30-scellement-traversee-poids.json', import.meta.url));
const core = await loadRosterPhysics();
const save = value => writeFile(output, JSON.stringify(value, null, 2) + '\n');
const witness = (id, stratum, rows, markers, devices = {}) =>
  ({ spec: { id, title: 'Effets et conditions de consommation', rows, facing: 'E', ...devices }, stratum, markers });
const push = ['phase:walk', 'phase:push', 'push'];
const carriers = [...push, 'push_chain', 'push_hero', 'passive_hero'];
const select = ['select', 'phase:walk'];
const plate = (button, at, direction) => ({
  circuits: [{ id: 'hold', color: 10, buttons: [button] }],
  gates: [{ at, circuit: 'hold', closedWhen: 'released', direction }],
});
const fixtures = [
  ...previous.cases.map(spec => ({ spec, stratum: 'gate-' + spec.gates[0].direction,
    markers: [...push, 'phase:gate', 'select'] })),
  witness('stone-chain-east', 'chain-east', ['##########', '#Woo~~.g##', '##########'], [...push, 'push_chain']),
  witness('stone-chain-south', 'chain-south', ['#####', '#W###', '#o###', '#o###', '#~###', '#~###', '#g###', '#####'],
    [...push, 'push_chain']),
  witness('carry-peer-east', 'carry-east', ['###########', '#WTo~..gg##', '###########'], carriers),
  witness('carry-peer-south', 'carry-south', ['#####', '#W###', '#T###', '#o###', '#~###', '#.###', '#g###', '#g###', '#####'],
    carriers),
  witness('selection-south', 'relay-south', ['#####', '#WM##', '#o..#', '#...#', '#..##', '#.###', '#..##', '#g..#', '##g##', '#####'],
    [...select, 'phase:gate'], plate({ x: 1, y: 3 }, { x: 1, y: 5 }, 'N')),
  witness('pull-load-east', 'pull-east', ['##########', '#oT....g##', '###...####', '##########'],
    ['phase:pull', 'pull:stone', 'phase:gate', 'phase:walk'], plate({ x: 2, y: 1 }, { x: 6, y: 1 }, 'W')),
  witness('pull-load-south', 'pull-south', ['######', '#o####', '#T####', '#...##', '#...##', '#...##', '#.####', '#g####', '######'],
    ['phase:pull', 'pull:stone', 'phase:gate', 'phase:walk'], plate({ x: 1, y: 2 }, { x: 1, y: 6 }, 'N')),
];

const same = (a, b) => a.x === b.x && a.y === b.y;
const hasPoint = (items, point) => items.some(item => same(item, point));
const bends = path => path?.slice(2).some((point, i) => {
  const first = path[i], middle = path[i + 1];
  return (middle.x - first.x) * (point.y - middle.y) !== (middle.y - first.y) * (point.x - middle.x);
});
function holder(state, site) {
  const hero = state.heroes.find(item => !item.dead && same(item.at, site));
  if (hero) return hero.kind;
  if (hasPoint(state.stones, site)) return 'stones';
  if (hasPoint(state.monsters, site)) return 'monsters';
  if (state.mirrors.some(item => same(item.at, site))) return 'mirrors';
  return null;
}

function contextAtStart(model, state) {
  return { lastHolders: model.buttons.map(site => holder(state, site)), visitedGoal: false };
}

function contextAfter(model, state, context) {
  return { lastHolders: model.buttons.map((site, i) => holder(state, site) ?? context.lastHolders[i]),
    visitedGoal: context.visitedGoal || state.heroes.some(hero => hasPoint(model.goals, hero.at)) };
}

// These predicates are the corresponding ones of audit-sic-custom4-problems.
function markersIn(model, before, detail, context) {
  const found = new Set();
  for (const phase of detail.phases) {
    found.add('phase:' + phase.kind);
    const active = phase.before.heroes[phase.before.active];
    const heroes = phase.moves.filter(move => move.actor === 'hero');
    const payload = phase.moves.filter(move => move.actor !== 'hero');
    if (phase.moves.some(move => move.actor === 'mirror')) found.add('move_mirror');
    if (heroes.some(move => !same(move.from, active.at))) found.add('passive_hero');
    if (phase.kind === 'push') {
      if (payload.length || heroes.length > 1) found.add('push');
      if (phase.moves.length > 2) found.add('push_chain');
      if (heroes.length > 1) found.add('push_hero');
    }
    if (phase.kind === 'pull') found.add('pull:' + (payload[0]?.actor ?? 'hero'));
    if (phase.kind === 'piston') {
      if (heroes.length) found.add('piston_hero');
      for (const move of payload) found.add('piston:' + move.actor);
    }
    if (phase.kind === 'reflect') {
      if (heroes.length) found.add('reflect_hero');
      if (heroes.length > 1) found.add('reflect_several_heroes');
      for (const move of payload) found.add('reflect:' + move.actor);
    }
    if (phase.kind === 'swap') {
      if (heroes.length > 1) found.add('swap_hero');
      if (phase.paths?.some(bends)) found.add('bent_swap');
      for (const move of payload) found.add('swap:' + move.actor);
    }
    if (phase.kind === 'combat' && phase.before.monsters.length > phase.after.monsters.length) found.add('monster_removed');
    if (phase.kind === 'song') {
      if (heroes.length > 1) found.add('song_hero');
      for (const move of payload) found.add('song:' + move.actor);
      if (phase.before.heroes.some(hero => hero !== active
        && Math.max(Math.abs(hero.at.x - active.at.x), Math.abs(hero.at.y - active.at.y)) <= 2
        && !heroes.some(move => same(move.from, hero.at)))) found.add('song_near_stationary_peer');
    }
    for (const move of heroes) {
      if (hasPoint(phase.before.supports, move.to) || hasPoint(phase.after.supports, move.to)) found.add('use_support');
      if (model.platforms.some((platform, i) => same(platform.at, move.to)
        && (phase.before.platformActive?.[i] || phase.after.platformActive?.[i]))) found.add('use_conditional_platform');
    }
  }
  for (const [i, closed] of (detail.state.gateClosed ?? []).entries()) {
    if (closed !== before.gateClosed?.[i]) found.add(closed ? 'gate_closes' : 'gate_opens');
  }
  if (model.doors.length && core.doorsOpen(model, before) !== core.doorsOpen(model, detail.state))
    found.add(core.doorsOpen(model, detail.state) ? 'gate_opens' : 'gate_closes');
  for (const [i, active] of (detail.state.platformActive ?? []).entries()) {
    if (active !== before.platformActive?.[i]) found.add(active ? 'platform_appears' : 'platform_withdraws');
  }
  for (const [i, site] of model.buttons.entries()) {
    const old = holder(before, site), next = holder(detail.state, site);
    if (old === next) continue;
    found.add(next ? 'press:' + next : 'control_released');
    if (next && context.lastHolders[i] && context.lastHolders[i] !== next) {
      const continuous = old && detail.phases.every(phase => holder(phase.before, site) && holder(phase.after, site));
      found.add(continuous ? 'holder_changes_continuously' : 'holder_changes_after_release');
    }
  }
  if ((context.visitedGoal || detail.state.heroes.some(hero => hasPoint(model.goals, hero.at)))
    && before.heroes.some(hero => hasPoint(model.goals, hero.at)
      && !detail.state.heroes.some(now => now.kind === hero.kind && same(now.at, hero.at))))
    found.add('leave_goal_temporarily');
  if (detail.state.active !== before.active) found.add('select');
  return found;
}

function searchWithout(model, marker) {
  const states = new WeakMap();
  const track = ['holder_changes_continuously', 'holder_changes_after_release', 'leave_goal_temporarily'].includes(marker);
  const wrapped = { ...core,
    initialState(world) {
      const state = core.initialState(world);
      states.set(state, contextAtStart(world, state));
      return state;
    },
    stepDetailed(world, before, action, data) {
      const detail = core.stepDetailed(world, before, action, data);
      const context = states.get(before);
      if (markersIn(world, before, detail, context).has(marker))
        return { ...detail, state: { ...detail.state, failed: true } };
      states.set(detail.state, contextAfter(world, detail.state, context));
      return detail;
    },
  };
  return searchArena(wrapped, model, { ...bounds, ...(track && {
    stateKeyExtra: state => marker === 'leave_goal_temporarily' ? states.get(state).visitedGoal : states.get(state).lastHolders,
  }) });
}

async function qualify(suite = fixtures, runBudget = budget, metadata = {}, screen = false) {
  const assessed = suite.map(({ spec, stratum, markers }) => {
    const model = core.compileLevel(spec);
    const nominal = searchArena(core, model, bounds);
    const contrasts = Object.fromEntries(markers.map(marker => {
      const result = searchWithout(model, marker);
      return [marker, { status: result.status, expanded: result.expanded, cutAtBudget: result.cutAtBudget }];
    }));
    return { spec, stratum, witness: nominal.actions?.length ?? null, contrasts };
  });
  const admitted = row => row.witness && Object.values(row.contrasts).some(contrast => contrast.status === 'bounded_exhausted');
  const cases = screen ? assessed.filter(admitted) : assessed;
  await save({ engine, budget: runBudget, bounds, ...metadata, cases,
    ...(screen && { rejected: assessed.filter(row => !admitted(row)).map(({ spec, ...row }) => ({ id: spec.id, ...row })) }) });
  console.log(JSON.stringify(assessed.map(({ spec, witness, contrasts }) => ({ id: spec.id, witness,
    necessary: Object.entries(contrasts).filter(([, item]) => item.status === 'bounded_exhausted').map(([marker]) => marker) }))));
}

async function archivedCases() {
  const archive = await read(new URL('../docs/diagnostics/sic-plan-arbitration/cycle-26-recu-appuis.json', import.meta.url));
  const raw = await readFile(input);
  const sourceDigest = createHash('sha256').update(raw).digest('hex');
  assert.equal(sourceDigest, archive.manifestSha256);
  const source = JSON.parse(raw);
  assert.equal(source.rows.length, 9);
  return { source, sourceDigest };
}

async function qualifySupport() {
  const { source, sourceDigest } = await archivedCases();
  const suite = source.rows.map(({ spec, family, status }) => {
    assert.equal(status, 'certified');
    const markers = {
      'ray-and-temporary-support': ['use_support', 'use_conditional_platform', 'platform_appears',
        'platform_withdraws', 'control_released', 'press:merchant', 'press:wizard', 'press:warrior', 'press:thief'],
      'ray-and-piston-cascade': ['use_support', 'piston:stone', 'piston_hero', 'gate_closes', 'control_released',
        'press:merchant', 'press:wizard', 'press:warrior', 'press:thief'],
      'mobile-support-and-retained-load': ['use_support', 'song:stone', 'song:support', 'song_hero',
        'song_near_stationary_peer', 'control_released', 'press:bard', 'gate_closes'],
    }[family];
    assert.ok(markers);
    return { spec, stratum: family + '/' + spec.id.split('-').at(-1), markers };
  });
  for (const { spec, stratum } of fixtures.filter(fixture => fixture.stratum.startsWith('carry-')))
    suite.push({ spec, stratum, markers: ['use_support'] });
  await qualify(suite, supportBudget, { sourceDigest });
}

async function qualifyTransport() {
  const { source, sourceDigest } = await archivedCases();
  const suite = source.rows.map(({ spec, family, status }) => {
    assert.equal(status, 'certified');
    const markers = family === 'mobile-support-and-retained-load'
      ? ['phase:pull', 'pull:stone', 'pull:hero']
      : ['phase:pull', 'pull:stone', 'pull:mirror', 'pull:hero', 'move_mirror',
        'reflect_hero', 'reflect_several_heroes', 'reflect:stone'];
    return { spec, stratum: family + '/' + spec.id.split('-').at(-1), markers };
  });
  for (const { spec } of exchangePrograms()) {
    if (!['exchange-supply-W', 'exchange-supply-M'].includes(spec.id)) continue;
    suite.push({ spec, stratum: spec.id, markers: ['swap:stone', 'swap_hero', 'bent_swap', 'phase:pull', 'pull:stone'] });
  }
  await qualify(suite, supportBudget, { sourceDigest, scope: 'transport' });
}

async function qualifyHandoff() {
  const { source, sourceDigest } = await archivedCases();
  const markers = ['holder_changes_continuously', 'holder_changes_after_release', 'leave_goal_temporarily',
    'press:wizard', 'press:mirrors', 'platform_withdraws', 'reflect_hero', 'reflect_several_heroes'];
  const suite = source.rows.filter(row => row.family !== 'mobile-support-and-retained-load')
    .map(({ spec, family }) => ({ spec, stratum: family + '/' + spec.id.split('-').at(-1), markers }));
  suite.push(
    witness('goal-gateway-east', 'goal-and-gate-east', ['##########', '#Wo.g...##', '#M...#..g#', '##########'],
      ['leave_goal_temporarily', 'holder_changes_continuously'], plate({ x: 3, y: 1 }, { x: 5, y: 1 }, 'W')),
    witness('goal-gateway-south', 'goal-and-gate-south', ['#####', '#WM##', '#o..#', '#...#', '#g.##', '#.###', '#..##', '#...#', '##g##', '#####'],
      ['leave_goal_temporarily', 'holder_changes_continuously'], plate({ x: 1, y: 3 }, { x: 1, y: 5 }, 'N')),
    witness('swap-peer-east', 'swap-for-load-east', ['############', '#W.~Z.o..gg#', '####.....###', '############'],
      ['swap_hero', 'leave_goal_temporarily']),
    witness('swap-peer-south', 'swap-for-load-south', ['######', '#W####', '#.####', '#~####', '#Z..##', '#...##',
      '#o..##', '#...##', '#.g###', '#g####', '######'], ['swap_hero', 'leave_goal_temporarily']),
    witness('withdraw-east', 'loaded-bridge-east', ['#########', '#W~o..g##', '###...###', '#########'],
      ['platform_withdraws'], {
        ...plate({ x: 4, y: 1 }, { x: 5, y: 1 }, 'W'),
        platforms: [{ at: { x: 2, y: 1 }, circuit: 'hold', activeWhen: 'released' }],
      }),
    witness('withdraw-south', 'loaded-bridge-south', ['#####', '#M###', '#~###', '#o..#', '#...#', '#...#', '#g###', '#####'],
      ['platform_withdraws'], {
        ...plate({ x: 1, y: 4 }, { x: 1, y: 5 }, 'N'),
        platforms: [{ at: { x: 1, y: 2 }, circuit: 'hold', activeWhen: 'released' }],
      }),
    witness('wizard-holds-gate', 'wizard-gate', ['#########', '#Z..g####', '#########', '#W....g##', '#########'],
      ['press:wizard'], plate({ x: 4, y: 1 }, { x: 5, y: 3 }, 'W')),
    witness('wizard-holds-platform', 'wizard-platform', ['#########', '#Z...g###', '#########', '#M...~g##', '#########'],
      ['press:wizard'], {
        circuits: [{ id: 'hold', color: 10, buttons: [{ x: 5, y: 1 }] }],
        platforms: [{ at: { x: 5, y: 3 }, circuit: 'hold', activeWhen: 'pressed' }],
      }),
  );
  await qualify(suite, supportBudget, { sourceDigest, scope: 'handoff' }, true);
}

function layout(width, height, spans, marks) {
  const rows = Array.from({ length: height }, () => Array(width).fill('#'));
  for (const [y, start, end] of spans) rows[y].fill('.', start, end + 1);
  for (const [x, y, glyph] of marks) rows[y][x] = glyph;
  return rows.map(row => row.join(''));
}

async function qualifyOptics() {
  const simultaneous = ['reflect_hero', 'reflect_several_heroes'];
  const threat = ['swap:monster', 'monster_removed'];
  const straight = [...exchangePrograms()].find(row => row.spec.id === 'exchange-threat-3').spec;
  const turn = [...exchangePrograms()].find(row => row.spec.id === 'exchange-threat-5').spec;
  const transpose = Array.from({ length: turn.rows[0].length }, (_, x) =>
    turn.rows.map(row => row[x] === 'W' ? 'M' : row[x]).join(''));
  const suite = [
    witness('joint-rays-ne-sw', 'two-crossings-ne-sw', layout(12, 9, [], [
      [2, 1, 'W'], [2, 2, '~'], [2, 3, '1'], [3, 3, '~'], [4, 3, 'g'],
      [9, 7, 'T'], [9, 6, '~'], [9, 5, '3'], [8, 5, '~'], [7, 5, 'g'],
    ]), simultaneous),
    witness('joint-rays-nw-se', 'two-crossings-nw-se', layout(16, 11, [], [
      [5, 1, 'M'], [5, 2, '~'], [5, 3, '~'], [5, 4, '4'], [4, 4, '~'], [3, 4, '~'], [2, 4, 'g'],
      [10, 8, 'Z'], [10, 7, '~'], [10, 6, '2'], [11, 6, '~'], [12, 6, 'g'],
    ]), simultaneous),
    witness('bend-exchange-east', 'bend-stone-ne', layout(11, 8, [[4, 5, 9]], [
      [3, 1, 'Z'], [3, 2, '~'], [3, 3, '~'], [3, 4, '1'], [4, 4, '~'], [5, 4, 'o'], [9, 4, 'g'],
      [2, 6, '1'], [3, 6, 'm'],
    ]), ['bent_swap']),
    witness('bend-exchange-west', 'bend-monster-nw', layout(12, 8, [[4, 2, 7]], [
      [9, 1, 'Z'], [9, 2, '~'], [9, 3, '~'], [9, 4, '4'], [8, 4, '~'], [7, 4, 'm'], [2, 4, 'g'],
      [4, 6, '4'], [3, 6, 'm'],
    ]), ['bent_swap', 'swap:monster']),
    witness('reflect-threat-ne', 'hazard-to-water-north', layout(11, 7, [[2, 1, 8]], [
      [1, 2, 'W'], [5, 2, 'm'], [8, 2, 'g'], [5, 3, '~'], [5, 4, '1'], [6, 4, '~'], [7, 4, '~'],
    ]), ['reflect:monster']),
    witness('reflect-threat-sw', 'hazard-to-water-south', layout(11, 8, [[5, 1, 8]], [
      [8, 5, 'M'], [5, 5, 'm'], [1, 5, 'g'], [5, 4, '~'], [5, 3, '3'], [4, 3, '~'], [3, 3, '~'],
    ]), ['reflect:monster']),
    { spec: straight, stratum: 'threat-retarget-warrior', markers: threat },
    witness('exchange-threat-merchant', 'threat-retarget-merchant-transposed', transpose, threat),
    witness('bard-holds-gate', 'bard-gate', ['#########', '#B..g####', '#########', '#########', '#W....g##', '#########'],
      ['press:bard'], plate({ x: 4, y: 1 }, { x: 5, y: 4 }, 'W')),
    witness('bard-holds-platform', 'bard-platform', ['#########', '#B...g###', '#########', '#########', '#M...~g##', '#########'],
      ['press:bard'], {
        circuits: [{ id: 'hold', color: 10, buttons: [{ x: 5, y: 1 }] }],
        platforms: [{ at: { x: 5, y: 4 }, circuit: 'hold', activeWhen: 'pressed' }],
      }),
  ];
  await qualify(suite, supportBudget, { scope: 'optics' }, true);
}

async function qualifyLocalControl() {
  const wizard = ['press:wizard', 'platform_withdraws'];
  const suite = [
    witness('wizard-crossing-east', 'wizard-held-platform-east', ['##########', '#Z~..o.g##', '##########'],
      wizard, {
        ...plate({ x: 3, y: 1 }, { x: 4, y: 1 }, 'W'),
        platforms: [{ at: { x: 2, y: 1 }, circuit: 'hold', activeWhen: 'released' }],
      }),
    witness('wizard-crossing-south', 'wizard-held-platform-south', ['#####', '#Z###', '#~###', '#.###',
      '#.###', '#o..#', '###g#', '#####'], wizard, {
      ...plate({ x: 1, y: 3 }, { x: 1, y: 4 }, 'N'),
      platforms: [{ at: { x: 1, y: 2 }, circuit: 'hold', activeWhen: 'released' }],
    }),
    witness('bard-crossing-east', 'bard-load-following-east', ['##########', '#oB...g###', '##########'],
      ['press:bard'], plate({ x: 3, y: 1 }, { x: 4, y: 1 }, 'W')),
    witness('bard-crossing-south', 'bard-load-following-south', ['#####', '#o###', '#B###', '#.###',
      '#.###', '#...#', '###g#', '#####'], ['press:bard'], plate({ x: 1, y: 3 }, { x: 1, y: 4 }, 'N')),
  ];
  await qualify(suite, supportBudget, { scope: 'local-control' }, true);
}

async function qualifyHazards() {
  const automatic = (button, at, direction) => {
    const devices = plate(button, at, direction);
    devices.gates[0].closedWhen = 'pressed';
    return devices;
  };
  const reflectedPressure = ['reflect:monster', 'press:monsters'];
  const suite = [
    witness('piston-hazard-east', 'monster-piston-east', ['##########', '#W...m..g#', '#####~####', '##########'],
      ['piston:monster'], automatic({ x: 2, y: 1 }, { x: 5, y: 1 }, 'S')),
    witness('piston-hazard-south', 'monster-piston-south', ['#####', '#M###', '#.###', '#.###', '#m~##', '#.###',
      '#g###', '#####'], ['piston:monster'], automatic({ x: 1, y: 2 }, { x: 1, y: 4 }, 'E')),
    witness('crush-hazard-east', 'monster-crush-east', ['##########', '#W...m..g#', '##########'],
      ['phase:crush'], automatic({ x: 2, y: 1 }, { x: 5, y: 1 }, 'S')),
    witness('crush-hazard-south', 'monster-crush-south', ['#####', '#M###', '#.###', '#.###', '#m###', '#.###',
      '#g###', '#####'], ['phase:crush'], automatic({ x: 1, y: 2 }, { x: 1, y: 4 }, 'E')),
    witness('monster-holds-gate', 'reflected-monster-gate', layout(11, 10, [[7, 1, 8]], [
      [4, 1, 'm'], [4, 2, '~'], [4, 3, '1'], [5, 3, '~'], [6, 3, '.'], [1, 7, 'W'], [8, 7, 'g'],
    ]), reflectedPressure, plate({ x: 6, y: 3 }, { x: 5, y: 7 }, 'W')),
    witness('monster-holds-platform', 'reflected-monster-platform', layout(11, 10, [[7, 1, 8]], [
      [7, 1, 'm'], [7, 2, '~'], [7, 3, '4'], [6, 3, '~'], [5, 3, '.'], [1, 7, 'M'], [5, 7, '~'], [8, 7, 'g'],
    ]), reflectedPressure, {
      circuits: [{ id: 'hold', color: 10, buttons: [{ x: 5, y: 3 }] }],
      platforms: [{ at: { x: 5, y: 7 }, circuit: 'hold', activeWhen: 'pressed' }],
    }),
    witness('reflect-threat-nw', 'hazard-to-water-northwest', layout(11, 8, [[2, 1, 8]], [
      [8, 2, 'M'], [5, 2, 'm'], [1, 2, 'g'], [5, 3, '~'], [5, 4, '4'], [4, 4, '~'], [3, 4, '~'],
    ]), ['reflect:monster']),
  ];
  await qualify(suite, supportBudget, { scope: 'hazards' }, true);
}

async function qualifyFrontier() {
  const gate = (button, at, direction) => {
    const devices = plate(button, at, direction);
    devices.gates[0].closedWhen = 'pressed';
    return devices;
  };
  const platform = (button, at) => ({
    circuits: [{ id: 'hold', color: 10, buttons: [button] }],
    platforms: [{ at, circuit: 'hold', activeWhen: 'pressed' }],
  });
  const hero = ['song_hero'];
  const monster = ['song:monster', 'song_near_stationary_peer', 'press:monsters'];
  const suite = [
    witness('choir-carries-east', 'choir-carries-thief-east', layout(10, 6, [[1, 1, 6], [3, 1, 5]], [
      [1, 1, 'B'], [6, 1, 'g'], [1, 3, 'T'], [2, 3, 'o'], [3, 3, '~'], [5, 3, 'g'],
    ]), hero),
    witness('choir-carries-south', 'choir-carries-thief-south', [
      '######', '#B#T##', '#.#o##', '#.#~##', '#.#.##', '#.#g##', '#.####', '#g####', '######',
    ], hero),
    witness('chorus-monster-gate', 'stationary-peer-with-gate', layout(8, 9, [], [
      [2, 2, 'B'], [3, 2, 'g'], [3, 3, 'm'], [4, 3, '.'], [2, 4, 'T'], [2, 5, '.'], [2, 6, 'g'],
    ]), monster, plate({ x: 4, y: 3 }, { x: 2, y: 5 }, 'N')),
    witness('chorus-monster-platform', 'stationary-peer-with-platform', layout(9, 8, [], [
      [3, 2, 'B'], [3, 3, 'g'], [4, 3, 'm'], [4, 4, '.'], [5, 2, 'M'], [6, 2, '~'], [7, 2, 'g'],
    ]), monster, platform({ x: 4, y: 4 }, { x: 6, y: 2 })),
    witness('bard-walks-platform', 'bard-withdrawn-platform', ['##########', '#oB.~.g###', '##########'],
      ['press:bard'], platform({ x: 3, y: 1 }, { x: 4, y: 1 })),
    witness('pull-peer-west', 'pull-peer-while-song-is-blocked', ['########', '#gg.TB##', '########', '###~M.g#', '########'],
      ['pull:hero'], plate({ x: 2, y: 1 }, { x: 5, y: 3 }, 'W')),
    witness('pull-peer-north', 'pull-peer-with-remote-platform', layout(8, 8, [[3, 1, 5]], [
      [1, 3, 'g'], [2, 3, 'g'], [4, 3, 'T'], [5, 3, 'B'],
      [3, 5, '~'], [4, 5, 'Z'], [5, 5, '~'], [6, 5, 'g'],
    ]), ['pull:hero'], platform({ x: 2, y: 3 }, { x: 5, y: 5 })),
    witness('swap-merchant-east', 'swap-merchant-offset-load-east', layout(13, 6, [[1, 2, 11], [2, 2, 4], [3, 2, 4]], [
      [5, 1, 'Z'], [6, 1, '~'], [7, 1, 'M'], [10, 1, 'g'], [11, 1, 'g'], [4, 2, 'o'],
    ]), ['swap_hero']),
    witness('swap-merchant-south', 'swap-merchant-offset-load-south', layout(7, 13, [
      [2, 1, 3], [3, 1, 3], [4, 1, 3],
    ], [
      [1, 5, 'Z'], [1, 6, '~'], [1, 7, 'M'], [1, 8, '.'], [1, 9, '.'], [1, 10, 'g'], [1, 11, 'g'], [2, 4, 'o'],
    ]), ['swap_hero']),
    witness('piston-into-contact-east', 'piston-combat-warrior', layout(11, 7, [[2, 1, 8]], [
      [1, 2, 'W'], [5, 2, 'm'], [5, 3, '.'], [5, 4, 'm'], [8, 2, 'g'],
    ]), ['piston:monster'], gate({ x: 2, y: 2 }, { x: 5, y: 2 }, 'S')),
    witness('piston-into-contact-south', 'piston-combat-merchant', layout(10, 10, [], [
      [2, 1, 'M'], [2, 2, '.'], [2, 3, '.'], [2, 4, 'm'], [3, 4, '.'], [4, 4, 'm'], [2, 5, 'g'],
    ]), ['piston:monster'], gate({ x: 2, y: 2 }, { x: 2, y: 4 }, 'E')),
    witness('crush-merchant-west', 'monster-crush-west', ['#########', '#g.m..M##', '#########'],
      ['phase:crush'], gate({ x: 5, y: 1 }, { x: 3, y: 1 }, 'N')),
    witness('crush-merchant-north', 'monster-crush-north', ['#####', '#g###', '#m###', '#.###', '#M###', '#####'],
      ['phase:crush'], gate({ x: 1, y: 3 }, { x: 1, y: 2 }, 'W')),
    witness('piston-mirror-east', 'piston-mirror-east', layout(11, 6, [], [
      [5, 1, 'W'], [6, 1, '.'], [6, 2, '~'], [5, 3, '1'], [6, 3, '.'], [7, 3, '~'], [8, 3, 'g'],
    ]), ['piston:mirror'], gate({ x: 6, y: 1 }, { x: 5, y: 3 }, 'E')),
    witness('piston-mirror-west', 'piston-mirror-west', layout(11, 8, [], [
      [6, 6, 'M'], [5, 6, '.'], [5, 5, '~'], [6, 4, '3'], [5, 4, '.'], [4, 4, '~'], [3, 4, 'g'],
    ]), ['piston:mirror'], gate({ x: 5, y: 6 }, { x: 6, y: 4 }, 'W')),
    witness('piston-peer-east', 'piston-peer-to-platform-east', ['########', '#W.g####', '########', '#T~g####', '########'],
      ['piston_hero'], { ...gate({ x: 3, y: 1 }, { x: 1, y: 3 }, 'E'),
        platforms: [{ circuit: 'hold', at: { x: 2, y: 3 }, activeWhen: 'pressed' }] }),
    witness('piston-peer-south', 'piston-peer-to-platform-south', layout(9, 7, [], [
      [2, 2, 'B'], [3, 2, '.'], [4, 2, 'g'], [7, 2, 'M'], [7, 3, '~'], [7, 4, 'g'],
    ]), ['piston_hero'], { ...gate({ x: 4, y: 2 }, { x: 7, y: 2 }, 'S'),
      platforms: [{ circuit: 'hold', at: { x: 7, y: 3 }, activeWhen: 'pressed' }] }),
  ];
  await qualify(suite, supportBudget, { scope: 'frontier' }, true);
}

async function qualifyAnchors() {
  const sources = [
    ['commandes-locales', 'bard-crossing-east', 'press:bard'],
    ['dangers', 'crush-hazard-south', 'phase:crush'],
  ];
  const suite = await Promise.all(sources.map(async ([scope, id, marker]) => {
    const archive = await read(new URL(`../docs/diagnostics/sic-plan-arbitration/cycle-32-scellement-${scope}.json`, import.meta.url));
    const { spec, stratum } = archive.cases.find(row => row.spec.id === id);
    return { spec, stratum, markers: [marker] };
  }));
  await qualify(suite, supportBudget, { scope: 'anchors' }, true);
}

async function qualifyTargeted() {
  const point = (x, y) => ({ x, y });
  const circuit = (id, at) => ({ id, color: id === 'hold' ? 10 : 12, buttons: [at] });
  const gateAt = (circuit, at, direction, closedWhen) => ({ circuit, at, direction, closedWhen });
  const suite = [
    witness('swap-releases-gate-east', 'exchange-then-release-gate', ['###########', '#.g..oZ~Mg#', '###########'],
      ['swap_hero'], { circuits: [circuit('hold', point(6, 1))],
        gates: [gateAt('hold', point(3, 1), 'E', 'pressed')] }),
    witness('swap-restores-platform-south', 'exchange-then-restore-platform', layout(6, 12, [], [
      [1, 1, '.'], [1, 2, 'g'], [1, 3, '~'], [1, 4, '.'], [1, 5, 'o'], [1, 6, 'Z'], [1, 7, '~'],
      [1, 8, 'M'], [1, 9, '.'], [2, 9, 'g'],
    ]), ['swap_hero'], { circuits: [circuit('hold', point(1, 6))],
      platforms: [{ circuit: 'hold', at: point(1, 3), activeWhen: 'released' }] }),
    witness('monster-piston-holds-gate', 'remote-monster-piston-gate', layout(11, 8, [[5, 1, 8]], [
      [1, 5, 'W'], [8, 5, 'g'], [3, 2, 'm'], [4, 2, '.'],
    ]), ['piston:monster'], { circuits: [circuit('hold', point(2, 5)), circuit('remote', point(4, 2))],
      gates: [gateAt('hold', point(3, 2), 'E', 'pressed'), gateAt('remote', point(5, 5), 'W', 'released')] }),
    witness('monster-piston-holds-platform', 'remote-monster-piston-platform', layout(11, 8, [[5, 1, 8]], [
      [1, 5, 'M'], [5, 5, '~'], [8, 5, 'g'], [7, 2, 'm'], [6, 2, '.'],
    ]), ['piston:monster'], { circuits: [circuit('hold', point(2, 5)), circuit('remote', point(6, 2))],
      gates: [gateAt('hold', point(7, 2), 'W', 'pressed')],
      platforms: [{ circuit: 'remote', at: point(5, 5), activeWhen: 'pressed' }] }),
    witness('pull-peer-platform', 'pull-peer-guards-a-platform', ['########', '#gg.TB##', '########', '###~M~g#', '########'],
      ['pull:hero'], { circuits: [circuit('hold', point(2, 1))],
        platforms: [{ circuit: 'hold', at: point(5, 3), activeWhen: 'pressed' }] }),
  ];
  await qualify(suite, supportBudget, { scope: 'targeted' }, true);
}

async function qualifyFinalLink() {
  const at = (x, y) => ({ x, y });
  const circuit = (id, color, at) => ({ id, color, buttons: [at] });
  const gateOn = (circuit, at, direction, closedWhen) => ({ circuit, at, direction, closedWhen });
  const eastTransfer = circuitName => [
    gateOn(circuitName, at(1, 5), 'E', 'pressed'),
    gateOn(circuitName, at(2, 5), 'W', 'released'),
  ];
  const southTransfer = circuitName => [
    gateOn(circuitName, at(7, 4), 'S', 'pressed'),
    gateOn(circuitName, at(7, 5), 'N', 'released'),
  ];
  const suite = [
    witness('piston-mate-opens-arrival', 'synchronous-arrival-east', layout(9, 8, [[1, 1, 3]], [
      [1, 1, 'W'], [3, 1, 'g'], [1, 5, 'T'], [2, 5, 'g'],
    ]), ['piston_hero'], { circuits: [circuit('hold', 10, at(3, 1))], gates: eastTransfer('hold') }),
    witness('piston-mate-opens-below', 'synchronous-arrival-south', layout(10, 8, [[1, 1, 4]], [
      [1, 1, 'B'], [4, 1, 'g'], [7, 4, 'M'], [7, 5, 'g'],
    ]), ['piston_hero'], { circuits: [circuit('hold', 10, at(4, 1))], gates: southTransfer('hold') }),
    witness('monster-piston-completes-east', 'monster-chain-opens-arrival-east', layout(10, 9, [[1, 1, 3]], [
      [1, 1, 'W'], [3, 1, 'g'], [5, 3, 'm'], [6, 3, '.'], [1, 5, 'T'], [2, 5, 'g'],
    ]), ['piston:monster', 'piston_hero'], {
      circuits: [circuit('hold', 10, at(3, 1)), circuit('remote', 12, at(6, 3))],
      gates: [gateOn('hold', at(5, 3), 'E', 'pressed'), ...eastTransfer('remote')],
    }),
    witness('monster-piston-completes-south', 'monster-chain-opens-arrival-south', layout(11, 9, [[1, 1, 4]], [
      [1, 1, 'B'], [4, 1, 'g'], [8, 6, 'm'], [9, 6, '.'], [7, 4, 'M'], [7, 5, 'g'],
    ]), ['piston:monster', 'piston_hero'], {
      circuits: [circuit('hold', 10, at(4, 1)), circuit('remote', 12, at(9, 6))],
      gates: [gateOn('hold', at(8, 6), 'E', 'pressed'), ...southTransfer('remote')],
    }),
  ];
  await qualify(suite, supportBudget, { scope: 'final-link' }, true);
}

async function qualifyPeerVariants() {
  const west = ['########', '#gg.TB##', '########', '###~M.g#', '########'];
  const transpose = Array.from({ length: west[0].length }, (_, x) => west.map(row => row[x]).join(''));
  const closing = (button, at, direction) => {
    const devices = plate(button, at, direction);
    devices.gates[0].closedWhen = 'pressed';
    return devices;
  };
  const suite = [
    witness('pull-peer-east-turned-goal', 'pull-east-with-a-turned-goal',
      ['########', '##BT.gg#', '########', '#..M~###', '#g######', '########'],
      ['pull:hero'], plate({ x: 5, y: 1 }, { x: 2, y: 3 }, 'E')),
    witness('pull-peer-guarded-north', 'pull-north-with-a-guard', transpose,
      ['pull:hero'], plate({ x: 1, y: 2 }, { x: 3, y: 5 }, 'N')),
    witness('swap-releases-gate-west', 'exchange-then-release-west',
      ['###########', '#gM~Zo..g.#', '###########'], ['swap_hero'], {
        ...closing({ x: 4, y: 1 }, { x: 7, y: 1 }, 'W'), facing: 'W',
      }),
    witness('swap-releases-gate-turn', 'exchange-then-release-around-corner',
      ['###########', '#....oZ~Mg#', '##g########', '###########'], ['swap_hero'],
      closing({ x: 6, y: 1 }, { x: 3, y: 1 }, 'E')),
  ];
  await qualify(suite, supportBudget, { scope: 'peer-variants' }, true);
}

async function qualifyCascadeVariants() {
  const makeCase = (id, stratum, marks, button, monster, direction, trigger, arrivalDirection = 'E') => {
    const { x, y } = monster;
    const [dx, dy] = { E: [1, 0], W: [-1, 0], S: [0, 1], N: [0, -1] }[direction];
    const monsterTarget = { x: x + dx, y: y + dy };
    const from = { x: 2, y: 5 };
    const to = arrivalDirection === 'E' ? { x: 3, y: 5 } : { x: 2, y: 6 };
    const reverse = arrivalDirection === 'E' ? 'W' : 'N';
    return witness(id, stratum, layout(11, 9, [], [
      ...marks, [x, y, 'm'], [monsterTarget.x, monsterTarget.y, '.'],
      [from.x, from.y, 'T'], [to.x, to.y, 'g'],
    ]), ['piston:monster', 'piston_hero'], {
      circuits: [{ id: 'source', color: 10, buttons: [button] },
        { id: 'arrival', color: 12, buttons: [monsterTarget] }],
      gates: [{ circuit: 'source', at: monster, direction, closedWhen: trigger },
        { circuit: 'arrival', at: from, direction: arrivalDirection, closedWhen: 'pressed' },
        { circuit: 'arrival', at: to, direction: reverse, closedWhen: 'released' }],
    });
  };
  const suite = [
    makeCase('cascade-release-to-arrival', 'release-initiates-monster-cascade',
      [[1, 1, 'W'], [2, 1, 'g']], { x: 1, y: 1 }, { x: 5, y: 3 }, 'E', 'released'),
    makeCase('cascade-press-before-arrival', 'temporary-pressure-before-a-separate-goal',
      [[1, 1, 'W'], [2, 1, '.'], [3, 1, 'g']], { x: 2, y: 1 }, { x: 6, y: 3 }, 'W', 'pressed'),
    makeCase('cascade-reach-around-corner', 'corner-approach-with-vertical-monster-pulse',
      [[1, 1, 'W'], [2, 1, '.'], [2, 2, 'g']], { x: 2, y: 2 }, { x: 6, y: 3 }, 'S', 'pressed'),
    makeCase('cascade-vertical-arrival', 'horizontal-monster-pulse-with-vertical-peer-arrival',
      [[1, 1, 'W'], [2, 1, 'g']], { x: 2, y: 1 }, { x: 5, y: 3 }, 'E', 'pressed', 'S'),
    makeCase('cascade-double-axis', 'vertical-monster-pulse-and-peer-arrival',
      [[1, 1, 'W'], [2, 1, 'g']], { x: 2, y: 1 }, { x: 6, y: 4 }, 'N', 'pressed', 'S'),
    makeCase('cascade-release-with-tail', 'release-with-a-later-independent-controller-goal',
      [[1, 1, 'W'], [2, 1, '.'], [3, 1, 'g']], { x: 1, y: 1 }, { x: 5, y: 3 }, 'E', 'released'),
  ];
  await qualify(suite, supportBudget, { scope: 'cascade-variants' }, true);
}

async function replay() {
  const bytes = await readFile(input);
  const sealed = JSON.parse(bytes);
  assert.equal(sealed.engine, engine);
  if (sealed.sourceDigest !== undefined) {
    const archive = await read(new URL('../docs/diagnostics/sic-plan-arbitration/cycle-26-recu-appuis.json', import.meta.url));
    assert.equal(sealed.sourceDigest, archive.manifestSha256);
  }
  const scripted = sealed.sourceDigest === undefined && sealed.scope === undefined;
  const runBudget = scripted ? budget : supportBudget;
  assert.deepEqual(sealed.budget, runBudget);
  const entry = sealed.cases.find(row => row.spec.id === id);
  assert.ok(entry?.witness);
  if (scripted) assert.deepEqual(entry.spec, fixtures.find(row => row.spec.id === id).spec);
  const { spec } = entry;
  const model = core.compileLevel(spec);
  const play = playRosterWorld(core, spec);
  let state = core.initialState(model), operations = 0;
  let context = contextAtStart(model, state);
  const history = [];
  const events = [];
  function agree(observation) {
    assert.deepEqual(observation.frame, core.renderWorld(model, state), 'The shadow disagrees with the public frame');
    assert.equal(observation.levelsCompleted, Number(state.complete));
    return observation;
  }
  const world = {
    observe: () => agree(play.observe()),
    step(action, data) {
      operations++;
      const result = core.stepDetailed(model, state, action, data);
      if (JSON.stringify(result.state) !== JSON.stringify(state) && !result.blockedMirrorIndices?.length)
        history.push({ state, context, events: events.length });
      for (const marker of markersIn(model, state, result, context)) events.push({ marker, operation: operations });
      state = result.state;
      context = contextAfter(model, state, context);
      return agree(play.step(action, data));
    },
    undo() {
      operations++;
      const restored = history.pop();
      if (restored) {
        state = restored.state;
        context = restored.context;
        events.length = restored.events;
      }
      return agree(play.undo());
    },
    reset() {
      operations++;
      state = core.initialState(model);
      context = contextAtStart(model, state);
      history.length = 0;
      events.length = 0;
      return agree(play.reset());
    },
  };
  const result = await executePublicWorld(world, await loadNative(engine), runBudget, { recovery: true });
  assert.equal(operations, result.operations);
  const first = Object.fromEntries(events.reverse().map(({ marker, operation }) => [marker, operation]));
  const resultRow = { id, engine, budget: runBudget, seal: createHash('sha256').update(bytes).digest('hex'),
    won: result.won, operations, undo: result.recoveries.filter(item => item.method === 'undo').length,
    reset: result.recoveries.filter(item => item.method === 'reset').length, first,
    comparedFrames: operations + 1, trace: result.trace, reason: result.reason };
  await save(resultRow);
  console.log(JSON.stringify(resultRow));
}

if (mode === 'qualify') await qualify();
else if (mode === 'qualify-support') await qualifySupport();
else if (mode === 'qualify-transport') await qualifyTransport();
else if (mode === 'qualify-handoff') await qualifyHandoff();
else if (mode === 'qualify-optics') await qualifyOptics();
else if (mode === 'qualify-local-control') await qualifyLocalControl();
else if (mode === 'qualify-hazards') await qualifyHazards();
else if (mode === 'qualify-frontier') await qualifyFrontier();
else if (mode === 'qualify-anchors') await qualifyAnchors();
else if (mode === 'qualify-targeted') await qualifyTargeted();
else if (mode === 'qualify-final-link') await qualifyFinalLink();
else if (mode === 'qualify-peer-variants') await qualifyPeerVariants();
else if (mode === 'qualify-cascade-variants') await qualifyCascadeVariants();
else await replay();
