import { locatedGlyphEditingChoice, retainGlyphReturn } from './glyph-editing-clarity.ts';
import { measureWordScene, wordFocus, wordGlyphs, wordVisitPlan, type WordRecord, type WordRuleUse, type WordState } from '../logos-engine/v6-word-interface.ts';
import type { NativeBoardFocus, NativeBox, NativeCommand, NativeExecution, NativeFamily, NativeObservation, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { maximumCommittedActions } from './plan-step.ts';
import { observedCommandLabel } from './public-command-label.ts';
import { sicNeedId } from './need-identity.ts';
import { chooseLanding, landingModule } from './highlighted-route-card.ts';
import { observedCompletionFrame, observedTrackedRegions } from './completion-evidence.ts';
import { measureRuleSynthesis, readRuleSymbols, readRuleSynthesis, synthesizeRuleAssignments } from './rule-synthesis.ts';
import { acquireRuleEdit, chooseRuleEdits, projectRuleEdit, type RuleEditChoice, type RuleEditor } from './rule-editing-plan.ts';

export const glyphEditingId = 'sic_glyph_editing';
export const verifySequenceEditsId = 'sic_verify_sequence_edits';
export const glyphEditingStrategies = {
  test_glyph_command: 'Test a command for local symbol editing or cursor movement',
  apply_glyph_route: 'Follow the measured edits toward the required symbol sequence',
  P05: 'Test a command for local symbol editing or cursor movement',
  P07: 'Follow the measured edits toward the required symbol sequence',
} as const;
type Scene = { editable: WordRecord; source: WordRecord; cursor: WordRecord[]; ink: number; target: string[]; rule_count: number;
  translation_stages?: number; ruleBoxes?: NativeBox[]; derivation?: WordRuleUse[][] };
type Edit = [before: string, after: string];
type State = { epoch: number; scene: Scene; edits: Record<string, Edit[]>; directions: Record<string, number>;
  tried: string[]; blocked: string[]; count: number; evidence: string[] };
type WordLeg = { action: NativeCommand; before: WordState; after: WordState };
type WordProposal = NativeProposal & { local: State; current: WordState; expected: WordState | null; needId: string;
  route?: readonly WordLeg[] };
type RuleProposal = NativeProposal & { ruleEditor: RuleEditor; current: WordState; expected: WordState | null; needId: string;
  ruleLegs: WordLeg[]; goal?: string[] };
type Proposal = WordProposal | RuleProposal;
const isRuleEdit = (proposal: Proposal): proposal is RuleProposal => Object.hasOwn(proposal, 'ruleEditor');
const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const modulo = (a: number, n: number) => (a % n + n) % n;
const trialKey = (action: string, current: WordState) => JSON.stringify([action, current]);
const symbolSlot = (index: number) => `slot ${index + 1}`;
const inputName = (action: string) => observedCommandLabel(action) ?? action;
const ruleSide = (index: number) => `rule ${Math.floor(index / 2) + 1}’s ${index % 2 === 0 ? 'input' : 'output'}`;
type GlyphEntry = { label: (index: number) => string; singular: string; plural: string; content: string };
const wordEntry: GlyphEntry = { label: symbolSlot, singular: 'slot', plural: 'slots', content: 'symbol' };
const ruleEntry: GlyphEntry = { label: ruleSide, singular: 'rule side', plural: 'rule sides', content: 'symbol pattern' };
const nextEdit = (route: readonly WordLeg[], from: number) => route.slice(from)
  .find(leg => leg.before[1] === leg.after[1] && !equal(leg.before[0], leg.after[0]));
const changedSlots = (before: readonly string[], after: readonly string[]) =>
  before.flatMap((value, index) => value !== after[index] ? [index] : []);
const range = (start: number, end: number) => end === start + 1 ? symbolSlot(start) : `slots ${start + 1}–${end}`;

function explainWordTarget(scene: Scene, index: number) {
  const accepted = scene.derivation?.at(-1)?.find(use => index >= use.outputStart && index < use.outputEnd);
  if (!accepted) return '';
  const [left, top] = accepted.box;
  const input = scene.translation_stages ? 'the intermediate sequence' : 'the fixed source sequence';
  const result = ` The rule beginning at board position (${left}, ${top}) reads ${range(accepted.inputStart, accepted.inputEnd)} of ${input} and supplies ${range(accepted.outputStart, accepted.outputEnd)} of the result.`;
  if (scene.derivation?.length !== 2) return result;
  const sources = scene.derivation[0]!.filter(use => use.outputStart < accepted.inputEnd && use.outputEnd > accepted.inputStart);
  return sources.length ? result + ` That part of the intermediate sequence comes from ${range(sources[0]!.inputStart, sources.at(-1)!.inputEnd)} of the fixed source.` : result;
}

function explainRuleProbe(choice: RuleEditChoice, focus: number, action: string) {
  const probe = choice.probe;
  if (!probe) return null;
  if (probe.scope === 'control')
    return `SIC is still learning the controls needed to build a table that turns the fixed source into the target. ${inputName(action)} is the first unmeasured command in its command order. Test it at ${ruleSide(focus)}.`;
  const tested = ruleSide(probe.side), control = inputName(probe.command);
  const purpose = probe.shortestTest
    ? `As SIC looks for a table that turns the fixed source into the target, this is the shortest route it found to an unmeasured edit. It will test ${control} at ${tested}.`
    : `To reach a table that matches the fixed example, SIC needs a change at ${tested} that it has yet to measure. It will test ${control} there.`;
  return focus === probe.side && action === probe.command ? purpose
    : `This command prepares the test at ${tested}. ${purpose}`;
}

function explainRulePattern(layout: RuleEditor['layout'], planned: readonly string[], current: readonly string[], index: number) {
  const { sides, examples, words, middleType } = layout;
  const symbols = (value: string, side: number): string[] => middleType === undefined
    ? Array<string>(sides[side]!.arity).fill(value)
    : JSON.parse(value) as string[];
  const desired = symbols(planned[index]!, index);
  const visible = symbols(current[index]!, index);
  const first = desired.findIndex((glyph, i) => glyph !== visible[i]);
  const input = index % 2 === 0;
  const glyph = first >= 0 ? desired[first]! : desired[0]!;
  const side = ruleSide(index);
  const describes = first >= 0
    ? ` Symbol ${first + 1} on ${side} still differs from the selected table.`
    : ` The pattern on ${side} already matches the selected table.`;
  const example = examples.findIndex(value => value.type === sides[index]!.type);
  const position = words[example]?.indexOf(glyph) ?? -1;
  if (position >= 0) return describes + ` The planned symbol matches ${symbolSlot(position)} of the fixed ${example === 0 ? 'source' : 'target'}.`;
  const linked = sides.findIndex((other, i) => other.type === middleType && i % 2 !== index % 2
    && symbols(planned[i]!, i).includes(glyph));
  if (linked < 0) return describes;
  const peer = ruleSide(linked);
  return describes + (input ? ` The model supplies this intermediate symbol from ${peer}.`
    : ` The model passes this intermediate symbol to ${peer}.`);
}

function explainGlyphStep(before: WordState, expected: WordState | null, goal: readonly string[] | undefined,
  label: (index: number) => string, following: WordLeg | undefined, targetReason: (index: number) => string,
  observedEditBefore = false) {
  const [word, focus] = before;
  const differences = goal?.filter((glyph, index) => word[index] !== glyph).length;
  const remaining = differences === undefined || differences === 0 ? ''
    : ` ${differences} ${differences === 1 ? 'slot still differs' : 'slots still differ'} from the target sequence.`;
  if (!expected) {
    const compared = goal && word[focus] !== goal[focus] ? ` The symbol in ${label(focus)} is one of the mismatches.` + targetReason(focus) : '';
    const reason = observedEditBefore ? `This command changed a symbol earlier. Testing ${label(focus)} can fill the remaining gap in the edit cycle.`
      : `The effect of this command on ${label(focus)} is still unmeasured in the current arrangement.`;
    return {
      ...(differences ? { purpose: 'Learn a command that helps make the editable sequence match its target' } : {}),
      why: reason + remaining + compared,
      expected: 'Check whether the cursor moves, the focused symbols change, or the display stays as it is.',
    };
  }
  if (expected[1] !== focus) {
    const destination = following?.before[1];
    const next = destination ?? expected[1];
    return { why: destination !== undefined
      ? `Move the cursor toward ${label(destination)} for the next edit.` + targetReason(destination)
      : `Move the cursor to ${label(next)} to continue checking the editable sequence.` + targetReason(next) + remaining,
      expected: `The cursor should land on ${label(expected[1])}. The symbols should stay in place.` };
  }
  const matches = goal && expected[0][focus] === goal[focus] && word[focus] !== goal[focus];
  return { why: goal ? (matches ? `This edit makes ${label(focus)} match the required pattern.`
    : `This command makes a known change at ${label(focus)} on the way to the required pattern.`) + targetReason(focus)
    : `This measured edit lets SIC reach an arrangement where another change at ${label(focus)} can be tested.`,
    expected: `Check for the predicted symbol change at ${label(focus)} while the cursor stays in place.` };
}

function describeGlyphReturn(before: WordState, observed: WordState | null, goal: readonly string[] | undefined, entry: GlyphEntry) {
  if (!observed) return 'The cursor or symbols could not be matched to the same editable area.';
  const { label, singular, plural, content } = entry;
  const changed = changedSlots(before[0], observed[0]);
  if (!changed.length) return before[1] === observed[1] ? 'The symbols and cursor stayed in place.'
    : `The cursor moved from ${label(before[1])} to ${label(observed[1])}. The symbols stayed the same.`;
  const first = changed[0]!;
  const peer = changed.length === 1 ? before[0].findIndex((value, index) => index !== first && value === observed[0][first]) : -1;
  const change = changed.length === 1
    ? `The ${content} at ${label(first)} changed.` + (peer < 0 ? '' : ` It now matches the ${content} seen at ${label(peer)} before the command.`)
    : `The symbols changed at ${changed.map(label).join(', ')}.`;
  const cursor = before[1] !== observed[1] ? `The cursor moved to ${label(observed[1])}.` : `The cursor stayed at ${label(before[1])}.`;
  const comparable = goal && goal.length === observed[0].length && goal.length === before[0].length;
  if (!comparable) {
    const unchanged = before[0].length - changed.length;
    return [change, cursor, unchanged > 0
      ? `The other ${unchanged} ${unchanged === 1 ? singular : plural} kept the same symbols.` : ''].filter(Boolean).join(' ');
  }
  const prior = changedSlots(goal, before[0]).length, remaining = changedSlots(goal, observed[0]).length;
  const fixed = changed.filter(index => goal[index] === observed[0][index]);
  const agreement = fixed.length === 1 ? `The ${content} at ${label(fixed[0]!)} now matches the plan.`
    : fixed.length > 1 ? `The new symbols at ${fixed.map(label).join(', ')} match the planned pattern.` : '';
  const comparison = remaining === 0 ? 'Every entry now matches the planned pattern.'
    : `${remaining} of ${goal.length} ${plural} still ${remaining === 1 ? 'differs' : 'differ'} from the planned pattern${prior === remaining ? ', as before' : `, compared with ${prior} before the command`}.`;
  return [change, cursor, remaining ? agreement : '', comparison].filter(Boolean).join(' ');
}

function glyphReturnAnimation(before: WordState, observed: WordState | null, frames: readonly NativeRows[],
  settled: NativeRows, region: (index: number) => NativeBoardFocus | undefined) {
  if (!observed) return undefined;
  const tracked = new Set([...changedSlots(before[0], observed[0]), before[1], observed[1]]);
  const focus = [...tracked].map(region);
  return focus.every(item => item !== undefined) ? observedTrackedRegions(frames, settled, focus) : undefined;
}

function wordSlotRegion(editable: WordRecord, cursor: readonly WordRecord[], index: number): NativeBoardFocus {
  const [left, top, , bottom] = editable.box;
  const x = left + index * editable.size;
  const box: NativeBox = [x, top, x + editable.size - 1, bottom];
  const cursorRegions: NativeBox[] = cursor.map(mark => [
    x + mark.dx, top + mark.dy, x + mark.dx + mark.width - 1, top + mark.dy + mark.height - 1,
  ]);
  return { label: symbolSlot(index), box: encloseReturnRegions(box, cursorRegions) };
}

async function verifyFinalGlyphArrangement(proposal: Proposal, index: number, first: NativeRows, frames: readonly NativeRows[]) {
  if (isRuleEdit(proposal)) {
    const { layout } = proposal.ruleEditor, goal = proposal.goal;
    const current = proposal.ruleLegs[index]?.before ?? proposal.current;
    if (!goal || equal(current[0], goal)) return undefined;
    const bounds = encloseReturnRegions(layout.examples[0].box, [layout.examples[1].box, ...layout.sides.map(side => side.box)]);
    for (const [i, frame] of frames.entries()) {
      if (!equal(await readRuleSymbols(frame, layout), goal)) continue;
      const proof = observedCompletionFrame(frames, bounds, rows => rows === frames[i]);
      if (proof) return { resolutionCompletion: proof,
        reviewEvidence: 'The winning animation shows the completed rule table alongside the unchanged source and target examples.' };
    }
    return undefined;
  }
  const { scene } = proposal.local, current = proposal.route?.[index]?.before ?? proposal.current;
  if (equal(current[0], scene.target)) return undefined;
  const fixed = [scene.source.box as NativeBox, ...(scene.ruleBoxes ?? [])];
  const bounds = encloseReturnRegions(scene.editable.box, fixed);
  for (const frame of frames) {
    const preservesExample = fixed.every(([l, t, r, b]) => {
      for (let y = t; y <= b; y++) for (let x = l; x <= r; x++) if (frame[y]?.[x] !== first[y]?.[x]) return false;
      return true;
    });
    if (!preservesExample || !equal(await wordGlyphs(frame, scene.editable, scene.ink), scene.target)) continue;
    const proof = observedCompletionFrame(frames, bounds, rows => rows === frame);
    if (proof) return { resolutionCompletion: proof,
      reviewEvidence: 'The winning animation shows the editable sequence matching the sequence derived from the fixed rules and source.' };
  }
  return undefined;
}

function projectedEdit(current: WordState, action: string, edits: ReadonlyMap<string, ReadonlyMap<string, string>>,
  directions: ReadonlyMap<string, number>): WordState | null {
  const [word, at] = current;
  const shift = directions.get(action), rewrite = edits.get(action)?.get(word[at]!);
  return shift ? [word, modulo(at + shift, word.length)] : rewrite ? [word.map((glyph, i) => i === at ? rewrite : glyph), at] : null;
}

async function read(rows: NativeRows, scene: Scene): Promise<WordState | null> {
  const at = wordFocus(rows, scene.editable, scene.cursor);
  return at === null ? null : [await wordGlyphs(rows, scene.editable, scene.ink), at];
}

function editCycleSize(edges: ReadonlyMap<string, string>, start: string) {
  const visited = new Map<string, number>();
  let node = start;
  while (edges.has(node) && !visited.has(node)) {
    visited.set(node, visited.size);
    node = edges.get(node)!;
  }
  const cycleEntry = visited.get(node);
  return cycleEntry === undefined ? 0 : visited.size - cycleEntry;
}
const closedCycle = (edges: ReadonlyMap<string, string>, start: string) => editCycleSize(edges, start) > 0;

export function createSicVerifySequenceEdits(): NativeFamily<Proposal> {
  let state: State | null = null;
  let ruleEditor: RuleEditor | null = null;
  let decide: NativeProgramHandle | undefined;
  async function proposeRules(observation: NativeObservation, rows: NativeRows, keys: readonly string[], remaining: number,
    execution?: NativeExecution): Promise<RuleProposal | null> {
    const epoch = observation.level_epoch, ref = observation.observation_ref;
    let local = ruleEditor?.epoch === epoch ? ruleEditor : null;
    if (!local) {
      const layout = await measureRuleSynthesis(observation, rows);
      if (!layout) return null;
      const current = await readRuleSynthesis(rows, layout);
      if (!current) return null;
      const composed = layout.middleType !== undefined;
      const goals = composed ? [] : synthesizeRuleAssignments(layout, current[0]);
      if (!composed && !goals.length) return null;
      const prior = state?.epoch === epoch - 1 && state.scene.editable.size === layout.sides[0]!.size
        && state.scene.ink === layout.ink ? state : null;
      const type = prior?.scene.editable.type;
      const matchesType = type !== undefined && layout.sides.some(item => item.type === type);
      const previous = composed && ruleEditor?.epoch === epoch - 1 && ruleEditor.layout.ink === layout.ink
        && ruleEditor.layout.sides[0]?.size === layout.sides[0]?.size ? ruleEditor : null;
      local = { epoch, layout, goals, edits: prior && matchesType ? { [type]: prior.edits } : {},
        directions: prior?.directions ?? {}, mutations: Object.keys(prior?.edits ?? {}).sort(),
        groups: matchesType ? [JSON.stringify([type, 1])] : [], attempted: [], evidence: prior?.evidence ?? [], count: 0 };
      if (previous) {
        local.edits = previous.edits;
        local.directions = previous.directions;
        local.mutations = previous.mutations;
        local.groups = previous.groups.filter(group => (JSON.parse(group) as number[])[1] === 1);
        local.evidence = previous.evidence;
      }
    }
    const editBudget = local.layout.middleType === undefined ? 80 : 120;
    if (local.count >= editBudget) return null;
    const current = await readRuleSynthesis(rows, local.layout);
    if (!current) return null;
    const choice = chooseRuleEdits(local, current, keys);
    const action = choice?.actions[0];
    if (!choice || !action) return null;
    const expected = projectRuleEdit(local, current, action), probing = choice.exploration || expected === null;
    const mode = execution?.reasoningMode ?? (probing ? 'exploration' : 'solving');
    const facts = { routeSupported: !probing, eligibleProbe: probing, knownInteraction: false, mode };
    const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
    const strategy = probing ? 'P05' : 'P07';
    if (decision?.result !== strategy) return null;
    const ruleLegs: WordLeg[] = [];
    let previous = current;
    if (!probing) for (const action of choice.actions.slice(0, Math.min(remaining, maximumCommittedActions, editBudget - local.count))) {
      const after = projectRuleEdit(local, previous, action);
      if (!after) break;
      ruleLegs.push({ action: { action_ref: action, data: {} }, before: previous, after });
      previous = after;
    }
    const [symbols, focused] = current;
    const active = local.layout.sides[focused]!;
    const differences = symbols.filter((glyph, i) => glyph !== choice.goal[i]).length;
    const situation = probing ? 'Compare the complete focused rule side and both fixed examples after this command'
      : local.layout.middleType === undefined ? 'Apply measured edits to the rule sides still needed to explain the fixed example'
        : 'Use measured edits on the rule sides that connect the source to the output through the intermediate symbols';
    const evidence: [string, ...string[]] = [ref, ...new Set(local.evidence.filter(value => value !== ref))];
    const parent = 'G_official_completion';
    const objective = { kind: 'construct_dictionary_explaining_fixed_words', scope: ref.split(':revision:', 1)[0]!,
      subjects: ['fixed_input_word', 'fixed_output_word', 'editable_rule_sides'], parentObjective: parent,
      satisfactionContract: 'official_progress_after_dictionary_explains_fixed_example' };
    const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
    const id = 'rule-editing:' + need.id;
    const actions = ruleLegs.length ? ruleLegs.map(leg => leg.action) : [{ action_ref: action, data: {} }];
    const goalSequence = probing || !differences ? undefined : choice.goal;
    const otherSurveys = choice.survey?.filter(candidate => candidate !== action) ?? [];
    const ruleChoiceExplanation = otherSurveys.length ? {
      why: 'SIC uses command order to choose among the unmeasured controls for this rule table.',
      alternatives: otherSurveys.map(candidate => ({ id: `Test ${inputName(candidate)}`, applicability: 'applicable',
        result: 'lower_priority', reason: 'This control can also be measured. It comes later in the command order.' })),
    } : choice.comparedRoutes?.length ? {
      why: `The complete route from this position needs ${choice.actions.length} commands. SIC keeps the shortest of the measured routes for a rule table that fits both examples.`,
      alternatives: choice.comparedRoutes.map(candidate => ({ id: `Start the rule edits with ${inputName(candidate.first)}`,
        applicability: 'applicable', result: 'lower_priority', reason: candidate.count === choice.actions.length
          ? `This route also needs ${candidate.count} commands. The search keeps the first compatible table when the counts tie.`
          : `The shortest complete route starting with this command needs ${candidate.count} commands.` })),
    } : undefined;
    return { status: 'proposed', kind: verifySequenceEditsId, actions, current, expected, ruleLegs, ruleEditor: local, needId: need.id,
      ...(goalSequence ? { goal: goalSequence } : {}),
      steps: actions.map((item, i) => {
        const leg = ruleLegs[i], projected = leg?.after ?? expected;
        const prior = leg?.before ?? current;
        const explanation = explainGlyphStep(prior, projected, goalSequence, ruleSide, nextEdit(ruleLegs, i + 1),
          index => goalSequence ? explainRulePattern(local.layout, goalSequence, prior[0], index) : '');
        const focus = ruleSide(prior[1]);
        const verification = !projected && differences && !choice.exploration
          ? `The selected table that matches the fixed example still needs changes${prior[0][prior[1]] !== choice.goal[prior[1]]
            ? ` at ${focus}` : ''}. The proposed route starts with ${inputName(item.action_ref)}. SIC tests its effect at ${focus} before relying on it.`
          : null;
        const probe = explainRuleProbe(choice, prior[1], item.action_ref);
        const testedSide = choice.probe?.scope === 'rule_side' && !choice.probe.shortestTest ? choice.probe.side : undefined;
        const testedPattern = testedSide !== undefined && choice.goal[testedSide] !== prior[0][testedSide]
          ? explainRulePattern(local.layout, choice.goal, prior[0], testedSide) : '';
        const probeWhy = probe ? probe + testedPattern : verification;
        const sourceChoice = locatedGlyphEditingChoice({ mode: 'rule', before: prior[0], focus: prior[1], expected: projected?.[0] ?? null,
          nextFocus: projected?.[1] ?? null, goal: choice.goal, nextEdit: nextEdit(ruleLegs, i + 1)?.before[1] ?? null,
          routeLength: choice.actions.length - i, comparedRoutes: choice.comparedRoutes?.map(route => route.count) ?? [],
          openCycle: false, observedEdit: false, unmeasured: choice.survey?.length ?? keys.filter(input => !projectRuleEdit(local, prior, input)).length,
          probeSide: choice.probe?.scope === 'rule_side' ? choice.probe.side : null,
          shortestProbe: choice.probe?.scope === 'rule_side' && !!choice.probe.shortestTest,
          rules: local.layout.sides.length / 2, stages: local.layout.middleType === undefined ? 1 : 2,
          derivation: { goal: choice.goal, dictionaries: choice.dictionaries ?? local.goals.length, probe: choice.probe ?? null },
          ruleLayout: local.layout, ...(verification ? { routeVerification: true as const } : {}) }, evidence, local.layout.sides.map(side => side.box), item.action_ref);
        return { action: item, expected_after: projected,
          resolutionExplanation: { ...(i === 0 && ruleChoiceExplanation ? { ...explanation,
            why: probeWhy ?? `${explanation.why} ${ruleChoiceExplanation.why}`, alternatives: ruleChoiceExplanation.alternatives,
          } : probeWhy ? { ...explanation, why: probeWhy } : explanation), choice: sourceChoice } };
      }),
      binding: { observation_ref: ref, level_epoch: epoch },
      sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
        instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts },
      sicSituationCard: { strategy, need: 'Build rules that explain the two fixed words', mode, triggerCard: chooseLanding,
        situation, agenda: [], evidence, active: active.box, source: local.layout.examples[0].box,
        fixedExample: local.layout.examples[1].box, affectedGlyphs: active.arity,
        compatibleDictionaries: choice.dictionaries ?? local.goals.length, remainingRuleSides: differences,
        translationStages: local.layout.middleType === undefined ? 1 : 2 },
      question: { reason: situation, hypothesis_refs: evidence }, route_refs: evidence,
      compositions: [{ id, observed: false, open_question: situation, relations: ['contributes_to:' + parent] }],
      sicLocalDecision: { strategy, objective: { id, label: situation, parent }, need },
      bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: situation,
        preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
  }
  return {
    id: verifySequenceEditsId,
    async attachPrograms(registry) {
      decide = await registry.registerProgram(chooseLanding, {}, await landingModule());
    },
    async propose(observation, rows, _inputs, remaining, execution) {
      const keys = observation.available_action_refs.filter(action => /^ACTION[1-5]$/.test(action)).sort();
      if (!keys.length || observation.available_action_refs.includes('ACTION6') || remaining < 1) return null;
      if (ruleEditor?.epoch === observation.level_epoch) return proposeRules(observation, rows, keys, remaining, execution);
      const prior = state?.epoch === observation.level_epoch ? state : null;
      const scene = prior?.scene ?? await measureWordScene(observation, rows, true) as Scene | null;
      if (!scene) return proposeRules(observation, rows, keys, remaining, execution);
      if ((prior?.count ?? 0) >= 64) return null;
      const local = prior ?? { epoch: observation.level_epoch, scene, edits: {}, directions: {}, tried: [], blocked: [], count: 0, evidence: [] };
      const current = await read(rows, scene);
      if (!current || equal(current[0], scene.target)) return null;
      const [word, at] = current;
      const usable = keys.filter(action => !local.blocked.includes(trialKey(action, current)));
      const edits = new Map(usable.flatMap(action => local.edits[action] ? [[action, new Map(local.edits[action])]] as const : []));
      const directions = new Map(usable.flatMap(action => local.directions[action] ? [[action, local.directions[action]]] as const : []));
      const path = wordVisitPlan(word, scene.target, at, edits, directions), route = path?.[0];
      const openCycleProbes = usable.filter(action => edits.has(action) && !closedCycle(edits.get(action)!, word[at]!));
      const unmeasuredCommands = usable.filter(action => !local.tried.includes(action));
      const test = openCycleProbes[0] ?? unmeasuredCommands[0];
      const ref = observation.observation_ref, evidence: [string, ...string[]] = [ref, ...local.evidence.filter(value => value !== ref)];
      const mode = execution?.reasoningMode ?? 'exploration';
      const facts = { routeSupported: !!route, eligibleProbe: !!test, knownInteraction: false, mode };
      const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
      if (!decision) return null;
      const strategy = decision.result;
      if (strategy !== 'P07' && strategy !== 'P05') return null;
      const action = strategy === 'P07' ? route : test;
      if (!action) return null;
      const expected = projectedEdit(current, action, edits, directions);
      const command = { action_ref: action, data: {} }, label = glyphEditingStrategies[strategy], parent = 'G_official_completion';
      const objective = { kind: 'rewrite_visible_symbol_sequence', scope: ref.split(':revision:', 1)[0]!, subjects: ['typed_examples', 'editable_sequence'],
        parentObjective: parent, satisfactionContract: 'official_progress_after_realizing_the_unique_derived_glyph_sequence' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const id = `glyph-editing:${need.id}`, planned: WordLeg[] = [];
      if (strategy === 'P07') {
        let before = current;
        for (const name of path!.slice(0, Math.min(remaining, maximumCommittedActions, 64 - local.count))) {
          const after = projectedEdit(before, name, edits, directions);
          if (!after || local.blocked.includes(trialKey(name, before))) break;
          planned.push({ action: { action_ref: name, data: {} }, before, after });
          before = after;
        }
      }
      const actions = planned.length > 1 ? planned.map(leg => leg.action) : [command];
      const [left, top, , bottom] = scene.editable.box;
      const active = [left + at * scene.editable.size, top, left + (at + 1) * scene.editable.size - 1, bottom];
      const derivation = scene.translation_stages ? `The visible rules compose into ${scene.translation_stages} translations and yield one sequence.`
        : `${scene.rule_count} visible rules yield one sequence.`;
      const differences = word.filter((glyph, i) => glyph !== scene.target[i]).length;
      const targetReason = (index: number) => explainWordTarget(scene, index);
      return { status: 'proposed', kind: verifySequenceEditsId, actions, local, current, expected, needId: need.id,
        ...(actions.length > 1 ? { route: planned } : {}),
        steps: actions.map((item, i) => {
          const leg = planned[i], projected = leg?.after ?? expected;
          const explanation = { ...explainGlyphStep(leg?.before ?? current, projected, scene.target, symbolSlot, nextEdit(planned, i + 1),
            targetReason, edits.has(action)), choice: locatedGlyphEditingChoice({ mode: 'word', before: (leg?.before ?? current)[0],
              focus: (leg?.before ?? current)[1], expected: projected?.[0] ?? null, nextFocus: projected?.[1] ?? null,
              goal: scene.target, nextEdit: nextEdit(planned, i + 1)?.before[1] ?? null, routeLength: path ? path.length - i : null,
              comparedRoutes: [], openCycle: openCycleProbes.includes(action), observedEdit: edits.has(action),
              unmeasured: unmeasuredCommands.length, probeSide: null, shortestProbe: false,
              rules: scene.rule_count, stages: scene.translation_stages ?? 1, derivation: scene.derivation ?? null,
              sourceBoxes: Array.from({ length: (scene.source.box[2] - scene.source.box[0] + 1) / scene.source.size },
                (_, slot) => wordSlotRegion(scene.source, [], slot).box) }, evidence, word.map((_symbol, slot) => wordSlotRegion(scene.editable, scene.cursor, slot).box), item.action_ref) };
          if (strategy !== 'P05' || i !== 0) {
            return { action: item, expected_after: actions.length > 1 ? leg!.after : null, resolutionExplanation: explanation };
          }
          const openCycle = openCycleProbes.includes(action);
          const alternatives = keys.filter(candidate => candidate !== action).map(candidate => {
            const usableHere = usable.includes(candidate);
            const cycleCandidate = openCycleProbes.includes(candidate);
            const unmeasured = unmeasuredCommands.includes(candidate);
            const reason = !usableHere ? 'An earlier test from this arrangement did not give a usable edit or cursor move.'
              : cycleCandidate ? 'This command can also fill a gap in a measured edit cycle. It comes later in the command order.'
              : unmeasured ? openCycle ? 'Its effect remains open. SIC first extends a cycle for which it has already measured an edit.'
                : 'Its effect remains open. It comes later in the command order.'
              : directions.has(candidate) ? 'This command already has a measured cursor movement.'
              : 'This command has been tested and offers no open edit cycle for the focused symbol.';
            return { id: `Test ${inputName(candidate)}`, applicability: usableHere ? 'applicable' : 'inapplicable',
              result: usableHere && (cycleCandidate || unmeasured) ? 'lower_priority' : 'skipped', reason };
          });
          const priority = openCycle
            ? 'SIC measures a missing step in a partly known edit cycle first.'
            : 'SIC takes the first unmeasured command in command order.';
          const testMatchingSymbol = openCycle && !projected && word[at] === scene.target[at];
          const why = testMatchingSymbol
            ? `The symbol in ${symbolSlot(at)} already matches. SIC continues from that symbol to learn the next step of an edit it can use on the other slots.`
            : `${explanation.why} ${priority}`;
          return { action: item, expected_after: null,
            resolutionExplanation: { ...explanation, why,
              ...(openCycle && !projected ? { expected: `Check which symbol follows the current one in ${symbolSlot(at)} and whether the cursor stays in place.` } : {}),
              alternatives } };
        }),
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true,
          situation: facts },
        sicSituationCard: { strategy, need: 'Find and enter the sequence implied by the example rules', mode, triggerCard: chooseLanding,
          situation: `${derivation} ${differences === 1 ? '1 slot differs.' : `${differences} slots differ.`}`,
          agenda: [], evidence, active, source: scene.source.box, editable: scene.editable.box },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${parent}`] }],
        sicLocalDecision: { strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    async before(proposal, index, packet, observation) {
      if (isRuleEdit(proposal)) {
        const leg = proposal.ruleLegs[index];
        const admitted = index === 0 ? proposal.binding?.observation_ref === observation.observation_ref
          : proposal.ruleEditor.epoch === observation.level_epoch && !!leg
            && equal(await readRuleSynthesis(packet.frame_rows, proposal.ruleEditor.layout), leg.before);
        return { admitted, reason: admitted ? 'rule_editor_observation_bound' : 'rule_editor_observation_changed' };
      }
      if (index > 0 && proposal.route) {
        const admitted = proposal.binding?.level_epoch === observation.level_epoch
          && equal(await read(packet.frame_rows, proposal.local.scene), proposal.route[index]!.before);
        return { admitted, reason: admitted ? 'known_word_and_cursor_still_visible' : 'word_route_changed' };
      }
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'editable_word_bound' : 'editable_word_changed' };
    },
    async after(proposal, index, before, after, _first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true,
        reason: 'official_boundary', sic_need: { id: proposal.needId, status: 'satisfied' } };
      if (isRuleEdit(proposal)) {
        const expected = proposal.ruleLegs[index]?.after ?? proposal.expected;
        const observed = before.level_epoch === after.level_epoch && before.state === after.state
          ? await readRuleSynthesis(second, proposal.ruleEditor.layout) : null;
        const matched = observed ? expected ? equal(observed, expected) : null : false;
        const previous = proposal.ruleLegs[index]?.before ?? proposal.current;
        return { matched, seal_prefix: matched !== true, reason: 'compare_rule_sides_cursor_and_fixed_words',
          observed: describeGlyphReturn(previous, observed, proposal.goal, ruleEntry) };
      }
      const expected = proposal.route?.[index]?.after ?? proposal.expected;
      const observed = await read(second, proposal.local.scene);
      const matched = expected && equal(observed, expected);
      const previous = proposal.route?.[index]?.before ?? proposal.current;
      return { matched, seal_prefix: !matched || index + 1 >= proposal.actions.length, reason: 'compare_local_edit_and_cursor_return',
        observed: describeGlyphReturn(previous, observed, proposal.local.scene.target, wordEntry) };
    },
    async record(before, after, issued, first, second, proposal, index, frames = []) {
      const scored = after.levels_completed > before.levels_completed;
      const completion = scored ? await verifyFinalGlyphArrangement(proposal, index, first, frames) : undefined;
      const returnMode = isRuleEdit(proposal) ? 'rule' as const : 'word' as const;
      const returnBefore = isRuleEdit(proposal) ? proposal.ruleLegs[index]?.before ?? proposal.current
        : proposal.route?.[index]?.before ?? proposal.current;
      const returnGoal = isRuleEdit(proposal) ? proposal.goal : proposal.local.scene.target;
      const returnBoxes = isRuleEdit(proposal) ? proposal.ruleEditor.layout.sides.map(side => side.box)
        : returnBefore[0].map((_glyph, slot) => wordSlotRegion(proposal.local.scene.editable, proposal.local.scene.cursor, slot).box);
      const examples = isRuleEdit(proposal) ? proposal.ruleEditor.layout.examples.map(side => side.box)
        : [proposal.local.scene.source.box, ...(proposal.local.scene.ruleBoxes ?? [])];
      const preservedExamples = (rows: NativeRows) => examples.every(([l, t, r, b]) => {
        for (let y = t; y <= b; y++) for (let x = l; x <= r; x++) if (first[y]?.[x] === undefined || rows[y]?.[x] !== first[y]?.[x]) return false;
        return true;
      });
      const retain = (next: WordState | null, extra: Parameters<typeof retainGlyphReturn>[7] = {}) => retainGlyphReturn(
        returnMode, returnBoxes, returnBefore, next, returnGoal, before.observation_ref, after.observation_ref,
        { examplesPreserved: next ? preservedExamples(second) : null, ...extra });
      const frameIndex = completion?.resolutionCompletion.frameIndex ?? null;
      const completionFacts = scored ? retain(null, { completion: { level: before.levels_completed + 1, frameIndex },
        after: frameIndex !== null && returnGoal ? returnGoal : null, focusAfter: null,
        examplesPreserved: frameIndex !== null ? preservedExamples(frames[frameIndex]!) : null }) : undefined;
      if (isRuleEdit(proposal)) {
        const local = index > 0 && ruleEditor?.epoch === before.level_epoch ? ruleEditor : proposal.ruleEditor;
        if (scored) {
          ruleEditor = { ...local, evidence: [...local.evidence.slice(-5), after.observation_ref] };
          return { events: [], ...completion, resolutionObservation: completionFacts };
        }
        if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [] };
        const prior = proposal.ruleLegs[index]?.before ?? proposal.current;
        const next = await readRuleSynthesis(second, local.layout);
        ruleEditor = acquireRuleEdit(local, prior, next, issued.action_ref, after.observation_ref);
        const resolutionAnimation = glyphReturnAnimation(prior, next, frames, second, side => {
          const entry = local.layout.sides[side], { bracket } = local.layout;
          if (!entry) return undefined;
          const [left, top, right, bottom] = entry.box;
          return { label: ruleSide(side), box: [left, top - bracket.above, right, bottom + bracket.above] };
        });
        return { events: [], resolutionObservation: retain(next), ...(resolutionAnimation ? { resolutionAnimation,
          reviewEvidence: describeGlyphReturn(prior, next, proposal.goal, ruleEntry) } : {}) };
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [], ...completion, resolutionObservation: completionFacts };
      const local = index > 0 && state?.epoch === proposal.local.epoch ? state : proposal.local;
      const current = proposal.route?.[index]?.before ?? proposal.current, next = await read(second, local.scene), action = issued.action_ref;
      const edits = { ...local.edits }, directions = { ...local.directions }, blocked = [...local.blocked];
      const [word, at] = current;
      let measured: 'symbol' | 'cursor' | undefined;
      let completedCycle = 0;
      if (next) {
        const [out, focus] = next, changed = word.flatMap((glyph, index) => out[index] !== glyph ? [index] : []);
        if (out.length === word.length && focus === at && changed.length === 1 && changed[0] === at) {
          measured = 'symbol';
          delete directions[action];
          let edges = new Map(edits[action]);
          if (edges.has(word[at]!) && edges.get(word[at]!) !== out[at]) edges = new Map();
          edges.set(word[at]!, out[at]!);
          for (const [other, transitions] of Object.entries(edits)) {
            if (other === action) continue;
            const opposite = new Map(transitions);
            if (!closedCycle(opposite, out[at]!) || opposite.get(out[at]!) !== word[at]) continue;
            const inverse = new Map([...opposite].map(([a, b]) => [b, a]));
            if (inverse.size === opposite.size && [...edges].every(([a, b]) => inverse.get(a) === b)) edges = inverse;
          }
          edits[action] = [...edges];
          if (!closedCycle(new Map(local.edits[action]), word[at]!)) completedCycle = editCycleSize(edges, word[at]!);
        } else if (equal(word, out) && focus !== at) {
          const delta = modulo(focus - at, word.length);
          if (delta === 1 || delta === word.length - 1) {
            measured = 'cursor';
            delete edits[action];
            directions[action] = delta === 1 ? 1 : -1;
          }
        } else blocked.push(trialKey(action, current));
      } else blocked.push(trialKey(action, current));
      state = { ...local, edits, directions, blocked, tried: [...new Set([...local.tried, action])], count: local.count + 1,
        evidence: [...local.evidence.slice(-4), after.observation_ref] };
      const resolutionAnimation = scored ? undefined : glyphReturnAnimation(current, next, frames, second,
        slot => wordSlotRegion(local.scene.editable, local.scene.cursor, slot));
      const observed = describeGlyphReturn(current, next, local.scene.target, wordEntry);
      if (!scored && !proposal.expected && !proposal.route) {
        const finding = measured === 'cursor' ? 'This measures how the command moves the cursor.'
          : completedCycle > 0 ? `Together with earlier returns, this gives SIC a cycle of ${completedCycle} symbols for this command.`
            : measured === 'symbol' ? 'This measures one symbol change for the edit cycle.'
              : 'This return leaves the command’s effect on the focused symbol undecided.';
        const reviewEvidence = `${observed} ${finding}`;
        return { events: [], resolutionObservation: retain(next, { measured: measured ?? null, completedCycle }), reviewEvidence, resolutionFinding: { verdict: measured ? 'supported' : 'undecided', observed: reviewEvidence },
          ...(resolutionAnimation ? { resolutionAnimation } : {}) };
      }
      return { events: [], ...completion, resolutionObservation: scored ? completionFacts : retain(next), ...(resolutionAnimation ? { resolutionAnimation,
        reviewEvidence: observed } : {}) };
    },
    state: () => ({ state, ...(ruleEditor ? { ruleEditor } : {}) }),
    restore(value: NativeRecord) {
      state = structuredClone(value.state as State | null);
      ruleEditor = structuredClone(value.ruleEditor as RuleEditor | undefined) ?? null;
    },
  };
}
