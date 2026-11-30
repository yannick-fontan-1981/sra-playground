/** Synthetic marker ablations, with a pixel-checked physical replay of SIC. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { loadRosterPhysics, playRosterWorld } from './sic-roster-worlds.mjs';
import { searchArena } from './sic-shared-arena-search.mjs';
import { executePublicWorld, loadNative } from './sic-public-world-replay.mjs';

const [mode, output, input, id] = process.argv.slice(2);
assert.ok(['qualify', 'replay'].includes(mode) && output);
const engine = '443108f7a19c8454a361ca610c36b6ff7d838dab';
const budget = { actions: 96, activeTimeMs: 45000, source: 'matched_comparison' };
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
// These predicates are the corresponding ones of audit-sic-custom4-problems.
function markersIn(before, detail) {
  const found = new Set();
  for (const phase of detail.phases) {
    found.add('phase:' + phase.kind);
    const active = phase.before.heroes[phase.before.active];
    const heroes = phase.moves.filter(move => move.actor === 'hero');
    const payload = phase.moves.filter(move => move.actor !== 'hero');
    if (heroes.some(move => !same(move.from, active.at))) found.add('passive_hero');
    if (phase.kind === 'push') {
      if (payload.length || heroes.length > 1) found.add('push');
      if (phase.moves.length > 2) found.add('push_chain');
      if (heroes.length > 1) found.add('push_hero');
    }
    if (phase.kind === 'pull') found.add('pull:' + (payload[0]?.actor ?? 'hero'));
  }
  if (detail.state.active !== before.active) found.add('select');
  return found;
}

function forbid(marker) {
  return { ...core, stepDetailed(model, before, action, data) {
    const detail = core.stepDetailed(model, before, action, data);
    return markersIn(before, detail).has(marker)
      ? { ...detail, state: { ...detail.state, failed: true } }
      : detail;
  } };
}

async function qualify() {
  const cases = fixtures.map(({ spec, stratum, markers }) => {
    const model = core.compileLevel(spec);
    const nominal = searchArena(core, model, bounds);
    const contrasts = Object.fromEntries(markers.map(marker => {
      const result = searchArena(forbid(marker), model, bounds);
      return [marker, { status: result.status, expanded: result.expanded, cutAtBudget: result.cutAtBudget }];
    }));
    return { spec, stratum, witness: nominal.actions?.length ?? null, contrasts };
  });
  await save({ engine, budget, bounds, cases });
  console.log(JSON.stringify(cases.map(({ spec, witness, contrasts }) => ({ id: spec.id, witness,
    necessary: Object.entries(contrasts).filter(([, item]) => item.status === 'bounded_exhausted').map(([marker]) => marker) }))));
}

async function replay() {
  const bytes = await readFile(input);
  const sealed = JSON.parse(bytes);
  assert.equal(sealed.engine, engine);
  assert.deepEqual(sealed.budget, budget);
  const entry = sealed.cases.find(row => row.spec.id === id);
  assert.ok(entry?.witness);
  assert.deepEqual(entry.spec, fixtures.find(row => row.spec.id === id).spec);
  const { spec } = entry;
  const model = core.compileLevel(spec);
  const play = playRosterWorld(core, spec);
  let state = core.initialState(model), operations = 0;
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
        history.push({ state, events: events.length });
      for (const marker of markersIn(state, result)) events.push({ marker, operation: operations });
      state = result.state;
      return agree(play.step(action, data));
    },
    undo() {
      operations++;
      const restored = history.pop();
      if (restored) {
        state = restored.state;
        events.length = restored.events;
      }
      return agree(play.undo());
    },
    reset() {
      operations++;
      state = core.initialState(model);
      history.length = 0;
      events.length = 0;
      return agree(play.reset());
    },
  };
  const result = await executePublicWorld(world, await loadNative(engine), budget, { recovery: true });
  assert.equal(operations, result.operations);
  const first = Object.fromEntries(events.reverse().map(({ marker, operation }) => [marker, operation]));
  const resultRow = { id, engine, budget, seal: createHash('sha256').update(bytes).digest('hex'),
    won: result.won, operations, undo: result.recoveries.filter(item => item.method === 'undo').length,
    reset: result.recoveries.filter(item => item.method === 'reset').length, first,
    comparedFrames: operations + 1, trace: result.trace, reason: result.reason };
  await save(resultRow);
  console.log(JSON.stringify(resultRow));
}

if (mode === 'qualify') await qualify();
else await replay();
