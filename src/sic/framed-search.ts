import { measureFramedWindow } from '../logos-engine/v6-framed-window-observation.ts';
import { ObservedInputDomain, publicFrameHash } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox, NativeCommand, NativeFamily, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { observedTrackedRegions } from './completion-evidence.ts';
import { publicActionLabels } from './public-command-label.ts';
import { sicNeedId } from './need-identity.ts';
import { chooseInteraction, interactionModule } from './observed-interaction-card.ts';
import { framedSearchExplanation, measureFramedSearchReturn } from './framed-search-explanation.ts';

export const framedSearchId = 'sic_framed_search';
export const stableReferenceId = 'sic_follow_stable_reference';
export const framedSearchStrategies = {
  reveal_reference_window: 'Test an input that may reveal the matching window',
  point_to_unique_window: 'Select the only window matching the framed reference',
} as const;
export const stableReferenceStrategies = {
  P02: 'Repeat the direction that changed the view and preserved the sample',
  P05: 'Test an input to locate the stable sample',
} as const;
type CheckedView = { key: string; matches: number; ref: string };
type State = { epoch: number; priorDirection: string | null; tried: string[]; stopped: boolean; evidence: string[]; image: NativeBox; reference: NativeBox;
  checkedViews?: CheckedView[] };
type Proposal = NativeProposal & { local: State; command: NativeCommand; attempt: string; needId: string; window: NativeBox | null; repeat: boolean };
const directions = ['ACTION3', 'ACTION4', 'ACTION1', 'ACTION2'];
const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const crop = (rows: NativeRows, [l, t, r, b]: NativeBox) => rows.slice(t, b + 1).map(row => row.slice(l, r + 1));

function matchedWindow(image: NativeBox, [x, y]: NativePoint, width: number, height: number): NativeBox {
  const left = image[0] + 1 + x;
  const top = image[1] + 1 + y;
  return [left, top, left + width - 1, top + height - 1];
}

function explainStableView(width: number, height: number, examined: number, command: NativeCommand,
  window: NativeBox | null, repeat: boolean, options: readonly string[], local: State) {
  const sample = `the ${width} × ${height} sample`;
  const primaryEvidence = local.evidence.at(-1);
  const sampleFocus = { label: 'Framed sample to find', box: local.reference };
  const viewsWithoutMatch = local.checkedViews?.filter(view => view.matches === 0).length ?? 0;
  const earlierViews = viewsWithoutMatch > 1
    ? ` The ${viewsWithoutMatch} ${window ? 'earlier' : 'distinct'} views searched for this sample yielded zero exact matches.` : '';
  if (window) return {
    purpose: 'Submit the only exact match for the framed sample',
    why: `The area beginning at row ${window[1] + 1}, column ${window[0] + 1} is the only one of ${examined} positions that matches ${sample} pixel for pixel. Selecting it tests whether an exact match is the level condition.${earlierViews}`,
    expected: 'If the game accepts this match, the level counter should advance.',
    boardFocus: [sampleFocus, { label: 'Only matching area in the current view', box: window }],
    retainDecisionBoard: true,
    ...(primaryEvidence ? { primaryEvidence } : {}),
  };
  const direction = publicActionLabels[command.action_ref] ?? command.action_ref;
  const choice = repeat
    ? `${direction} already changed the larger view while the sample stayed fixed. SIC repeats that direction to bring a different view into comparison.`
    : options.length > 1 ? `The ${options.length} untried directions have equal priority here, so SIC tries ${direction} first in its test order.`
      : `${direction} is the remaining direction to test on this view.`;
  const alternatives = options.filter(action => action !== command.action_ref).map(action => ({
    id: publicActionLabels[action] ?? action, applicability: 'applicable', result: 'lower_priority',
    reason: repeat ? `${direction} already changed the view without changing the sample. This direction remains untested in the current view.`
      : `This direction remains untested in the current view. ${direction} comes first in the test order.`,
  }));
  return {
    purpose: repeat ? 'Search another view for the same framed sample' : 'Test how to reveal a new view of the image',
    why: `SIC checked ${examined} positions in the current image and found zero exact matches for ${sample}.${earlierViews} A new view could expose the matching part. ${choice}`,
    expected: 'Check whether the larger view changes while the framed sample stays fixed. Compare the new view for an exact match if it does.',
    boardFocus: [sampleFocus, { label: 'Larger image already searched', box: local.image }],
    retainDecisionBoard: true,
    alternatives, ...(repeat && primaryEvidence ? { primaryEvidence } : {}),
  };
}

function compareView(local: State, first: NativeRows, second: NativeRows) {
  return { preserved: equal(crop(first, local.reference), crop(second, local.reference)),
    changed: !equal(crop(first, local.image), crop(second, local.image)) };
}

export function createSicFollowStableReference(): NativeFamily<Proposal> {
  let state: State | null = null;
  let decide: NativeProgramHandle | undefined;
  return {
    id: stableReferenceId,
    async attachPrograms(registry) {
      decide = await registry.registerProgram(chooseInteraction, {}, await interactionModule());
    },
    async propose(observation, rows, _inputs, remaining, execution) {
      if (remaining < 1 || !observation.available_action_refs.includes('ACTION6')) return null;
      const prior = state?.epoch === observation.level_epoch ? state : null;
      if (prior?.stopped || (prior?.tried.length ?? 0) >= 12) return null;
      const scene = measureFramedWindow(rows, true);
      if (!scene || scene.matches.length > 1) return null;
      const image = scene.image_box as NativeBox, reference = scene.reference_box as NativeBox;
      const remembered: State = prior && equal(prior.image, image) && equal(prior.reference, reference) ? prior
        : { epoch: observation.level_epoch, priorDirection: null, tried: [], stopped: false, evidence: [], image, reference };
      if (!prior && (scene.reference.length < 4 || scene.reference[0].length < 4)) return null;
      const viewKey = await publicFrameHash(crop(rows, image));
      const knownViews = remembered.checkedViews ?? [];
      const checkedViews = knownViews.some(view => view.key === viewKey) ? knownViews
        : [...knownViews, { key: viewKey, matches: scene.matches.length, ref: observation.observation_ref }];
      const local: State = { ...remembered, checkedViews };
      const [width, height] = [scene.reference[0].length as number, scene.reference.length as number];
      const displayPosition = scene.matches[0] as NativePoint | undefined;
      const window = displayPosition ? matchedWindow(image, displayPosition, width, height) : null;
      const point: NativePoint = [(window?.[0] ?? 0) + Math.floor(width / 2), (window?.[1] ?? 0) + Math.floor(height / 2)];
      const key = (action: string) => JSON.stringify([observation.frame_hash, action]);
      const supported = [...new Set([...(local.priorDirection ? [local.priorDirection] : []), ...directions])]
        .filter(action => observation.available_action_refs.includes(action) && !local.tried.includes(key(action)));
      const probe = supported[0];
      const ref = observation.observation_ref;
      const priorViews = checkedViews.slice(-4).map(view => view.ref);
      const evidence: [string, ...string[]] = [ref, ...new Set([...local.evidence, ...priorViews].filter(value => value !== ref))];
      const unique = !!window && !local.tried.includes(key('ACTION6'));
      const viewInput: NativeCommand | null = unique ? { action_ref: 'ACTION6', data: { x: point[0], y: point[1] } }
        : !window && probe ? { action_ref: probe, data: {} } : null;
      if (!viewInput) return null;
      const repeat = !window && probe === local.priorDirection;
      const mode = execution?.reasoningMode ?? (window ? 'solving' : 'exploration');
      const facts = { repeatSupportedInteraction: repeat, probeNeededInteraction: !repeat, uniqueMatch: unique, mode };
      const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
      const strategy = repeat ? 'P02' : 'P05';
      if (decision?.result !== strategy) return null;
      const command = viewInput, parent = 'G_official_completion';
      const label = unique ? framedSearchStrategies.point_to_unique_window : stableReferenceStrategies[strategy];
      const explanation = explainStableView(width, height, scene.examined_windows, command, window, repeat, supported, local);
      // A view can be older than the solver’s four recent references. Keep the complete proof in the choice only.
      const viewEvidence = [...new Set([...evidence, ...checkedViews.map(view => view.ref)])];
      const choice = framedSearchExplanation({ width, height, examined: scene.examined_windows, command: command.action_ref, window,
        repeat, options: supported, reference, image, checked: checkedViews, ...(window ? { point: [command.data.x!, command.data.y!] as const } : {}) }, viewEvidence);
      const objective = { kind: 'find_framed_reference', scope: ref.split(':revision:', 1)[0]!, subjects: ['framed_sample', 'search_view'],
        parentObjective: parent, satisfactionContract: 'official_progress_after_pointing_to_exact_reference_match' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const id = `framed-search:${need.id}`, actions = [command];
      const binding = window ? await ObservedInputDomain.makeLocusWitness(observation, rows, point, { reason: label, evidence }) : undefined;
      return { status: 'proposed', kind: stableReferenceId, actions, local, command, window, repeat,
        attempt: key(command.action_ref), needId: need.id,
        steps: [{ action: command, expected_after: null, ...(binding ? { point_binding: binding } : {}), resolutionExplanation: { ...explanation, choice } }],
        binding: { observation_ref: ref, level_epoch: observation.level_epoch },
        sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true,
          situation: facts },
        sicSituationCard: { strategy, need: 'Find the exact sample in the larger view', mode,
          situation: window ? 'Only one window reproduces the sample pixel for pixel.' : repeat
            ? 'The previous direction changed the large view and preserved the sample. Test whether it reveals a match.' : label,
          agenda: [], evidence, reference, match: window, view: image, triggerCard: decision.receipt.workflow },
        question: { reason: label, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: label, relations: [`contributes_to:${parent}`] }],
        sicLocalDecision: { strategy, objective: { id, label, parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: label,
          preconditions: {}, preserve_refs: [], evidence, actions, outcome_guard: { path: ['value'], contains: id } } };
    },
    before(proposal, index, _packet, observation) {
      const admitted = index === 0 && proposal.binding?.observation_ref === observation.observation_ref;
      return { admitted, reason: admitted ? 'image_and_sample_bound' : 'image_or_sample_changed' };
    },
    after(proposal, _index, before, after, first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true,
        reason: 'official_boundary', sic_need: { id: proposal.needId, status: 'satisfied' } };
      if (proposal.repeat) {
        const { changed, preserved } = compareView(proposal.local, first, second);
        const matched = changed && preserved;
        return { matched, seal_prefix: true, reason: matched ? 'view_changed_sample_preserved' : 'view_change_prediction_contradicted' };
      }
      return { matched: proposal.window ? false : null, seal_prefix: true, reason: proposal.window ? 'exact_window_not_accepted' : 'compare_framed_view_return' };
    },
    async record(before, after, command, first, second, proposal, _index, frames = []) {
      const { local, window } = proposal;
      const explanationReturn = (revisited = false) => measureFramedSearchReturn({ before, after, command, first, second,
        image: local.image, reference: local.reference, selected: window, revisited });
      if (after.levels_completed > before.levels_completed && window) {
        const [left, top, right, bottom] = local.reference;
        const sampleBox: NativeBox = [left + 1, top + 1, right - 1, bottom - 1];
        if (equal(crop(first, sampleBox), crop(first, window))) return { events: [], resolutionObservation: explanationReturn(),
          resolutionCompletion: { frameIndex: null, bounds: encloseReturnRegions(local.reference, [window]), focus: [
            { label: 'Sample inside the frame', box: sampleBox }, { label: 'Only exact match', box: window },
          ] },
          reviewEvidence: 'The board at submission shows the framed sample and the same pixel pattern at the clicked position. The game accepted the selection.' };
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [] };
      const { preserved, changed } = compareView(local, first, second);
      const updated: State = { ...local, priorDirection: changed && preserved && !proposal.window ? proposal.command.action_ref : null,
        tried: [...local.tried, proposal.attempt], stopped: !preserved || !!proposal.window,
        evidence: [...local.evidence.slice(-3), after.observation_ref] };
      if (window) {
        state = updated;
        const observed = 'The click on the measured match did not advance the game in this view.';
        return { events: [], reviewEvidence: observed, resolutionFinding: { verdict: 'refuted', observed }, resolutionObservation: explanationReturn() };
      }
      if (!changed || !preserved) {
        state = updated;
        const observed = preserved ? 'The larger view and the sample both stayed in place.'
          : 'The framed sample changed during this test, so SIC cannot use this input to search while keeping that sample fixed.';
        return { events: [], reviewEvidence: observed, resolutionFinding: { verdict: 'refuted', observed }, resolutionObservation: explanationReturn() };
      }
      const scene = measureFramedWindow(second, true);
      const measured = scene && equal(scene.image_box, local.image) && equal(scene.reference_box, local.reference)
        ? scene : null;
      let match = '';
      let found: NativeBox | undefined;
      let revisited = false;
      if (measured) {
        const matches = measured.matches as NativePoint[];
        const examined = measured.examined_windows as number;
        const key = await publicFrameHash(crop(second, local.image));
        const checkedViews = local.checkedViews ?? [];
        revisited = checkedViews.some(view => view.key === key);
        if (!revisited) updated.checkedViews = [...checkedViews, { key, matches: matches.length, ref: after.observation_ref }];
        if (matches.length === 1) {
          const [left, top, right, bottom] = local.reference;
          found = matchedWindow(local.image, matches[0]!, right - left - 1, bottom - top - 1);
          match = ` Of ${examined} positions checked, only the area starting at row ${found[1] + 1}, column ${found[0] + 1} matches the sample pixel for pixel.`;
        } else if (matches.length === 0) {
          match = ` None of the ${examined} positions in the new view matches the sample pixel for pixel.`;
        } else {
          match = ` The ${matches.length} exact matches leave the location unresolved.`;
        }
      }
      state = updated;
      const observed = revisited ? `The larger image returned to a view SIC had already checked. The framed sample stayed in place.${match}`
        : `The larger view changed and the framed sample stayed in place.${match}`;
      const animation = observedTrackedRegions(frames, second, [
        { label: 'Unchanged framed sample', box: local.reference },
        found ? { label: 'Only exact match', box: found } : { label: 'New view searched for the sample', box: local.image },
      ]);
      return { events: [], reviewEvidence: observed, resolutionFinding: { verdict: 'supported', observed },
        resolutionObservation: explanationReturn(revisited),
        ...(animation ? { resolutionAnimation: animation } : {}) };
    },
    state: () => ({ state }),
    restore(value: NativeRecord) { state = structuredClone(value.state as State | null); },
  };
}
