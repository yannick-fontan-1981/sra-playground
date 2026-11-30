/** Exercise shared rule code on new laboratory layouts. No published level is imported. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import ts from 'typescript';
import { causalEvaluation, linkedSpec, programAt } from './sic-linked-cascade-worlds.mjs';
import { playLinkedPublicPolicy } from './sic-linked-public-policy.mjs';
import { playSynthesizedPolicy, synthesizePublicPair } from './sic-public-hypothesis-policy.mjs';

const [output, ...options] = process.argv.slice(2);
assert.ok(output);
const infer = options.includes('--infer');
const selection = options.filter(option => option !== '--infer');
const games = selection.length ? selection.map(Number) : Array.from({ length: 16 }, (_, i) => i + 10);
assert.ok(games.every(game => Number.isInteger(game) && game >= 10 && game <= 25));
const design = Array.from({ length: 12 }, (_, i) => programAt(i * 71431 + 21));
const digest = value => createHash('sha256').update(value).digest('hex');
const stamp = frame => digest(JSON.stringify(frame));
const glyph = { warrior: 'W', thief: 'T', wizard: 'Z', bard: 'B', merchant: 'M' };

async function originalRuleKernel(game) {
  const path = new URL('../experiments/sinking-star-ss' + game + '/src/core.ts', import.meta.url);
  const source = await readFile(path, 'utf8');
  const ast = ts.createSourceFile('core.ts', source, ts.ScriptTarget.Latest, true);
  assert.ok(ast.statements.every(statement => !ts.isImportDeclaration(statement)
    && !ts.isImportEqualsDeclaration(statement)
    && (!ts.isExportDeclaration(statement) || !statement.moduleSpecifier)));
  const type = ast.statements.find(statement => ts.isTypeAliasDeclaration(statement) && statement.name.text === 'HeroKind');
  const klass = ast.statements.find(statement => ts.isClassDeclaration(statement) && statement.name?.text.endsWith('PuzzleSession'));
  assert.ok(type && ts.isUnionTypeNode(type.type) && klass);
  const roles = type.type.types.map(member => {
    assert.ok(ts.isLiteralTypeNode(member) && ts.isStringLiteral(member.literal));
    assert.ok(Object.hasOwn(glyph, member.literal.text));
    return member.literal.text;
  });
  const core = await import(path.href);
  return { core, Session: core[klass.name.text], roles, digest: digest(source) };
}

function syntheticLayout(program, side, roles) {
  const spec = linkedSpec(program, side);
  const rows = spec.rows.map(row => [...row]);
  const gates = [...spec.gates];
  const [controller, recipient, ...peers] = roles;
  rows[1][3] = glyph[controller];
  rows[2][7] = glyph[recipient];
  for (const [i, role] of peers.entries()) {
    const x = 12 + 4 * i;
    rows[2][x] = glyph[role];
    rows[2][x + 1] = 'g';
    gates.push({ circuit: 'arrival', at: { x, y: 2 }, direction: 'E', closedWhen: 'pressed' });
  }
  return { ...spec, rows: rows.map(row => row.join('')), gates };
}

function removeRelay(spec, relay) {
  const rows = [...spec.rows];
  rows[19] = '.' + rows[19].slice(1);
  const circuits = [...spec.circuits, { id: 'unreachable', color: 10, buttons: [{ x: 0, y: 19 }] }];
  const gates = spec.gates.map(gate => gate.circuit === 'relay-' + relay ? { ...gate, circuit: 'unreachable' } : gate);
  return { ...spec, rows, circuits, gates };
}

function mirrorLayout(spec) {
  const point = ({ x, y }) => ({ x: 19 - x, y });
  const direction = value => value?.replace(/[EW]/g, character => character === 'E' ? 'W' : 'E');
  return {
    ...spec, rows: spec.rows.map(row => [...row].reverse().join('')),
    circuits: spec.circuits.map(circuit => ({ ...circuit, buttons: circuit.buttons.map(point) })),
    gates: spec.gates.map(gate => ({ ...gate, at: point(gate.at), direction: direction(gate.direction) })),
    mirrors: spec.mirrors.map(mirror => ({ ...mirror, at: point(mirror.at), facing: direction(mirror.facing) })),
  };
}

function selectionAt(core, x, y) {
  const p = core.cellToPixel({ x, y });
  return { x: p.x + 1, y: p.y + 1 };
}

function pulseProjection(core, model, side, recipient) {
  let state = core.initialState(model);
  state = core.stepDetailed(model, state, 6, selectionAt(core, 3, 1)).state;
  state = core.stepDetailed(model, state, 2).state;
  const result = core.stepDetailed(model, state, side === 0 ? 3 : 4);
  const moves = result.phases.flatMap(phase => {
    const circuit = model.gates[phase.gateIndex]?.circuit;
    if (phase.kind !== 'piston' || !circuit?.startsWith('relay-')) return [];
    return [{ relay: Number(circuit.slice(6)), actor: phase.moves[0].actor }];
  });
  return { fired: moves.map(move => move.relay), readings: moves.map(move => move.actor),
    arrival: result.state.heroes.find(hero => hero.kind === recipient).at.x === 8 };
}

function openWorld(Session, spec) {
  const session = new Session([spec], 'LAB0');
  return { observe: () => session.observe(), step: (id, data) => session.action(id, data),
    undo: () => session.undo(), reset: () => session.reset() };
}

function physicalCheck({ core, Session, roles }, program) {
  const versions = [0, 1].map(side => syntheticLayout(program, side, roles));
  const beginnings = versions.map(spec => stamp(openWorld(Session, spec).observe().frame));
  if (beginnings[0] !== beginnings[1]) return { reason: 'initial_public_distinction' };
  const passed = { plays: 0, nominalPulses: 0, removedRelays: 0, maxCost: 0 };
  for (const [side, spec] of versions.entries()) {
    const model = core.compileLevel(spec);
    for (const active of [false, true]) {
      const actual = pulseProjection(core, model, active ? side : 1 - side, roles[1]);
      const expected = causalEvaluation(program, active);
      if (JSON.stringify(actual) !== JSON.stringify({ fired: expected.fired, readings: expected.readings, arrival: expected.arrival }))
        return { reason: 'physical_pulse_difference', side, active, expected: expected.fired, actual: actual.fired,
          arrival: [expected.arrival, actual.arrival] };
      passed.nominalPulses++;
    }
    for (let relay = 0; relay < 12; relay++) {
      const actual = pulseProjection(core, core.compileLevel(removeRelay(spec, relay)), side, roles[1]);
      const expected = causalEvaluation(program, true, relay);
      if (actual.arrival || actual.fired.join(',') !== expected.fired.join(',')
        || actual.readings.join(',') !== expected.readings.join(','))
        return { reason: 'relay_cut_diverged', side, relay, expected: expected.fired, actual: actual.fired };
      passed.removedRelays++;
    }
    for (const recovery of ['undo', 'reset']) {
      const play = playLinkedPublicPolicy(core, openWorld(Session, spec), recovery, { selectController: true });
      if (play.wrongFirst !== Boolean(side) || !play.won || play.operations > 96)
        return { reason: 'public_policy_diverged', side, recovery, play };
      passed.plays++;
      passed.maxCost = Math.max(passed.maxCost, play.operations);
    }
  }
  return passed;
}

async function auditInference() {
  const bounds = { budget: 12, pairCap: 128, suffixCap: 3600 };
  const rows = [];
  for (const game of games) {
    const { core, Session, roles, digest: engineSourceSha256 } = await originalRuleKernel(game);
    for (const program of [design[1], design[8]]) for (const mirror of [false, true]) {
      const twins = [0, 1].map(side => syntheticLayout(program, side, roles)).map(spec => mirror ? mirrorLayout(spec) : spec);
      const policy = synthesizePublicPair(core, twins.map(spec => core.compileLevel(spec)), bounds);
      const observations = policy.status === 'solved' ? twins.map(spec =>
        playSynthesizedPolicy(openWorld(Session, spec), policy, bounds.budget)) : [];
      const ok = observations.length === 2 && observations.every(row => row.won);
      let foreignFirstDivergence = null;
      if (ok) {
        const twin = twins[0];
        // Change one hidden wire without changing any initial pixel or site.
        const foreign = { ...twin, gates: twin.gates.map(gate => gate.circuit === 'relay-4'
          ? { ...gate, circuit: 'other-input' } : gate) };
        const world = openWorld(Session, foreign);
        assert.equal(stamp(world.observe().frame), policy.initialObservation);
        try { playSynthesizedPolicy(world, policy, bounds.budget); }
        catch (error) {
          if (error.code !== 'SIC_PUBLIC_OBSERVATION_OUTSIDE_MODEL') throw error;
          foreignFirstDivergence = { phase: error.phase, operations: error.operations };
        }
      }
      rows.push({ game: 'SS' + game, engineSourceSha256, ordinal: program.index, mirror,
        status: policy.status, ok, observations, foreignFirstDivergence,
        expanded: policy.expanded, distinguishers: policy.distinguishers,
        ...(policy.status === 'solved' && {
          separation: policy.common.length + 1, branches: Object.keys(policy.branches).length,
          policySha256: digest(JSON.stringify(policy)),
        }) });
    }
  }
  const summary = { pairs: rows.length, synthesized: rows.filter(row => row.ok).length,
    blindPlaysWon: rows.flatMap(row => row.observations).filter(row => row.won).length,
    branchCuts: rows.filter(row => row.branches === 2).length,
    foreignBindingsRejected: rows.filter(row => row.foreignFirstDivergence).length, officialLevelsExecuted: 0 };
  await writeFile(output, JSON.stringify({ bounds, summary, rows }, null, 2) + '\n');
  console.log(JSON.stringify(summary));
}

if (infer) {
  await auditInference();
  process.exit(0);
}

const rows = [];
for (const game of games) {
  const kernel = await originalRuleKernel(game);
  const row = { game: 'SS' + game, engineSourceSha256: kernel.digest, roles: kernel.roles,
    candidates: design.length, witnessed: 0, plays: 0, nominalPulses: 0, removedRelays: 0, maxCost: 0, firstDivergence: null };
  for (const program of design) {
    let check;
    try { check = physicalCheck(kernel, program); }
    catch (error) { check = { reason: 'unsupported_synthetic_contract', detail: String(error.message).slice(0, 120) }; }
    if (check.reason) {
      row.firstDivergence ??= { ordinal: program.index, ...check };
      continue;
    }
    row.witnessed++;
    for (const key of ['plays', 'nominalPulses', 'removedRelays']) row[key] += check[key];
    row.maxCost = Math.max(row.maxCost, check.maxCost);
  }
  rows.push(row);
}
const summary = {
  kernels: rows.length,
  withAllWitnesses: rows.filter(row => row.witnessed === row.candidates).length,
  candidates: rows.reduce((sum, row) => sum + row.candidates, 0),
  witnessed: rows.reduce((sum, row) => sum + row.witnessed, 0),
  blindPlaysWon: rows.reduce((sum, row) => sum + row.plays, 0),
  nominalPulsesMatched: rows.reduce((sum, row) => sum + row.nominalPulses, 0),
  removedRelaysMatched: rows.reduce((sum, row) => sum + row.removedRelays, 0),
  officialLevelsExecuted: 0,
};
await writeFile(output, JSON.stringify({ summary, ordinals: design.map(program => program.index), rows }, null, 2) + '\n');
console.log(JSON.stringify({ ...summary, firstFailures: rows.filter(row => row.firstDivergence)
  .map(row => ({ game: row.game, reason: row.firstDivergence.reason })) }));
