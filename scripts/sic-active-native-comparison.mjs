import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { createObservedActorComposition } from '../src/sic/observed-actor-composition.ts';

/** Reproducible native-family witness, built only from generated public pixels.
 * No native game, catalogue entry or held-out reserve is imported. */
const same = (a, b) => a[0] === b[0] && a[1] === b[1];
const directions = [
  ['ACTION1', [0, -1]], ['ACTION2', [0, 1]], ['ACTION3', [-1, 0]], ['ACTION4', [1, 0]],
];

/** Small public pixel simulator, independent of every native/reserved game. */
function room(options = {}) {
  const level = options.level ?? 1, pitch = 3, offset = options.offset ?? [0, 0];
  const translated = ([x, y]) => [x + offset[0], y + offset[1]];
  const actors = (options.single ? [[2, 3]] : [[2, 3], [2, 7]]).map(translated);
  const destinations = (options.single ? [[6, 3]] : [[6, 3], [6, 7]]).map(translated);
  const paint = ink => (ink + (options.paletteShift ?? 0)) % 16;
  const palette = Array.from({ length: 16 }, (_, ink) => 'pigment-' + ((ink - (options.paletteShift ?? 0) + 16) % 16));
  let selected = 0, facing = [0, -1], revision = 0;
  const floorAt = ([x, y]) => x >= 1 && x <= 10 && y >= 1 && y <= 10;
  const observation = async () => {
    const rows = Array.from({ length: 41 }, () => Array(41).fill(paint(3)));
    const tile = ([u, v], draw) => {
      for (let y = 0; y < pitch; y++) for (let x = 0; x < pitch; x++) rows[v * pitch + y + 1][u * pitch + x + 1] = paint(draw(x, y));
    };
    for (let y = 1; y <= 10; y++) for (let x = 1; x <= 10; x++) tile([x, y], () => 2);
    for (const destination of destinations) tile(destination, (x, y) => x === 1 && y === 1 ? 2 : 8);
    if (options.alternativeMarker) tile(translated([6, 7]), (x, y) => x === 1 && y === 1 ? 2 : 12);
    actors.forEach((at, index) => tile(at, (x, y) => x !== 1 && y !== 1 ? 2
      : index === selected && x === 1 + facing[0] && y === 1 + facing[1] ? 7 : 9 + index));
    const accepted = !!options.acceptsActors && destinations.every(destination => actors.some(actor => same(actor, destination)));
    const packet = { frame_rows: rows, frame_hash: await publicFrameHash(rows), level,
      levels_completed: accepted ? level : level - 1, state: accepted ? 'WIN' : 'NOT_FINISHED', palette,
      available_action_refs: [...directions.map(([command]) => command), 'ACTION5', ...(options.single ? [] : ['ACTION6'])] };
    return { packet, observation: await measureNativeObservation(packet, revision, 'generated-goal-transfer') };
  };
  const perform = command => {
    revision++;
    if (command.action_ref === 'ACTION6') {
      const at = [Math.floor((command.data.x - 1) / pitch), Math.floor((command.data.y - 1) / pitch)];
      const index = actors.findIndex(actor => same(actor, at));
      if (index >= 0) selected = index;
      return;
    }
    const axis = directions.find(([name]) => name === command.action_ref)?.[1];
    if (!axis) return;
    facing = axis;
    const actor = actors[selected], destination = [actor[0] + axis[0], actor[1] + axis[1]];
    if (floorAt(destination) && !actors.some(peer => same(peer, destination))) actors[selected] = destination;
  };
  return { observation, perform };
}

async function train(acceptsActors) {
  const game = room({ acceptsActors }), family = createObservedActorComposition();
  let gestures = 0;
  for (let decision = 0; decision < 40; decision++) {
    const current = await game.observation();
    const proposal = await family.propose(current.observation, current.packet.frame_rows, [], 80 - gestures);
    assert.ok(proposal, 'the public candidate placement remains an executable experiment');
    for (const [index, command] of proposal.actions.entries()) {
      const before = await game.observation();
      assert.equal((await family.before(proposal, index, before.packet, before.observation)).admitted, true);
      const knownMotors = structuredClone(family.state().directions);
      game.perform(command);
      gestures++;
      const after = await game.observation();
      const checked = await family.after(proposal, index, before.observation, after.observation,
        before.packet.frame_rows, after.packet.frame_rows);
      await family.record(before.observation, after.observation, command, before.packet.frame_rows,
        after.packet.frame_rows, proposal, index, []);
      if (after.observation.state === 'WIN' || Object.keys(family.state().arrangements ?? {}).length) {
        assert.deepEqual(family.state().directions, knownMotors, 'goal revision preserves the measured command map');
        return { family, gestures, before, after };
      }
      if (checked.seal_prefix) break;
    }
  }
  throw new Error('The generated goal experiment did not produce an official verdict under 80 gestures.');
}


export { room as createNativeGoalRoom, train as trainNativeGoalWitness };

export const ACTIVE_NATIVE_BASE = 'a4c62cc70ea41f1046983212e0ae4e61c54a7927';
const nativeSource = 'src/sic/observed-actor-composition.ts';
const repository = fileURLToPath(new URL('..', import.meta.url));
const commandEvidence = state => state.directions.map(item => ({ command: item.action,
  delta: item.axis, returnRef: item.evidence }));
const binding = (family, proposal) => ({
  goalColor: family.state().transfer?.goalColor ?? null,
  goalEvidence: family.state().transfer?.goalColorEvidence ?? null,
  goalInk: family.state().goalInk ?? null,
  goals: [...family.state().goals],
  proposalKind: proposal?.offer.kind ?? null,
  firstAction: proposal?.actions[0] ?? null,
  evidenceRefs: proposal?.question.hypothesis_refs ?? [],
  commandEvidence: commandEvidence(family.state()),
});

/** Run one arm. The frozen child substitutes only the production family source. */
export async function runActiveNativeArm() {
  const negative = await train(false);
  const afterNegative = structuredClone(negative.family.state());
  const next = await room({ level: 2, single: true, alternativeMarker: true }).observation();
  const negativeProposal = await negative.family.propose(next.observation, next.packet.frame_rows, [], 24);
  const negativeTransfer = binding(negative.family, negativeProposal);
  const positive = await train(true);
  const positiveState = structuredClone(positive.family.state());
  const transfers = [];
  for (const variation of [{ offset: [1, 0], paletteShift: 0 }, { offset: [0, 1], paletteShift: 5 }]) {
    const family = createObservedActorComposition();
    family.restore(positiveState);
    const game = room({ level: 2, single: true, acceptsActors: true, ...variation });
    const initial = await game.observation();
    const proposal = await family.propose(initial.observation, initial.packet.frame_rows, [], 24);
    const firstDecision = binding(family, proposal);
    let gestures = 0;
    for (const [index, command] of (proposal?.actions ?? []).entries()) {
      const before = await game.observation();
      assert.equal((await family.before(proposal, index, before.packet, before.observation)).admitted, true);
      game.perform(command); gestures++;
      const after = await game.observation();
      const checked = await family.after(proposal, index, before.observation, after.observation,
        before.packet.frame_rows, after.packet.frame_rows);
      assert.equal(checked.matched, true);
      await family.record(before.observation, after.observation, command, before.packet.frame_rows,
        after.packet.frame_rows, proposal, index, []);
      if (checked.seal_prefix) break;
    }
    const final = await game.observation();
    const ablated = createObservedActorComposition(), withoutGoalVerdict = structuredClone(positiveState);
    delete withoutGoalVerdict.transfer.goalColorEvidence;
    ablated.restore(withoutGoalVerdict);
    const ablatedProposal = await ablated.propose(initial.observation, initial.packet.frame_rows, [], 24);
    transfers.push({ variation, firstDecision, gestures, officialState: final.observation.state,
      reusedGoalReturn: firstDecision.evidenceRefs.includes(positive.after.observation.observation_ref),
      ablation: { removed: 'goalColorEvidence', retainedGoalColor: withoutGoalVerdict.transfer.goalColor,
        decision: binding(ablated, ablatedProposal),
        commandKnowledgePreserved: JSON.stringify(commandEvidence(ablated.state())) === JSON.stringify(commandEvidence(positiveState)) },
    });
  }
  return {
    negative: { gestures: negative.gestures, officialState: negative.after.observation.state,
      materialPlacement: Object.keys(afterNegative.arrangements ?? {}).length > 0,
      beforeRef: negative.before.observation.observation_ref, returnRef: negative.after.observation.observation_ref,
      goalColor: afterNegative.transfer?.goalColor ?? null,
      goalEvidence: afterNegative.transfer?.goalColorEvidence ?? null,
      refutations: afterNegative.goalRefutations ?? [], commandEvidence: commandEvidence(afterNegative),
      nextRoom: negativeTransfer,
      commandKnowledgePreserved: JSON.stringify(commandEvidence(afterNegative)) === JSON.stringify(negativeTransfer.commandEvidence),
    },
    positive: { gestures: positive.gestures, officialState: positive.after.observation.state,
      materialPlacement: Object.keys(positiveState.arrangements ?? {}).length > 0,
      beforeRef: positive.before.observation.observation_ref, returnRef: positive.after.observation.observation_ref,
      goalColor: positiveState.transfer?.goalColor ?? null,
      goalEvidence: positiveState.transfer?.goalColorEvidence ?? null,
      commandEvidence: commandEvidence(positiveState), transfers },
  };
}

/** No source mutation: an isolated child loads the exact base file through Node's
 * module hook. All its dependencies retain the base-compatible public API. */
export function frozenNativeLoadHook() {
  const hook = `import {registerHooks,stripTypeScriptTypes} from 'node:module';
import {execFileSync} from 'node:child_process';
registerHooks({load(url,context,next){
  if(url.endsWith('/${nativeSource}')) return {format:'module',
    source:stripTypeScriptTypes(execFileSync('git',['show','${ACTIVE_NATIVE_BASE}:${nativeSource}'],{encoding:'utf8'})),
    shortCircuit:true};
  return next(url,context);
}});`;
  return 'data:text/javascript,' + encodeURIComponent(hook);
}

export function compareActiveNative() {
  const script = fileURLToPath(import.meta.url);
  const frozen = JSON.parse(execFileSync(process.execPath,
    ['--disable-warning=ExperimentalWarning', '--import', frozenNativeLoadHook(), script, '--arm'],
    { cwd: repository, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 }));
  const candidate = JSON.parse(execFileSync(process.execPath, [script, '--arm'],
    { cwd: repository, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 }));
  const baseSource = execFileSync('git', ['show', `${ACTIVE_NATIVE_BASE}:${nativeSource}`], { cwd: repository });
  const currentSource = readFileSync(new URL('../' + nativeSource, import.meta.url));
  const checks = {
    baseCounterexampleReproduced: frozen.negative.materialPlacement && frozen.negative.officialState === 'NOT_FINISHED'
      && frozen.negative.goalColor !== null && frozen.negative.nextRoom.goals.length > 0,
    candidateRejectsUnprovenInheritance: candidate.negative.materialPlacement
      && candidate.negative.officialState === 'NOT_FINISHED' && candidate.negative.goalColor === null
      && candidate.negative.nextRoom.goals.length === 0 && candidate.negative.refutations.length > 0,
    matchedNegativeGestureBudget: frozen.negative.gestures === candidate.negative.gestures,
    motorKnowledgePreserved: candidate.negative.commandKnowledgePreserved
      && candidate.negative.commandEvidence.length === frozen.negative.commandEvidence.length,
    positiveAcquisitionObserved: candidate.positive.officialState === 'WIN' && candidate.positive.materialPlacement
      && candidate.positive.goalEvidence?.returnRef === candidate.positive.returnRef,
    bothTransfersExecuted: candidate.positive.transfers.length === 2
      && candidate.positive.transfers.every(item => item.officialState === 'WIN' && item.reusedGoalReturn),
    goalWitnessAblationBlocksOnlyGoalBinding: candidate.positive.transfers.every(item =>
      item.ablation.decision.goals.length === 0 && item.ablation.commandKnowledgePreserved),
  };
  return {
    schema: 'sic-active-native-comparison-v1', baseCommit: ACTIVE_NATIVE_BASE, productionSource: nativeSource,
    sourceHashes: { frozen: createHash('sha256').update(baseSource).digest('hex'),
      candidate: createHash('sha256').update(currentSource).digest('hex') },
    scope: 'generated-pixel-worlds-through-the-production-native-family',
    nativeCatalogueGamesExecuted: 0, sealedGamesRead: 0,
    frozen, candidate, checks, passed: Object.values(checks).every(Boolean),
    firstDecisionDifference: { stage: 'first single-actor room after the negative official placement return',
      trainingGestures: candidate.negative.gestures,
      frozen: { goalInk: frozen.negative.nextRoom.goalInk, goals: frozen.negative.nextRoom.goals,
        proposalKind: frozen.negative.nextRoom.proposalKind },
      candidate: { goalInk: candidate.negative.nextRoom.goalInk, goals: candidate.negative.nextRoom.goals,
        proposalKind: candidate.negative.nextRoom.proposalKind } },
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = process.argv.includes('--arm') ? await runActiveNativeArm() : compareActiveNative();
  process.stdout.write(JSON.stringify(result, null, 2) + '\n');
  if (result.passed === false) process.exitCode = 1;
}
