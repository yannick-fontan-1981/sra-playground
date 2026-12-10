import { codeBits, codeMaskRotation, codePosition, decodeCodeWord, encodeCodeWord, measureCodeScene, normalizeCodeMask,
  rotatedCodeMask, type CodeLattice, type CodePoseGoal, type CodeWord } from '../logos-engine/v6-code-program.ts';
import { geometricComponents, ObservedInputDomain, projection } from '../logos-engine/v6-native-observer.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import type { NativeBox, NativeCommand, NativeFamily, NativeObservation, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { observedCompletionFrame, observedTrackedRegions } from './completion-evidence.ts';
import { sicNeedId } from './need-identity.ts';
import { maximumCommittedActions } from './plan-step.ts';
import { choosePreparedConfiguration, preparedConfigurationFacts, preparedConfigurationModule } from './prepared-configuration-card.ts';
import { bindExamples, codeInstructionEffect, readDemonstration, type CodeExample } from './code-demonstration.ts';
import { observeProgramHazard, type ProgramHazard } from './program-timing.ts';
import { boardPixelLocation } from './public-command-label.ts';
import type { CodeProgramFacts } from './choice-program-rationales.ts';
import { codeDemonstrationChoice, codeRouteStepChoice } from './choice-code-route-step.ts';

export const codeRouteId = 'sic_code_route';
export const verifyProgramConfigurationId = 'sic_verify_program_configuration';
export const learnProgramConfigurationId = 'sic_learn_program_configuration';
export const codeRouteStrategies = {
  observe_program_trace: 'Run the visible program to measure instruction effects',
  edit_program_step: 'Edit one instruction to build a route to the target',
  execute_verified_program: 'Run the edited program whose instructions lead to the target',
} as const;

type Scene = { origin: NativePoint; size: number; goal: NativePoint; allowed: NativePoint[]; columns: NativeBox[][];
  bit_commands: NativeCommand[][]; values: number[]; execute: NativeCommand; button_box: NativeBox; button_hue: number;
  mask: NativePoint[]; shape: NativePoint; hue: number; floor: number[]; scaled?: boolean; goalPose?: CodePoseGoal;
  examples?: readonly CodeExample[]; restarts?: NativePoint[] };
type Pose = { at: NativePoint; scale: number; rotation?: number; hue?: number };
type Effect = { motion: NativePoint; resize?: number; fromScales?: number[]; turn?: number; fromRotations?: number[];
  hue?: number; ref: string };
type Wait = { word: string; ref: string };
type ProgramTiming = { wait?: Wait; hazard?: ProgramHazard };
type State = { epoch: number; scene: Scene; effects: Record<string, Effect>; rejected: string[]; runs: string[];
  count: number; stopped: boolean; editRef?: string; examplesTried?: readonly number[]; refusedRestarts?: string[] } & ProgramTiming;
type ProgramLeg = { program: CodeWord[]; edit: CodeWord[] | null; run: string; restart?: NativePoint };
type Proposal = NativeProposal & ProgramLeg & { local: State; start: Pose; edits?: ProgramLeg[]; needId: string; example?: number };
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const center = ([l, t, r, b]: NativeBox): NativePoint => [Math.floor((l + r) / 2), Math.floor((t + b) / 2)];
function programSetting(scene: Scene, action: NativeCommand) {
  const { x, y } = action.data;
  return x === undefined || y === undefined ? undefined
    : scene.columns.flat().find(([l, t, r, b]) => x >= l && x <= r && y >= t && y <= b);
}

function describeProgramEdit(scene: Scene, action: NativeCommand, first: NativeRows, second: NativeRows) {
  const setting = programSetting(scene, action);
  const stable = 'The other settings kept their state and the piece stayed in place.';
  if (!setting) return `The selected setting changed. ${stable}`;
  const [x, y] = center(setting);
  const names = ['off', 'on'];
  const was = names[scene.values.indexOf(first[y]?.[x] ?? -1)], now = names[scene.values.indexOf(second[y]?.[x] ?? -1)];
  const change = was && now && was !== now ? ` changed from ${was} to ${now}` : ' changed';
  return `The setting at ${boardPixelLocation(x, y)}${change}. ${stable}`;
}
const cell = ([x, y]: NativePoint, { origin: [l, t], size }: Scene, scale = 1): NativeBox =>
  [l + x * size, t + y * size, l + (x + scale) * size - 1, t + (y + scale) * size - 1];

// Public facts for one executed command only. A retained plan's original
// observation can be several clicks older than this step's actual board.
function programReturn(before: NativeObservation, after: NativeObservation, kind: string, facts: NativeRecord) {
  return { resolutionObservation: { schema: 'sic.program-return.v1', beforeRef: before.observation_ref,
    afterRef: after.observation_ref, kind, ...facts } };
}

function atProgramTarget(scene: Scene, pose: Pose) {
  const target = scene.goalPose;
  return same(pose.at, scene.goal) && pose.scale === (target?.scale ?? 1)
    && (!target || pose.rotation === target.rotation && pose.hue === target.hue);
}

function targetPatternVisible(rows: NativeRows, scene: Scene) {
  const goal = scene.goalPose;
  const scale = goal?.scale ?? 1, color = goal?.hue ?? scene.hue;
  const [left, top] = cell(scene.goal, scene, scale);
  const mask = goal ? rotatedCodeMask(scene.mask, scene.size, goal.rotation) : scene.mask;
  return mask.length > 0 && mask.every(([x, y]) => {
    for (let v = 0; v < scale; v++) for (let u = 0; u < scale; u++) {
      if (rows[top + y * scale + v]?.[left + x * scale + u] !== color) return false;
    }
    return true;
  });
}

function describeEffect({ motion: [dx, dy], resize, turn, hue }: Pick<Effect, 'motion' | 'resize' | 'turn' | 'hue'>) {
  const displacement = (steps: number, first: string, second: string) =>
    `${Math.abs(steps)} ${Math.abs(steps) === 1 ? 'cell' : 'cells'} ${steps < 0 ? first : second}`;
  const along = [dx ? displacement(dx, 'left', 'right') : '', dy ? displacement(dy, 'up', 'down') : ''].filter(Boolean);
  const rotation = turn === 1 ? 'turn a quarter-turn clockwise' : turn === 3 ? 'turn a quarter-turn counterclockwise'
    : turn === 2 ? 'turn a half-turn' : '';
  return [along.length ? 'move ' + along.join(' and ') : '', resize ? resize > 0 ? 'grow' : 'shrink' : '',
    rotation, hue === undefined ? '' : 'change color'].filter(Boolean).join(' and ') || 'hold its position';
}

const listPatterns = new Intl.ListFormat('en', { type: 'conjunction' });

function switchPattern(word: string, switchCount: number) {
  const bits = BigInt(word);
  const on = Array.from({ length: switchCount }, (_, index) => index + 1).filter(index =>
    (bits & (1n << BigInt(switchCount - index))) !== 0n);
  if (!on.length) return 'all settings off';
  return `${on.length === 1 ? 'setting' : 'settings'} ${listPatterns.format(on.map(String))} on`;
}

function unknownEffects(local: State, words: string[]) {
  return words.filter(word => !Object.hasOwn(local.effects, word) && local.wait?.word !== word && !local.rejected.includes(word));
}

function distinctInstructions(words: CodeWord[]) {
  return [...new Set(words.map(word => String(decodeCodeWord(word))))];
}

function projectedInstructionSequence(local: State, program: CodeWord[]) {
  const stages: { effect: string; repeats: number }[] = [];
  for (const word of program) {
    const code = String(decodeCodeWord(word)), measured = local.effects[code];
    const effect = measured ? describeEffect(measured) : local.wait?.word === code ? 'wait for one stage' : null;
    if (!effect) return null;
    const previous = stages.at(-1);
    if (previous?.effect === effect) previous.repeats++;
    else stages.push({ effect, repeats: 1 });
  }
  return stages.map(({ effect, repeats }) => repeats === 1 ? effect : `${effect} ${repeats} times`).join(', then ');
}

type DemonstratorTest = { example: CodeExample; index: number; rows: NativeRows; mainUntried: boolean };

function pendingDemonstratorEffect(local: State, example: CodeExample, rows: NativeRows) {
  const visible = codeBits(rows, local.scene, example.columns);
  const words = visible ? distinctInstructions(visible) : [];
  const unknown = unknownEffects(local, words);
  const width = example.columns[0]!.length;
  if (unknown.length === 1) return `Its instruction with ${switchPattern(unknown[0]!, width)} needs a measured effect.`;
  if (unknown.length > 1) return `It contains ${unknown.length} switch patterns whose effects are still open, including the one with ${switchPattern(unknown[0]!, width)}.`;
  if (words.length === 1 && (Object.hasOwn(local.effects, words[0]!) || local.wait?.word === words[0])) {
    return `At rest it shows ${switchPattern(words[0]!, width)}, a pattern measured earlier. Check which instruction this separate control actually runs.`;
  }
  return 'Check what this separate control actually runs.';
}

function programMeasurement(local: State, program: CodeWord[], evidence: string[], command: NativeCommand, start: Pose,
  demonstration?: DemonstratorTest) {
  if (demonstration) {
    const { example, index, rows, mainUntried } = demonstration;
    const visible = codeBits(rows, local.scene, example.columns);
    const words = visible ? distinctInstructions(visible) : [];
    const alternatives = (local.scene.examples ?? []).flatMap((candidate, candidateIndex) =>
      candidateIndex <= index || local.examplesTried?.includes(candidateIndex) ? [] : [{
        id: `Run demonstrator ${candidateIndex + 1}`, applicability: 'applicable', result: 'lower_priority',
        reason: `This untried example comes later in the visible order. ${pendingDemonstratorEffect(local, candidate, rows)}`,
      }]).slice(0, 3);
    if (mainUntried) alternatives.push({ id: 'Run the current main program', applicability: 'applicable', result: 'lower_priority',
      reason: 'SIC tests a separate demonstrator first so it can measure an instruction while keeping the main piece and its switches available.' });
    return {
      purpose: `Run demonstrator ${index + 1} to measure its instructions`,
      why: `Demonstrator ${index + 1} is the first untried example in the visible order. ${pendingDemonstratorEffect(local, example, rows)}`,
      expected: 'Compare the example piece before and after each highlighted instruction. Check that the main piece and its settings stay fixed.',
      evidence,
      choice: codeDemonstrationChoice({ phase: 'demonstrator', columns: example.columns.length, program: words,
        unknown: unknownEffects(local, words), exampleIndex: index, mainUntried,
        untriedExamples: (local.scene.examples ?? []).flatMap((_, i) => local.examplesTried?.includes(i) ? [] : [i]) },
        evidence, { command, scene: local.scene, start, rows }),
      ...(alternatives.length ? { alternatives } : {}),
    };
  }
  const unknown = unknownEffects(local, distinctInstructions(program));
  const identifies = unknown.length === 1
    ? `The effect of the instruction with ${switchPattern(unknown[0]!, local.scene.columns[0]!.length)} is still open.`
    : unknown.length > 1 ? `The effects of ${unknown.length} setting patterns are still open.` : '';
  const { columns, button_box: runControl } = local.scene;
  const firstColumn = columns[0]!;
  return {
    why: `The marks are grouped into ${columns.length} columns. SIC presses the larger control below them at ${boardPixelLocation(...center(runControl))} to measure what the current sequence does before editing it. ${identifies}`.trim(),
    expected: 'Watch the piece as each column is highlighted. A stage can move it, change its shape or keep it in place.',
    evidence,
    choice: codeRouteStepChoice({ phase: 'measure', columns: columns.length,
      program: program.map(word => String(decodeCodeWord(word))), unknown }, evidence,
      { scene: local.scene, command: local.scene.execute }),
    boardFocus: [{ label: 'First column of settings', box: encloseReturnRegions(firstColumn[0]!, firstColumn.slice(1)) },
      { label: 'Larger control below the columns', box: runControl }],
    retainDecisionBoard: true,
  };
}

function programExplanation(local: State, wanted: CodeWord[] | null, restart: NativePoint | undefined,
  column: number, bit: number, program: CodeWord[], evidence: string[], command: NativeCommand, start: Pose,
  demonstration?: DemonstratorTest, projected = false, routeSelection?: CodeProgramFacts['routeSelection']) {
  if (demonstration || !wanted) return programMeasurement(local, program, evidence, command, start, demonstration);
  const context = { scene: local.scene, start, command, wait: local.wait };
  const destination = restart ? 'the marked continuation tile' : local.scene.goalPose ? 'the receptacle with matching size, orientation and color' : 'the visible target';
  const timing = local.hazard ? ' The route also avoids the cells blocked at the measured stages.' : '';
  const common: Omit<CodeProgramFacts, 'phase'> = { columns: local.scene.columns.length,
    program: program.map(word => String(decodeCodeWord(word))), wanted: wanted.map(word => String(decodeCodeWord(word))),
    unknown: unknownEffects(local, distinctInstructions(wanted)), target: local.scene.goal, restart, projected, routeSelection,
    effects: distinctInstructions(wanted).flatMap(word => local.effects[word] ? [{ word, ...local.effects[word]! }] : []),
    ...(local.scene.goalPose ? { goalPose: { scale: local.scene.goalPose.scale, rotation: local.scene.goalPose.rotation, hue: local.scene.goalPose.hue } } : {}),
    ...(local.hazard ? { hazard: local.hazard } : {}) };
  if (column >= 0) {
    const word = String(decodeCodeWord(wanted[column]!));
    const effect = local.effects[word];
    const operation = effect ? describeEffect(effect) : local.wait?.word === word ? 'wait for one stage' : 'produce the measured effect';
    const width = local.scene.columns[0]!.length;
    const otherEdits = wanted.flatMap((desired, index) => {
      const differences = decodeCodeWord(desired) ^ decodeCodeWord(program[index]!);
      return local.scene.columns[index]!.flatMap((_, switchIndex) => {
        const changed = differences & (1n << BigInt(width - switchIndex - 1));
        if (!changed || index === column && switchIndex === bit) return [];
        return [{ id: `Edit setting ${switchIndex + 1} in instruction ${index + 1}`, applicability: 'applicable', result: 'lower_priority',
          reason: 'This setting also needs to change. SIC edits in instruction order, starting at the top of each instruction.' }];
      });
    });
    const count = otherEdits.length + 1;
    const targetPattern = switchPattern(word, width);
    const next = (BigInt(word) & (1n << BigInt(width - bit - 1))) !== 0n ? 'on' : 'off';
    const selected = local.scene.columns[column]![bit]!;
    return { why: `Instruction ${column + 1} needs ${targetPattern} to ${operation} on the route to ${destination}. `
        + `The first difference is at ${boardPixelLocation(...center(selected))}. This setting is ${next === 'on' ? 'off' : 'on'}.${timing}`,
      expected: `Setting ${bit + 1} from the top turns ${next} in instruction ${column + 1}. The other settings and the piece stay in place.`,
      evidence, ...(effect?.ref || local.wait?.word === word ? { primaryEvidence: effect?.ref ?? local.wait?.ref } : {}),
      choice: codeRouteStepChoice({ ...common, phase: 'edit', column, bit, remainingEdits: count,
        nextOn: next === 'on', selected: center(selected), effect, waiting: local.wait?.word === word }, evidence, context),
      boardFocus: [{ label: 'Setting to change', box: selected }],
      retainDecisionBoard: true,
      alternatives: [...otherEdits.slice(0, 3), { id: 'Run the current main program', applicability: 'inapplicable', result: 'skipped',
        reason: `The current program needs ${count} ${count === 1 ? 'edit' : 'edits'} to match the measured route. SIC makes them before testing the route.` }],
    };
  }
  const sequence = projectedInstructionSequence(local, wanted);
  const forecast = sequence ? `The piece should ${sequence}. ` : '';
  const check = restart ? 'Check that it stays on the continuation tile after the run and that the program remains available.'
    : `Check that it reaches ${destination} and the game records completion.`;
  return {
    purpose: restart ? 'Run the program to the marked continuation tile' : 'Run the prepared route',
    why: `The switches now match the selected route. SIC runs it because the measured instructions predict a path to ${destination}.${timing}`,
    expected: forecast + check, evidence,
    choice: codeRouteStepChoice({ ...common, phase: 'run' }, evidence, context),
  };
}

function codePose(rows: NativeRows, scene: Scene): Pose | null {
  if (!scene.scaled) {
    const at = codePosition(rows, scene);
    return at ? { at, scale: 1 } : null;
  }
  const { origin: [left, top], shape: [width, height], size, hue, mask } = scene;
  const poses = geometricComponents(rows).flatMap(part => {
    const [x, y, r, b] = part.bbox, side = r - x + 1, scale = side / size;
    if ((scene.goalPose ? scene.floor.includes(part.color) : part.color !== hue) || side !== b - y + 1 || x < left || y < top
      || r >= left + width * size || b >= top + height * size || (x - left) % size || (y - top) % size) return [];
    const normalized = normalizeCodeMask(part.mask, scale);
    if (!normalized) return [];
    const rotation = scene.goalPose ? codeMaskRotation(mask, normalized, size) : null;
    if (scene.goalPose ? rotation == null : !same(normalized, mask)) return [];
    return [{ at: [(x - left) / size, (y - top) / size] as NativePoint, scale, ...(rotation == null ? {} : { rotation, hue: part.color }) }];
  });
  return poses.length === 1 ? poses[0]! : null;
}

function programPaths(scene: Scene, start: Pose, words: CodeWord[], effects: State['effects'], timing?: ProgramTiming) {
  const cost = (a: bigint, b: bigint) => (a ^ b).toString(2).replaceAll('0', '').length;
  const allowed = new Set(scene.allowed.map(point => point.join(',')));
  const goal = scene.goalPose;
  const masks = goal ? [0, 1, 2, 3].map(turn => new Set(rotatedCodeMask(scene.mask, scene.size, turn).map(point => point.join(',')))) : null;
  function fits({ at: [x, y], scale, rotation }: Pose) {
    if (scale < 1) return false;
    for (let dy = 0; dy < scale; dy++) for (let dx = 0; dx < scale; dx++) {
      if (!allowed.has(`${x + dx},${y + dy}`)) return false;
    }
    if (!goal || rotation === undefined || !masks) return true;
    return !goal.notch.some(([u, v]) => {
      const row = Math.floor(((goal.at[1] - y) * scene.size + v) / scale);
      const col = Math.floor(((goal.at[0] - x) * scene.size + u) / scale);
      return masks[rotation]!.has(`${col},${row}`);
    });
  }
  type Partial = Pose & { words: CodeWord[]; edits: number };
  let reachable: Partial[] = [{ ...start, words: [], edits: 0 }];
  const { wait, hazard } = timing ?? {};
  const blocked = new Map(hazard?.steps.map(step => [step.instruction, new Set(step.cells.map(cell => cell.join(',')))]));
  const operators = wait ? { ...effects, [wait.word]: { motion: [0, 0], ref: wait.ref } as Effect } : effects;
  for (const [instruction, word] of words.entries()) {
    const next = new Map<string, Partial>();
    for (const path of reachable) for (const [value, { motion, resize, fromScales, turn, fromRotations, hue }] of Object.entries(operators)) {
      // A consistent turn from several orientations supports a relative rotation.
      if (fromScales && !fromScales.includes(path.scale)
        || fromRotations?.length === 1 && !fromRotations.includes(path.rotation!)) continue;
      const at: NativePoint = [path.at[0] + motion[0], path.at[1] + motion[1]], scale = path.scale + (resize ?? 0);
      const projected: Pose = { at, scale, ...(goal ? { rotation: (path.rotation! + (turn ?? 0)) % 4, hue: hue ?? path.hue! } : {}) };
      const stationary = scale === path.scale && same(at, path.at) && projected.rotation === path.rotation && projected.hue === path.hue;
      if (stationary && value !== wait?.word || blocked.get(instruction)?.has(at.join(',')) || !fits(projected)) continue;
      const edits = path.edits + cost(decodeCodeWord(word), BigInt(value)), key = [...at, scale, projected.rotation, projected.hue].join(',');
      if ((next.get(key)?.edits ?? Infinity) > edits) next.set(key, { ...projected, edits, words: [...path.words, encodeCodeWord(BigInt(value))] });
    }
    reachable = [...next.values()];
  }
  return reachable;
}

function programFor(scene: Scene, start: Pose, words: CodeWord[], effects: State['effects'], timing?: ProgramTiming): CodeWord[] | null {
  return programPaths(scene, start, words, effects, timing).find(path => atProgramTarget(scene, path))?.words ?? null;
}

function programViaRestart(scene: Scene, start: Pose, words: CodeWord[], effects: State['effects'], refused: readonly string[], timing?: ProgramTiming) {
  const restarts = scene.restarts?.filter(point => !refused.includes(point.join(',')));
  if (!restarts?.length || restarts.length > 12 || scene.goalPose || start.scale !== 1) return null;
  const motion = Object.fromEntries(Object.entries(effects).filter(([, effect]) => !effect.resize && !effect.turn && effect.hue === undefined));
  const distances = new Map([[scene.goal.join(','), 0]]);
  const edges = restarts.map(at => ({ key: at.join(','), paths: programPaths(scene, { at, scale: 1 }, words, motion, timing) }));
  for (let distance = 1; distance <= restarts.length; distance++) {
    for (const node of edges) {
      if (!distances.has(node.key) && node.paths.some(path => distances.get(path.at.join(',')) === distance - 1)) {
        distances.set(node.key, distance);
      }
    }
  }
  const path = programPaths(scene, start, words, motion, timing).filter(path => !same(path.at, start.at) && distances.has(path.at.join(',')))
    .sort((a, b) => distances.get(a.at.join(','))! - distances.get(b.at.join(','))! || a.edits - b.edits)[0];
  return path ? { words: path.words, remainingRuns: distances.get(path.at.join(','))! + 1, edits: path.edits,
    ...(same(path.at, scene.goal) ? {} : { restart: path.at }) } : null;
}

function observedInstructions(proposal: Proposal, frames: readonly NativeRows[]) {
  const { local: { scene }, program, start } = proposal;
  const ends = new Map<number, Pose>();
  const phases = new Map<number, NativeRows>();
  for (const frame of frames) {
    const position = codePose(frame, scene);
    const emphasis = scene.columns.map(column => {
      const [l, t, r] = column[0]!, bottom = column.at(-1)![3];
      return projection(frame, [l - 1, t - 1, r + 1, bottom + 1]).flat().filter(pixel => pixel === scene.button_hue).length;
    });
    const highest = Math.max(...emphasis);
    if (highest > 0 && emphasis.filter(value => value === highest).length === 1) {
      const index = emphasis.indexOf(highest);
      phases.set(index, frame);
      if (position) ends.set(index, position);
    }
  }
  const movements = program.flatMap((word, index) => {
    const end = ends.get(index), begin = index ? ends.get(index - 1) : start;
    if (!end || !begin) return [];
    const motion: NativePoint = [end.at[0] - begin.at[0], end.at[1] - begin.at[1]];
    const effect = codeInstructionEffect(motion, begin, end, scene.scaled ?? false);
    return effect ? [{ word: String(decodeCodeWord(word)), ...effect }] : [];
  });
  const blank = program.length > 1 && program.every(word => decodeCodeWord(word) === 0n);
  const wait = blank && ends.size === program.length && [...ends.values()].every(pose => same(pose, start));
  return { movements, wait, phases, ends };
}

export function createSicVerifyProgramConfiguration(family = verifyProgramConfigurationId): NativeFamily<Proposal> {
  const learns = family === learnProgramConfigurationId;
  let state: State | null = null;
  let decide: NativeProgramHandle | undefined;
  return {
    id: family,
    async attachPrograms(registry) {
      decide = await registry.registerProgram(choosePreparedConfiguration, {}, await preparedConfigurationModule());
    },
    async propose(observation, rows, _inputs, remaining, execution) {
      if (remaining < 1 || !observation.available_action_refs.includes('ACTION6')) return null;
      const prior = state?.epoch === observation.level_epoch ? state : null;
      if (prior?.stopped || (prior?.count ?? 0) >= 48) return null;
      const adoption = learns && !prior ? await execution?.readPriorClickScene?.((before, original, action) => {
        const scene = findScene(original, before);
        if (!scene) return null;
        const from = codeBits(before, scene), to = codeBits(rows, scene), pose = codePose(before, scene);
        if (!from || !to || !pose || !same(pose, codePose(rows, scene))) return null;
        const column = from.findIndex((word, index) => !same(word, to[index]));
        if (column < 0 || to.some((word, index) => index !== column && !same(word, from[index]))) return null;
        const difference = decodeCodeWord(from[column]!) ^ decodeCodeWord(to[column]!);
        const bit = scene.columns[column]!.findIndex((_, i, bits) => difference === 1n << BigInt(bits.length - i - 1));
        const bounds = scene.columns[column]![bit];
        if (!bounds) return null;
        const [l, t, r, b] = bounds, { x, y } = action.data;
        return x! >= l && x! <= r && y! >= t && y! <= b ? scene : null;
      }) : null;
      if (learns && !prior && (!adoption || adoption.afterRef !== observation.observation_ref || adoption.levelEpoch !== observation.level_epoch)) return null;
      const lattice = state?.epoch === observation.level_epoch - 1 ? state.scene : undefined;
      const scene = prior?.scene ?? adoption?.scene ?? findScene(observation, rows, lattice);
      if (!scene || scene.columns.length > 12 || scene.columns[0]!.length > 24) return null;
      const local: State = prior ?? { scene, epoch: observation.level_epoch, effects: {}, rejected: [], runs: [], count: 0, stopped: false,
        ...(adoption ? { editRef: adoption.afterRef } : {}) };
      const program = codeBits(rows, scene), start = codePose(rows, scene);
      if (!program || !start) return null;
      const timing = local.hazard ? { hazard: local.hazard } : undefined;
      let direct = programFor(scene, start, program, local.effects, timing);
      let staged = direct ? null : programViaRestart(scene, start, program, local.effects, local.refusedRestarts ?? [], timing);
      if (!direct && !staged && local.wait) {
        const timedWait = { ...timing, wait: local.wait };
        direct = programFor(scene, start, program, local.effects, timedWait);
        if (!direct) staged = programViaRestart(scene, start, program, local.effects, local.refusedRestarts ?? [], timedWait);
      }
      const wanted = direct ?? staged?.words ?? null, restart = staged?.restart;
      const routeSelection: CodeProgramFacts['routeSelection'] = wanted ? direct
        ? { kind: 'fewest_edits', edits: wanted.reduce<number>((total, word, i) => total
          + (decodeCodeWord(word) ^ decodeCodeWord(program[i]!)).toString(2).replaceAll('0', '').length, 0) }
        : { kind: 'fewest_runs_then_edits', edits: staged!.edits, remainingRuns: staged!.remainingRuns } : undefined;
      const column = wanted ? program.findIndex((word, index) => !same(word, wanted[index])) : -1;
      const change = wanted && column >= 0 ? decodeCodeWord(program[column]!) ^ decodeCodeWord(wanted[column]!) : 0n;
      const weights = scene.columns[0]!.map((_, i, bits) => 1n << BigInt(bits.length - i - 1));
      const bit = weights.findIndex(weight => (change & weight) !== 0n);
      const run = JSON.stringify([scene.scaled ? start : start.at, program]);
      const untried = !local.runs.includes(run), editable = column !== -1 && bit !== -1;
      const ref = observation.observation_ref;
      const evidence: [string, ...string[]] = [ref, ...new Set([...Object.values(local.effects).map(effect => effect.ref),
        ...(local.wait ? [local.wait.ref] : []),
        ...(local.hazard ? [local.hazard.ref] : []),
        ...(local.editRef ? [local.editRef] : [])])];
      const exampleIndex = wanted ? -1 : scene.examples?.findIndex((_, index) => !local.examplesTried?.includes(index)) ?? -1;
      const example = scene.examples?.[exampleIndex];
      const ready = untried && !!wanted && column === -1, canObserve = !wanted && (untried || !!example);
      const phase = ready ? 'execute_verified_program' : editable ? 'edit_program_step' : canObserve ? 'observe_program_trace' : null;
      if (!phase) return null;
      const reuseEdit = editable && !!local.editRef;
      const mode = execution?.reasoningMode ?? (wanted ? 'solving' : 'exploration');
      const facts = preparedConfigurationFacts(mode, { readyWithKnownApplication: ready, pendingWithKnownEdit: reuseEdit,
        pendingWithUntestedEdit: editable && !reuseEdit, needsApplicationObservation: canObserve });
      const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
      const strategy = ready || reuseEdit ? 'P02' : 'P05';
      if (decision?.result !== strategy) return null;
      const label = wanted && local.hazard ? restart
        ? 'Time the crossing and retain the position on a marked tile'
        : 'Schedule the program around the observed hazard'
        : example ? scene.goalPose ? 'Measure the highlighted instruction in the separate demonstrator'
        : 'Compare the highlighted instruction with motion in the separate demonstrator'
        : restart ? editable ? 'Edit the program to reach a marked continuation tile'
          : 'Run the program and check whether the marked tile retains the new position' : codeRouteStrategies[phase];
      const command = editable ? scene.bit_commands[column]![bit]! : example?.command ?? scene.execute;
      const parent = 'G_official_completion';
      const goal = { kind: 'program_motion_to_visible_target', scope: ref.split(':revision:', 1)[0]!, subjects: ['program_and_moving_piece'],
        parentObjective: parent, satisfactionContract: 'observe_official_progress_after_program_execution' };
      const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence };
      const id = `code-route:${need.id}`, actions = [command];
      const edit = editable ? program.map((word, index) => index === column ? encodeCodeWord(decodeCodeWord(word) ^ weights[bit]!) : word) : null;
      const addressed = editable ? scene.columns[column]![bit]! : example?.box ?? scene.button_box;
      const pointBinding = await ObservedInputDomain.makeLocusWitness(observation, rows, [command.data.x!, command.data.y!], { reason: label, evidence });
      const steps = [{ action: command, expected_after: edit, point_binding: pointBinding,
        resolutionExplanation: programExplanation(local, wanted, restart, column, bit, program, evidence, command, start,
          example ? { example, index: exampleIndex, rows, mainUntried: untried } : undefined, false, routeSelection) }];
      const edits: ProgramLeg[] = [{ program, edit, run, ...(restart && !edit ? { restart } : {}) }];
      if (reuseEdit && edit && wanted) {
        let current = edit;
        while (edits.length < Math.min(remaining, maximumCommittedActions, 48 - local.count)) {
          const column = wanted.findIndex((word, index) => !same(word, current[index]));
          const run = JSON.stringify([scene.scaled ? start : start.at, current]);
          if (column < 0 && local.runs.includes(run)) break;
          const delta = column >= 0 ? decodeCodeWord(current[column]!) ^ decodeCodeWord(wanted[column]!) : 0n;
          const bit = weights.findIndex(weight => (delta & weight) !== 0n);
          if (column >= 0 && bit < 0) break;
          const command = column >= 0 ? scene.bit_commands[column]![bit]! : scene.execute;
          const next = column >= 0 ? current.map((word, i) => i === column ? encodeCodeWord(decodeCodeWord(word) ^ weights[bit]!) : word) : null;
          const witness = await ObservedInputDomain.makeLocusWitness(observation, rows, [command.data.x!, command.data.y!], { reason: label, evidence });
          edits.push({ program: current, edit: next, run, ...(restart && !next ? { restart } : {}) });
          steps.push({ action: command, expected_after: next, point_binding: witness,
            resolutionExplanation: programExplanation(local, wanted, restart, column, bit, current, evidence, command, start, undefined, true, routeSelection) });
          actions.push(command);
          if (!next) break;
          current = next;
        }
      }
      return { status: 'proposed', kind: family, actions, local, program, start, edit, run, needId: need.id,
        ...(restart && !edit ? { restart } : {}),
        ...(example ? { example: exampleIndex } : {}),
        ...(edits.length > 1 ? { edits } : {}), steps,
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true,
          situation: facts },
        sicSituationCard: { strategy, need: scene.goalPose ? 'Match the receptacle position, size, orientation and color'
          : 'Build a program that moves the piece to its target', mode,
          situation: label, agenda: [], evidence, triggerCard: decision.receipt.workflow,
          actor: cell(start.at, scene, start.scale), target: scene.goalPose?.box ?? cell(restart ?? scene.goal, scene),
          ...(restart ? { finalTarget: cell(scene.goal, scene) } : {}),
          addressed, ...(example ? { demonstration: example.stage } : {}) },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${parent}`] }],
        sicLocalDecision: { strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, packet, observation) {
      const leg = proposal.edits?.[index], { scene } = proposal.local;
      const admitted = index === 0 ? proposal.binding?.observation_ref === observation.observation_ref
        : !!leg && proposal.local.epoch === observation.level_epoch && same(leg.program, codeBits(packet.frame_rows, scene))
          && same(proposal.start, codePose(packet.frame_rows, scene));
      return { admitted, reason: admitted ? 'current_program_bound' : 'current_program_changed' };
    },
    after(proposal, index, before, after, first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true,
        reason: 'official_boundary', sic_need: { id: proposal.needId, status: 'satisfied' } };
      if (proposal.example !== undefined) {
        const matched = realProgramUnchanged(proposal, second);
        return { matched, seal_prefix: true, reason: 'verify_demonstration_preserves_real_program',
          observed: matched ? 'The main program and piece kept their original state.' : 'The demonstration also changed the main program or piece, so its effect was not isolated.' };
      }
      const leg = proposal.edits?.[index] ?? proposal;
      if (leg.restart) {
        const matched = same(codePose(second, proposal.local.scene)?.at, leg.restart)
          && same(codeBits(second, proposal.local.scene), leg.program);
        return { matched, seal_prefix: true, reason: matched ? 'program_left_a_retained_start' : 'program_did_not_retain_marked_start' };
      }
      const matched = leg.edit ? editMatches({ ...proposal, edit: leg.edit }, second) : null;
      const scene = proposal.local.scene, setting = matched && programSetting(scene, proposal.actions[index]!);
      const edit = setting && same(codeBits(first, scene), leg.program) && same(codePose(first, scene), proposal.start)
        ? programReturn(before, after, 'edit', { point: center(setting), values: scene.values,
          actor: cell(proposal.start.at, scene, proposal.start.scale) }) : {};
      return { matched, ...edit, seal_prefix: !matched || index + 1 >= proposal.actions.length, reason: matched === null ? 'observe_program_trace'
        : matched ? 'program_edit_observed' : 'program_edit_contradicted',
        ...(matched === null ? {} : { observed: matched ? describeProgramEdit(proposal.local.scene, proposal.actions[index]!, first, second)
          : 'The displayed settings or the piece differed from the projection. SIC stopped editing the remaining instructions.' }) };
    },
    record(before, after, _command, first, second, proposal, index, frames) {
      const leg = proposal.edits?.[index] ?? proposal;
      let completion: { resolutionCompletion: NonNullable<ReturnType<typeof observedCompletionFrame>>; reviewEvidence: string } | undefined;
      let finding = {};
      const { scene } = proposal.local;
      const runFacts = () => ({ point: center(scene.button_box), origin: scene.origin, size: scene.size, start: proposal.start.at,
        program: leg.program.map(word => String(decodeCodeWord(word))) });
      if (after.levels_completed > before.levels_completed && !leg.edit && proposal.example === undefined) {
        const bounds = encloseReturnRegions(cell(proposal.start.at, scene, proposal.start.scale),
          [scene.goalPose?.box ?? cell(scene.goal, scene)]);
        const proof = observedCompletionFrame(frames, bounds, frame => {
          const pose = codePose(frame, scene);
          return !!pose && atProgramTarget(scene, pose);
        });
        if (proof && !scene.scaled && proposal.start.scale === 1 && same(codeBits(first, scene), leg.program)
          && !targetPatternVisible(first, scene)) finding = programReturn(before, after, 'arrival',
            { ...runFacts(), target: scene.goal, frame: proof.frameIndex + 1, ink: scene.hue, mask: scene.mask });
        if (proof) completion = { resolutionCompletion: proof, reviewEvidence: scene.goalPose
          ? 'The piece is visible in the receptacle with matching size, orientation and color.'
          : 'The animation shows the moving piece at the program’s target square.' };
        else if (!targetPatternVisible(first, scene)) {
          const match = observedCompletionFrame(frames, bounds,
            frame => targetPatternVisible(frame, scene) && same(codeBits(frame, scene), leg.program));
          if (match) completion = { resolutionCompletion: match,
            reviewEvidence: 'The target displays the piece’s measured pattern in the animation. The exact path of the piece in that return is still open.' };
        }
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [], ...completion, ...finding };
      const local = (index > 0 && state?.epoch === before.level_epoch ? state : null) ?? proposal.local;
      const { edit, run } = leg;
      if (edit) {
        const confirmed = editMatches({ ...proposal, edit }, second);
        state = { ...local, stopped: !confirmed, count: local.count + 1, ...(confirmed ? { editRef: after.observation_ref } : {}) };
        const setting = confirmed && programSetting(local.scene, proposal.actions[index]!);
        const animation = setting && observedTrackedRegions(frames ?? [], second, [
          { label: 'Setting changed by the click', box: setting },
          { label: 'Piece that stayed in place', box: cell(proposal.start.at, local.scene, proposal.start.scale) },
        ]);
        return { events: [], ...(animation ? { resolutionAnimation: animation } : {}) };
      }
      const effects = { ...local.effects }, rejected = new Set(local.rejected);
      const example = proposal.example === undefined ? undefined : local.scene.examples?.[proposal.example];
      const isolated = !example || realProgramUnchanged(proposal, second) && frames.every(frame => realProgramUnchanged(proposal, frame));
      const trace = example ? null : observedInstructions({ ...proposal, program: leg.program, local }, frames);
      const demonstration = example && isolated ? readDemonstration(local.scene, example, frames) : [];
      const observed = trace?.movements ?? demonstration;
      for (const { word, motion, resize, fromScale, turn, fromRotation, hue } of observed) {
        if (rejected.has(word)) continue;
        const previous = effects[word];
        if (previous && (!same(previous.motion, motion) || (previous.resize ?? 0) !== (resize ?? 0)
          || previous.turn !== turn || previous.hue !== hue)) {
          rejected.add(word);
          delete effects[word];
        } else effects[word] = { motion, ref: after.observation_ref,
          ...(fromScale !== undefined ? { resize, fromScales: [...new Set([...(previous?.fromScales ?? []), fromScale])] } : {}),
          ...(fromRotation !== undefined ? { turn, fromRotations: [...new Set([...(previous?.fromRotations ?? []), fromRotation])] } : {}),
          ...(hue !== undefined ? { hue } : {}) };
      }
      const history = proposal.example === undefined ? { runs: [...local.runs, run] }
        : { examplesTried: [...local.examplesTried ?? [], proposal.example] };
      const retained = leg.restart && same(codePose(second, local.scene)?.at, leg.restart) && same(codeBits(second, local.scene), leg.program);
      if (trace && !local.scene.scaled && proposal.start.scale === 1 && same(codeBits(first, scene), leg.program)
        && same(codePose(first, scene), proposal.start)) {
        if (retained) finding = programReturn(before, after, 'retained', { ...runFacts(), end: leg.restart });
        if (trace.wait) finding = programReturn(before, after, 'wait', { ...runFacts(), stages: trace.ends.size });
      }
      const wait = trace?.wait ? { word: String(decodeCodeWord(leg.program[0]!)), ref: after.observation_ref } : local.wait;
      state = { ...local, effects, rejected: [...rejected], ...history, count: local.count + 1,
        ...(leg.restart && !retained ? { refusedRestarts: [...local.refusedRestarts ?? [], leg.restart.join(',')] } : {}) };
      if (wait && !Object.hasOwn(effects, wait.word)) state.wait = wait;
      else delete state.wait;
      if (trace && !local.scene.scaled && proposal.start.scale === 1
        && same(codePose(second, local.scene), proposal.start) && same(codeBits(second, local.scene), leg.program)) {
        const interrupted = leg.program.findIndex((_, step) =>
          trace.phases.has(step) && !trace.ends.has(step) && (step === 0 || trace.ends.has(step - 1)));
        const begin = interrupted === 0 ? proposal.start : trace.ends.get(interrupted - 1);
        const word = leg.program[interrupted];
        const motion = word === undefined ? undefined : effects[String(decodeCodeWord(word))]?.motion;
        if (begin && motion) {
          const landing: NativePoint = [begin.at[0] + motion[0], begin.at[1] + motion[1]];
          const hazard = observeProgramHazard(first, trace.phases, interrupted, landing, local.scene, after.observation_ref);
          if (hazard) {
            state.hazard = hazard;
            if (same(codeBits(first, scene), leg.program) && same(codePose(first, scene), proposal.start)) {
              const positions = leg.program.slice(0, interrupted).map((_, i) => trace.ends.get(i)?.at);
              if (positions.every(Boolean)) finding = programReturn(before, after, 'interrupted',
                { ...runFacts(), positions, landing, hazard, returned: proposal.start.at });
            }
          }
        }
      }
      if (example && !isolated) return { events: [],
        reviewEvidence: 'The main program or piece changed during the demonstration. This return could not isolate the effect.' };
      const lastStage = demonstration.at(-1);
      if (example && lastStage) {
        const effects = demonstration.map(effect => describeEffect(effect));
        const description = effects.length > 1 && effects.every(effect => effect === effects[0])
          ? `The example piece responds to ${effects.length} instructions in the same way. Each makes it ${effects[0]}.`
          : `SIC observed the example piece ${effects.slice(0, 3).join(', then ')}.`;
        const width = example.columns[0]!.length, resting = codeBits(first, local.scene, example.columns);
        const changed = resting?.[lastStage.instruction - 1];
        const shown = `Highlighted instruction ${lastStage.instruction} shows ${switchPattern(lastStage.word, width)}.`;
        const difference = changed !== undefined && String(decodeCodeWord(changed)) !== lastStage.word
          ? ` Before the run, the same column showed ${switchPattern(String(decodeCodeWord(changed)), width)}.` : '';
        return { events: [],
          reviewEvidence: `${shown}${difference} ${description}`,
          resolutionAnimation: { frameIndex: lastStage.frameIndex, bounds: encloseReturnRegions(example.stage, example.columns.flat()) } };
      }
      if (example) return { events: [],
        reviewEvidence: 'The example ran in isolation. The visible highlights and piece positions did not establish an instruction effect.' };
      const measured = observed.slice(0, 3).map(effect => describeEffect(effect));
      return { events: [], ...finding, ...(completion ?? (retained ? { reviewEvidence: 'The program left the piece on the marked tile, which is now the next starting position.' }
        : measured.length ? { reviewEvidence: `SIC measured these instruction effects in order: ${measured.join(', then ')}.` }
        : trace?.wait ? { reviewEvidence: 'The piece stayed in place through each highlighted stage.' } : {})) };
    },
    state: () => ({ state }),
    restore(value: NativeRecord) { state = structuredClone(value.state as State | null); },
  };
}

function findScene(observation: NativeObservation, rows: NativeRows, lattice?: CodeLattice) {
  const clicks = observation.entities.map(entity => {
    const [x, y] = center(entity.bbox);
    return { action_ref: 'ACTION6', data: { x, y } };
  });
  const scene = (measureCodeScene(observation, rows, clicks) ?? measureCodeScene(observation, rows, clicks, true, true)
    ?? (lattice && (measureCodeScene(observation, rows, clicks, false, false, lattice)
      ?? measureCodeScene(observation, rows, clicks, true, true, lattice)))) as Scene | null | undefined;
  return scene?.examples?.length ? { ...scene, examples: bindExamples(scene.examples, scene, observation) } : scene;
}

function editMatches({ local: { scene }, edit, start }: Proposal, rows: NativeRows) {
  return same(edit, codeBits(rows, scene)) && same(start, codePose(rows, scene));
}

function realProgramUnchanged({ local: { scene }, program, start }: Proposal, rows: NativeRows) {
  return same(program, codeBits(rows, scene)) && same(start, codePose(rows, scene));
}
