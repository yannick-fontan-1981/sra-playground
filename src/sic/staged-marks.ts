import { preparationOrder } from './preparation-order.ts';
import type { StagedMarkFacts } from './choice-structure-rationales.ts';
import { locatedStagedMarkChoice, locatedSpanChoice, retainStagedMarksReturn, type StagedMarksReturn } from './staged-marks-clarity.ts';
import { geometricComponents, ObservedInputDomain } from '../logos-engine/v6-native-observer.ts';
import { encloseReturnRegions } from '../logos-engine/v6-public-return-visuals.ts';
import type { NativeBoardFocus, NativeBox, NativeCommand, NativeExecution, NativeFamily, NativeObservation, NativePoint, NativeProgramHandle, NativeProposal, NativeRecord, NativeRows } from '../logos-engine/v6-native-types.ts';
import { navigationPrimitives } from './navigation-primitives.ts';
import { sicNeedId } from './need-identity.ts';
import { observedCompletionFrame, observedTrackedRegions } from './completion-evidence.ts';
import { colorName } from './contact-discoveries.ts';
import { choosePreparedConfiguration, preparedConfigurationFacts, preparedConfigurationModule } from './prepared-configuration-card.ts';
import type { AgendaEntry } from './strategy-agenda.ts';
import { observeIntervention, assessPersistence, type Intervention, type PersistenceTest } from './selective-dependence.ts';
import { reconsiderSpan, assessSpanStep, beamBox, distributedSpanLoad, measureSpan, nextSpanStep, observedSpanPlacement, planSpan, readSpanPose, spanStock,
  type SpanLayout, type SpanMemory, type SpanPose, type SpanStep } from './supported-span.ts';

export const stagedMarksId = 'sic_staged_marks';
export const verifyCombinedMarksId = 'sic_verify_combined_marks';

type Part = ReturnType<typeof geometricComponents>[number];
type Source = { box: NativeBox; mark: NativeBox; color: number };
type Model = { reference: Source; donors: Source[]; outlineHeight: number };
type Layer = { box: NativeBox; marks: { box: NativeBox; color: number }[] };
type Scene = { preview: NativeBox; layers: Layer[] };
type State = { epoch: number; model: Model; refs: string[]; resizeRef: string | null; rejected: string[]; depositRef?: string;
  alignRef?: string; validPaint?: number; resizePixels?: number };
type Choice = { input: string; reason: string; target: NativeBox; click?: NativePoint; prepared?: true; why?: string; expected?: string;
  selectedMark?: NativeBox; otherMarks?: readonly NativeBox[]; alternatives?: readonly AgendaEntry[]; choiceFacts?: StagedMarkFacts };
type MarksProposal = NativeProposal & { local: State; scene: Scene; choice: Choice; needId: string };
export type SpanState = { intervention?: Intervention | null; suspended?:boolean; epoch: number; layout: SpanLayout; plan: NonNullable<ReturnType<typeof planSpan>>; placed: number;
  refs: string[]; refused: boolean; stopped: boolean; distributed?: true; alignedAt?: { box: NativeBox; ref: string } | null };
type SpanProposal = NativeProposal & { dependence?: PersistenceTest; span: SpanState; pose: SpanPose; step: SpanStep; needId: string };
type Proposal = MarksProposal | SpanProposal;
const isSpan = (proposal: Proposal): proposal is SpanProposal => 'span' in proposal;

const width = ([l, , r]: NativeBox) => r - l + 1;
const height = ([, t, , b]: NativeBox) => b - t + 1;
const center = ([l, t, r, b]: NativeBox): NativePoint => [Math.floor((l + r + 1) / 2), Math.floor((t + b) / 2)];
const same = (a: NativeBox, b: NativeBox) => a.every((v, i) => v === b[i]);
const contains = (a: NativeBox, b: NativeBox) => a[0] <= b[0] && a[1] <= b[1] && a[2] >= b[2] && a[3] >= b[3];
const coversX = (a: NativeBox, b: NativeBox) => a[0] <= b[0] && a[2] >= b[2];

function outline(part: Part) {
  const w = width(part.bbox), h = height(part.bbox);
  return w >= 2 * h && h >= 5 && part.area === 2 * (w + h - 2)
    && part.mask.every(([x, y]) => x === 0 || y === 0 || x === w - 1 || y === h - 1);
}

function markPosition(box: NativeBox) {
  const [x, y] = center(box);
  return `row ${y + 1}, column ${x + 1}`;
}

export function measureStagedMarks(parts: Part[], rows: NativeRows): Model | null {
  const previews = parts.filter(outline);
  if (previews.length !== 1) return null;
  const [preview] = previews, h = height(preview!.bbox);
  const sources = parts.flatMap(p => {
    if (height(p.bbox) !== h / 2 || width(p.bbox) < h || p.bbox[3] >= preview!.bbox[1]) return [];
    const marks = parts.filter(m => m.rectangular && m.color !== p.color && contains(p.bbox, m.bbox)
      && height(m.bbox) === 2 && width(m.bbox) >= 2 && m.area < p.area);
    return marks.length === 1 ? [{ box: p.bbox, mark: marks[0]!.bbox, color: p.color, markColor: marks[0]!.color }] : [];
  });
  const edge = sources.filter(p => p.box[0] === 0 || p.box[2] === rows[0]!.length - 1);
  if (edge.length !== 2 || edge[0]!.color !== edge[1]!.color || edge[0]!.box[1] !== edge[1]!.box[1]
    || width(edge[0]!.mark) !== width(edge[1]!.mark)) return null;
  const refs = sources.filter(p => p.box[3] < edge[0]!.box[1] && p.color !== edge[0]!.color
    && p.markColor === edge[0]!.markColor && p.markColor === edge[1]!.markColor
    && width(p.mark) === edge.reduce((sum, d) => sum + width(d.mark), 0));
  return refs.length === 1 ? { reference: refs[0]!, donors: edge, outlineHeight: h } : null;
}

export function readStagedMarks(parts: Part[], model: Model): Scene | null {
  const previews = parts.filter(p => height(p.bbox) === model.outlineHeight && outline(p));
  if (previews.length !== 1) return null;
  const marks = parts.filter(p => p.rectangular && height(p.bbox) === height(model.donors[0]!.mark)
    && width(p.bbox) === height(model.donors[0]!.mark));
  const layers = parts.flatMap(p => {
    const h = height(p.bbox), w = width(p.bbox);
    if (h !== model.outlineHeight - 2 || w < width(model.reference.box) || p.area < w * h * 0.6
      || p.bbox[1] <= model.reference.box[3]) return [];
    const visible = marks.filter(m => m.color !== p.color && contains(p.bbox, m.bbox));
    return visible.length ? [{ box: p.bbox, marks: visible.map(m => ({ box: m.bbox, color: m.color })) }] : [];
  });
  return { preview: previews[0]!.bbox, layers };
}

function newMarkedLayer(before: Scene, after: Scene) {
  return after.layers.find(layer => !before.layers.some(old => same(old.box, layer.box) && old.marks.length === layer.marks.length));
}

function reviewStagedMarkReturn({ choice, scene }: MarksProposal, confirmed: string | null, after: Scene,
  settled: NativeRows, frames: readonly NativeRows[], palette: readonly string[],
  retain: (data: Partial<StagedMarksReturn>) => StagedMarksReturn | undefined, remainingSources: number) {
  const source = choice.selectedMark;
  const focus: NativeBoardFocus[] = [
    ...(source ? [{ label: 'Selected source mark', box: source }] : []),
    { label: 'Outline before the command', box: scene.preview },
  ];
  let reviewEvidence: string;
  let observed: Partial<StagedMarksReturn>;
  if (confirmed === 'new_marked_layer_observed') {
    const layer = newMarkedLayer(scene, after);
    if (!layer) return {};
    const marks = layer.marks.map(mark => ({ box: mark.box, color: colorName(mark.color, palette) }));
    const beneath = source && coversX(layer.box, source) && layer.box[1] > source[3];
    const corresponding = source && marks.find(mark => coversX(mark.box, source) || coversX(source, mark.box));
    observed = { kind: 'marked-layer', afterBox: layer.box, layer, beneathSource: !!beneath, remainingSources };
    const markedLayer = beneath ? `The new layer below the source mark at ${markPosition(source!)}` : 'The new layer';
    reviewEvidence = `${markedLayer} carries ${marks.map(mark => `a ${mark.color} mark at ${markPosition(mark.box)}`).join(' and ')}.`;
    focus.push({ label: 'New marked layer', box: layer.box },
      ...((corresponding ?? marks[0]) ? [{ label: 'Mark visible in the new layer', box: (corresponding ?? marks[0])!.box }] : []));
  } else if (confirmed === 'preview_alignment_observed') {
    observed = { kind: 'alignment', afterBox: after.preview };
    reviewEvidence = 'The outline moved to cover the selected mark horizontally.';
    for (const box of choice.otherMarks ?? []) focus.push({ label: 'Other missing source mark', box });
    focus.push({ label: 'Outline after alignment', box: after.preview });
  } else if (confirmed === 'preview_narrowed_and_marks_preserved') {
    return { reviewEvidence: 'The outline narrowed and the combined marks stayed visible in their layer.',
      resolutionObservation: retain({ kind: 'narrowing', afterBox: after.preview, marksPreserved: true,
        width: { before: width(scene.preview), after: width(after.preview), unit: 'pixel' } }) };
  } else return {};
  const resolutionAnimation = observedTrackedRegions(frames, settled, focus);
  return { reviewEvidence, resolutionObservation: retain(observed), ...(resolutionAnimation ? { resolutionAnimation } : {}) };
}

export function chooseStagedMarkStep({ preview, layers }: Scene, local: Pick<State, 'model' | 'resizeRef' | 'rejected'>, source = 'comparison'): Choice | null {
  const { model: { reference, donors }, resizeRef, rejected } = local;
  const contributors = donors.map(d => layers.find(layer => coversX(layer.box, d.mark) && layer.box[1] > d.box[3] && layer.marks.length === 1));
  const missing = donors.filter((_d, i) => !contributors[i]);
  const facts = { contributors: contributors.filter(Boolean).length, donors: donors.length, missing: missing.length,
    coveredMissing: missing.filter(donor => coversX(preview, donor.mark)).length, previewWidth: width(preview), referenceWidth: width(reference.box), preview, layers };
  const confirm = (target: NativeBox, reason: string, why: string, expected: string, kind: StagedMarkFacts['kind']): Choice =>
    ({ input: 'ACTION5', reason, target, why, expected, choiceFacts: { ...facts, kind, target } });
  const align = (source: Source): Choice => ({ input: 'ACTION6', reason: 'Align the preview with the required visible mark',
    target: source.box, choiceFacts: { ...facts, kind: source === reference ? 'align_reference' : 'align_missing', target: source.box, source: source.mark }, selectedMark: source.mark, click: center(source.mark), why: source === reference
      ? 'The contributions are visible. The next test needs the outline to cover the reference horizontally.'
      : `The mark at ${markPosition(source.mark)} is still missing from the placed layers and lies outside the outline. Click its source to line up a deposit test.`,
    expected: 'The outline moves and spans the selected source horizontally.' });
  if (missing.length) {
    const order = preparationOrder(missing, (donor, index) => [{
      condition: 'aligned/' + donor.mark.join(','), producer: 'align/' + donor.box.join(','),
      consumer: 'deposit/' + index, present: coversX(preview, donor.mark),
    }], source);
    if (!order) return null;
    const next = order.option, covered = order.prerequisites.length === 0;
    const others = missing.filter(source => source !== next);
    const choice = covered ? confirm(next.box, 'Test a deposit aligned with a missing contribution',
      `The mark at ${markPosition(next.mark)} is still missing from the placed layers. The outline already spans the mark horizontally, so this source is ready for a deposit test.`,
      'Check whether a new layer with a visible mark appears.', 'deposit') : align(next);
    if (!others.length) return { ...choice, selectedMark: next.mark };
    const alternatives = others.map((source): AgendaEntry => {
      const otherCovered = coversX(preview, source.mark);
      const reason = covered && !otherCovered
        ? 'This missing mark lies outside the outline. Testing its deposit needs an alignment click first.'
        : `${covered ? 'Both missing marks are within the outline' : 'Both missing marks need alignment'}. SIC uses the first source in the order it detected them.`;
      return { id: `Use the mark at ${markPosition(source.mark)}`, applicability: 'applicable', result: 'lower_priority', reason };
    });
    return { ...choice, selectedMark: next.mark, otherMarks: others.map(source => source.mark), alternatives };
  }
  const signatures = new Set(contributors.flatMap(layer => layer?.marks.map(mark => mark.color) ?? []));
  if (signatures.size !== donors.length) return null;
  const combined = layers.filter(layer => containsSignatures(layer, signatures)).sort((a, b) => a.box[1] - b.box[1])[0];
  if (!combined) return coversX(preview, reference.box)
    ? confirm(reference.box, 'Test whether a centered deposit combines the observed marks',
      `The ${signatures.size} contributions have been observed separately. The outline covers the reference, giving a position from which to test their combination.`,
      'Look for a new layer and check which of the observed marks it carries.', 'combine') : align(reference);
  if (!coversX(preview, reference.box)) return align(reference);
  if (width(preview) > width(reference.box) + height(donors[0]!.mark) * 2 && !resizeRef) {
    return { input: 'ACTION2', reason: 'Test whether reducing the width preserves the combined marks and clears the reference', target: reference.box, choiceFacts: { ...facts, kind: 'narrow', target: reference.box },
      why: `The combined layer is visible. The outline is ${width(preview)} pixels wide, compared with ${width(reference.box)} at the reference.`,
      expected: 'The outline narrows and the combined layer retains its marks.' };
  }
  if (rejected.includes(preview.join(','))) return null;
  return { ...confirm(reference.box, 'Advance the combined marks toward the reference',
    'A single layer already carries every observed contribution and the outline spans the reference.',
    'Check for a new layer at this position and for official progress.', 'advance'), prepared: true };
}

type MarkEffects = Pick<State, 'depositRef' | 'alignRef' | 'validPaint' | 'resizePixels'>;
export function measureMarkEffects({ scene, choice, local }: Parameters<typeof checkStagedMarkStep>[0],
  first: NativeRows, second: NativeRows, ref: string, confirmed: string | null): MarkEffects {
  const resized = choice.input === 'ACTION2' && confirmed ? readStagedMarks(geometricComponents(second), local.model) : null;
  return {
    ...(confirmed === 'new_marked_layer_observed'
      ? { depositRef: ref, validPaint: first[scene.preview[1]]![scene.preview[0]]! } : {}),
    ...(confirmed === 'preview_alignment_observed' ? { alignRef: ref } : {}),
    ...(resized ? { resizePixels: width(scene.preview) - width(resized.preview) } : {}),
  };
}

export function retainSpanMeasurements({ model, resizePixels, validPaint, depositRef, alignRef }: { model: Model } & MarkEffects,
  beforeRef: string, after: { levels_completed: number; observation_ref: string }): SpanMemory | null {
  if (!resizePixels || validPaint === undefined || !depositRef || !alignRef) return null;
  const pitch = height(model.reference.box), resize = resizePixels / pitch;
  return Number.isInteger(resize) && resize > 0 ? {
    pitch, resize, beamHeight: model.outlineHeight, targetPaint: model.reference.color, barPaint: model.donors[0]!.color, validPaint,
    completed: after.levels_completed, refs: [depositRef, alignRef, beforeRef, after.observation_ref],
  } : null;
}

function containsSignatures(layer: Layer, signatures: ReadonlySet<number>): boolean {
  return [...signatures].every(color => layer.marks.some(mark => mark.color === color));
}

async function spanProposal(
  span: SpanState, pose: SpanPose, observation: NativeObservation, rows: NativeRows,
  decide: NativeProgramHandle | undefined, execution?: NativeExecution,
): Promise<SpanProposal | null> {
  const frame = execution?.relations;
  const active = frame?.mode === 'active' && frame.ref === observation.observation_ref;
  const revised = active ? (frame.span?.evaluation.selected ? frame.span.revised : undefined)
    : span.intervention && !span.suspended && !span.stopped && !span.refused
    ? reconsiderSpan(span.layout,pose,span.plan,span.placed,span.intervention,observation.observation_ref,
      span.layout.slots.reduce((n,slot)=>n+spanStock(rows,slot),0)) : undefined;
  if(revised)span={...span,plan:revised.plan};
  const beam = span.plan[span.placed];
  const step = beam && !span.stopped ? nextSpanStep(span.layout, pose, beam, span.refused) : null;
  if (!step || !observation.available_action_refs.includes(step.action)) return null;
  const { layout } = span, ref = observation.observation_ref;
  const evidence: [string, ...string[]] = [ref, ...new Set([...span.refs,...(revised?[revised.trial.fact.before]:[])].filter(value => value !== ref))];
  const mode = execution?.reasoningMode ?? 'assimilation';
  const placed = step.kind === 'place';
  const knownEdit = step.action === 'ACTION2' || step.action === 'ACTION6';
  const facts = preparedConfigurationFacts(mode, { readyWithKnownApplication: placed, readyForFirstApplication: false,
    pendingWithKnownEdit: !placed && knownEdit, pendingWithUntestedEdit: !placed && !knownEdit });
  const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
  const strategy = placed || knownEdit ? 'P02' : 'P05';
  if (decision?.result !== strategy) return null;
  const bridge = span.distributed ? span.plan.findIndex(item => item.y + layout.h === layout.fixture.y) : -1;
  const bridgeBeam = bridge >= 0 && bridge <= span.placed ? span.plan[bridge] : undefined;
  const load = placed && bridgeBeam ? distributedSpanLoad(layout, span.plan.slice(0, span.placed + 1), bridge)?.beams[bridge] : undefined;
  const sharesLoad = load?.onFixture === false && load.bearings?.length === 2;
  const reason = step.kind === 'resize' ? 'Select the width planned for the next support or corridor'
    : step.kind === 'align' ? 'Align the preview with the measured contact interval'
      : sharesLoad ? 'Place the span with the bridge load shared across the side branches'
      : step.beam.y + layout.h === layout.fixture.y ? 'Join the two branches across the fixed support'
        : 'Place the span at the verified preview location and check that one unit of stock is used';
  const witness = step.point ? await ObservedInputDomain.makeLocusWitness(observation, rows, step.point, { reason, evidence }) : null;
  const target = beamBox(step.beam, layout.pitch), parent = 'G_official_completion';
  const goal = { kind: 'connect_both_foundations_with_supported_spans', scope: ref.split(':revision:', 1)[0]!,
    subjects: layout.bases.map(base => beamBox(base, layout.pitch).join(',')), parentObjective: parent,
    satisfactionContract: 'reach_reference_after_joining_both_foundations' };
  const need = { ...goal, id: sicNeedId(goal), status: 'assigned', evidence }, id = verifyCombinedMarksId + ':' + need.id;
  const action: NativeCommand = { action_ref: step.action, data: step.point ? { x: step.point[0], y: step.point[1] } : {} };
  const shift = Math.abs(pose.x - step.beam.x);
  const alignment = placed && span.alignedAt && same(pose.box, span.alignedAt.box) ? span.alignedAt.ref : undefined;
  const contacts: NativeBoardFocus[] = sharesLoad && bridgeBeam ? load.bearings!.map(([left, right], index) => {
    const row = (bridgeBeam.y + bridgeBeam.h) * layout.pitch;
    return { label: index === 0 ? 'Left contact in the load model' : 'Right contact in the load model',
      box: [left * layout.pitch, row, right * layout.pitch - 1, row] };
  }) : [];
  const focus: NativeBoardFocus[] = placed ? [{ label: 'Outline at the planned position', box: pose.box },
    ...(contacts.length && bridgeBeam ? [{ label: 'Bridge', box: beamBox(bridgeBeam, layout.pitch) }] : []), ...contacts] : [];
  const primaryEvidence = step.kind === 'align' && span.refused ? span.refs.at(-1) : alignment;
  const ready = `The ${step.beam.w}-unit outline lines up with the planned placement at ${markPosition(target)}.`;
  const loadReason = sharesLoad
    ? ` After this placement, the model puts the bridge load on the contacts at ${contacts.map(({ box }) => markPosition(box)).join(' and ')}.` : '';
  const why = step.kind === 'resize' ? `The outline is ${pose.w} grid units wide, and the planned support needs ${step.beam.w}. SIC sets the width before aligning or placing the span.`
    : step.kind === 'align' ? `The width already matches. The outline needs to move ${shift} grid ${shift === 1 ? 'unit' : 'units'} horizontally toward the planned contact.${span.refused ? ' The previous click failed to confirm the expected alignment, so SIC tries a direction command.' : ''}`
      : ready + loadReason;
  const expected = step.kind === 'resize' ? 'The width moves closer to the planned value while stock stays unchanged.'
    : step.kind === 'align' ? 'The preview moves closer to the planned position without changing width or using stock.'
      : `Check for the new span at ${markPosition(target)} and one fewer piece in the stock for width ${step.beam.w}.`;
  const alternatives: AgendaEntry[] = step.kind === 'place' || !observation.available_action_refs.includes('ACTION5') ? [] : [{ id: 'Place the span now', applicability: 'inapplicable', result: 'skipped',
    reason: step.kind === 'resize' ? 'The outline has the wrong width for the planned support.'
      : 'The outline is still to one side of the planned placement.' }];
  if (step.kind === 'align') {
    if (step.point && observation.available_action_refs.includes(pose.x < step.beam.x ? 'ACTION4' : 'ACTION3')) {
      alternatives.push({ id: 'Move one grid unit first', applicability: 'applicable', result: 'lower_priority',
        reason: `The outline is ${shift} grid units away. SIC tries a click at the planned column before moving one unit at a time.` });
    } else if (!step.point && observation.available_action_refs.includes('ACTION6')) {
      alternatives.push({ id: 'Click at the planned column', applicability: 'applicable', result: 'lower_priority',
        reason: span.refused ? 'The previous click failed to confirm the expected alignment.' : 'The outline only needs to move one grid unit.' });
    }
  }
  return { status: 'proposed', kind: verifyCombinedMarksId, span, pose, step, ...(revised?{dependence:revised.trial}:{}), ...(active && revised ? { relationSource: ref } : {}), needId: need.id, actions: [action],
    binding: { observation_ref: ref, level_epoch: observation.level_epoch },
    steps: [{ action, expected_after: target, ...(witness ? { point_binding: witness } : {}), resolutionExplanation: { why, expected, evidence,
      choice: locatedSpanChoice({ kind: step.kind, width: pose.w, targetWidth: step.beam.w, x: pose.x, targetX: step.beam.x,
        refused: span.refused, click: !!step.point, sharesLoad: !!sharesLoad, bearings: load?.bearings, load, target: step.beam, plan: span.plan, alignmentRef: alignment }, evidence, target, contacts.map(contact => contact.box)),
      ...(alternatives.length ? { alternatives } : {}),
      ...(primaryEvidence ? { primaryEvidence } : {}), ...(focus.length ? { boardFocus: focus } : {}),
    } }],
    sicSituationCard: { strategy, need: 'Connect both foundations while supporting the span', situation: reason, evidence, agenda: [], mode,
      triggerCard: choosePreparedConfiguration, focus: pose.box, target, fixture: beamBox(layout.fixture, layout.pitch),
      reference: beamBox(layout.goal, layout.pitch),
      carriers: [...layout.bases, ...(bridge >= 0 && bridge < span.placed ? [span.plan[bridge]!] : [])].map(base => beamBox(base, layout.pitch)) },
    sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash, instructions: decision.receipt.instructions,
      edited: 'edited' in decision.receipt && decision.receipt.edited === true, situation: facts },
    question: { reason, hypothesis_refs: evidence }, route_refs: evidence,
    compositions: [{ id, observed: false, open_question: reason, relations: [`contributes_to:${parent}`] }],
    sicLocalDecision: { strategy, objective: { id, label: navigationPrimitives[strategy], parent }, need },
    bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: reason,
      preconditions: {}, preserve_refs: [], evidence, actions: [action], outcome_guard: { path: ['value'], contains: id } } };
}

export function createSicVerifyCombinedMarks(): NativeFamily<Proposal> {
  let state: State | null = null;
  let learned: SpanMemory | null = null;
  let planning: SpanState | null = null;
  let decide: NativeProgramHandle | undefined;
  return {
    id: verifyCombinedMarksId,
    async attachPrograms(registry) {
      decide = await registry.registerProgram(choosePreparedConfiguration, {}, await preparedConfigurationModule());
    },
    async propose(observation, rows, _inputs, remaining, execution): Promise<Proposal | null> {
      if (remaining < 1 || !['ACTION5','ACTION6','ACTION2'].every(id => observation.available_action_refs.includes(id))) return null;
      const parts = geometricComponents(rows);
      if (learned?.completed === observation.levels_completed) {
        const prior = planning?.epoch === observation.level_epoch ? planning : null;
        const pose = readSpanPose(parts, learned.pitch, learned.beamHeight, learned.validPaint,
          prior ? { rows, slots: prior.layout.slots } : undefined);
        if (pose) {
          const layout = prior?.layout ?? measureSpan(rows, parts, learned, pose);
          const centered = prior?.plan ?? (layout && planSpan(layout, pose));
          const plan = centered ?? (layout && learned.confirmedSpan && planSpan(layout, pose, true));
          if (layout && plan) {
            const proposed = await spanProposal(prior ?? { epoch: observation.level_epoch, layout, plan, placed: 0,
              refs: learned.refs, refused: false, stopped: false, ...(!centered ? { distributed: true } : {}) },
            pose, observation, rows, decide, execution);
            if (proposed) return proposed;
          }
        }
      }
      const prior = state?.epoch === observation.level_epoch ? state : null;
      const model = prior?.model ?? measureStagedMarks(parts, rows);
      if (!model) return null;
      const local = prior ?? { epoch: observation.level_epoch, model, refs: [], resizeRef: null, rejected: [] };
      const scene = readStagedMarks(parts, model);
      if (!scene) return null;
      const choice = chooseStagedMarkStep(scene, local, observation.observation_ref);
      if (!choice) return null;
      const ref = observation.observation_ref;
      const evidence: [string, ...string[]] = [ref, ...new Set([...local.refs, ...(local.depositRef ? [local.depositRef] : [])].filter(v => v !== ref))];
      const mode = execution?.reasoningMode ?? 'exploration';
      const recurring = choice.input === 'ACTION5' && !!local.depositRef;
      const facts = preparedConfigurationFacts(mode, { readyWithKnownApplication: !!choice.prepared && recurring,
        readyForFirstApplication: !!choice.prepared && !recurring, pendingWithKnownEdit: !choice.prepared && recurring,
        pendingWithUntestedEdit: !choice.prepared && !recurring });
      const decision = await decide?.run({ situation: facts }, { signal: execution?.signal });
      const strategy = recurring ? 'P02' : 'P05';
      if (decision?.result !== strategy) return null;
      const witness = choice.click ? await ObservedInputDomain.makeLocusWitness(observation, rows, choice.click, { reason: choice.reason, evidence }) : null;
      if (choice.click && !witness) return null;
      const parent = 'G_official_completion';
      const objective = { kind: 'combine_observed_contributions_at_reference', scope: ref.split(':revision:', 1)[0]!,
        subjects: ['control_preview', 'visible_contributions', 'reference'], parentObjective: parent, satisfactionContract: 'official_progress_with_combined_marks' };
      const need = { ...objective, id: sicNeedId(objective), status: 'assigned', evidence };
      const id = verifyCombinedMarksId + ':' + need.id;
      const action: NativeCommand = { action_ref: choice.input, data: choice.click ? { x: choice.click[0], y: choice.click[1] } : {} };
      return {
        status: 'proposed', kind: verifyCombinedMarksId, local, scene, choice, needId: need.id,
        binding: { observation_ref: ref, level_epoch: observation.level_epoch }, actions: [action],
        steps: [{ action, expected_after: choice.target, ...(witness ? { point_binding: witness } : {}),
          resolutionExplanation: { why: choice.why, expected: choice.expected, evidence,
            ...(choice.choiceFacts ? { choice: locatedStagedMarkChoice(choice.choiceFacts, evidence, choice.selectedMark,
              choice.selectedMark ? rows[choice.selectedMark[1]]?.[choice.selectedMark[0]] : undefined) } : {}),
            ...(choice.alternatives ? { alternatives: choice.alternatives } : {}),
          } }],
        sicSrcDecision: { workflow: decision.receipt.workflow, hash: decision.receipt.src_hash,
          instructions: decision.receipt.instructions, edited: 'edited' in decision.receipt && decision.receipt.edited === true,
          situation: facts },
        sicSituationCard: { strategy, need: 'Combine the visible marks at the reference', situation: choice.reason, evidence, agenda: [], mode,
          triggerCard: decision.receipt.workflow, focus: scene.preview, target: choice.target, carriers: scene.layers.map(layer => layer.box),
          ...(choice.selectedMark ? { selectedMark: choice.selectedMark, otherMarks: choice.otherMarks ?? [] } : {}) },
        question: { reason: choice.reason, hypothesis_refs: evidence }, route_refs: evidence,
        compositions: [{ id, observed: false, open_question: choice.reason, relations: ['contributes_to:' + parent] }],
        sicLocalDecision: { strategy, objective: { id, label: navigationPrimitives[strategy], parent }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: id, objective_ref: parent, purpose: choice.reason,
          preconditions: {}, preserve_refs: [], evidence, actions: [action], outcome_guard: { path: ['value'], contains: id } },
      };
    },
    before(proposal, index, _packet, current) {
      const admitted = index === 0 && proposal.binding?.observation_ref === current.observation_ref;
      return { admitted, reason: admitted ? 'stage_action_bound' : 'stage_layout_changed' };
    },
    after(proposal, _index, before, after, first, second) {
      if (after.levels_completed > before.levels_completed) return { matched: true, seal_prefix: true, reason: 'official_boundary',
        sic_need: { id: proposal.needId, status: 'satisfied' } };
      const reason = isSpan(proposal) ? assessSpanStep(proposal.span.layout, proposal.step, proposal.pose, first, second) : checkStagedMarkStep(proposal, second);
      return { matched: !!reason, seal_prefix: true, reason: reason ?? 'stage_effect_not_confirmed' };
    },
    record(before, after, _action, first, second, proposal, _index, frames) {
      const sourceBox = !isSpan(proposal) ? proposal.choice.selectedMark : undefined;
      const sourceColor = sourceBox ? first[sourceBox[1]]?.[sourceBox[0]] : undefined;
      const retain = (data: Partial<StagedMarksReturn>) => retainStagedMarksReturn({
        kind: 'completion-unobserved', beforeBox: isSpan(proposal) ? proposal.pose.box : proposal.scene.preview,
        afterBox: null, source: sourceBox && sourceColor !== undefined ? { box: sourceBox, color: sourceColor } : null,
        layer: null, beneathSource: false, remainingSources: null, marksPreserved: false, width: null,
        stock: null, stocksUnchanged: false, completion: null,
        stage: !isSpan(proposal) ? proposal.choice.choiceFacts?.kind ?? null : null, ...data,
      }, before.observation_ref, after.observation_ref);
      if (isSpan(proposal)) {
        if (learned && after.levels_completed > before.levels_completed) {
          learned = { ...learned, completed: after.levels_completed, confirmedSpan: true,
            refs: [...proposal.span.refs.slice(-5), after.observation_ref] };
        }
        const { span, step, pose } = proposal;
        const { layout } = span;
        const location = beamBox(step.beam, layout.pitch), stock = layout.slots.find(slot => slot.width === step.beam.w);
        const placement = (returned: NativeRows) => {
          const stockChange = stock ? ` Stock for width ${step.beam.w} went from ${spanStock(first, stock)} to ${spanStock(returned, stock)}.` : '';
          return `The span appeared at ${markPosition(location)}.${stockChange}`;
        };
        const focus: NativeBoardFocus[] = [{ label: 'Placed span', box: location },
          ...(stock ? [{ label: `Stock for width ${step.beam.w}`, box: stock.box }] : [])];
        if (before.level_epoch === after.level_epoch) {
          const confirmed = assessSpanStep(span.layout, step, pose, first, second);
          const nextPose = confirmed
            ? readSpanPose(geometricComponents(second), layout.pitch, layout.h * layout.pitch, layout.validPaint,
              { rows: second, slots: layout.slots }) : null;
          const alignedAt = step.kind!=='place' && nextPose && same(nextPose.box, location) ? { box: nextPose.box, ref: after.observation_ref } : null;
          const units=(rows:NativeRows)=>layout.slots.reduce((n,slot)=>n+spanStock(rows,slot),0);
          const actual=nextPose?[nextPose.x,nextPose.w,units(second)]:undefined;
          const verdicts=proposal.dependence && assessPersistence(proposal.dependence,actual,!!confirmed);
          const suspended=span.suspended||!!verdicts&&verdicts.selective!=='confirmed';
          const intervention=actual && !suspended
            ? observeIntervention(before.observation_ref,after.observation_ref,
              step.point ? 'ACTION6:'+step.point.join(',') : step.action,[pose.x,pose.w,units(first)],actual)
            : undefined;
          planning = { ...span, intervention: intervention ?? null, suspended, placed: span.placed + Number(step.kind === 'place' && !!confirmed),
            refused: !!step.point && !confirmed, stopped: !confirmed && !step.point,
            refs: [...span.refs.slice(-5), after.observation_ref], alignedAt };
          if (confirmed && after.levels_completed === before.levels_completed) {
            if (step.kind === 'place') {
              const animation = observedTrackedRegions(frames ?? [], second, focus);
              return { events: [], reviewEvidence: placement(second), resolutionObservation: retain({ kind: 'span-placement', afterBox: location,
                stock: stock ? { width: step.beam.w, before: spanStock(first, stock), after: spanStock(second, stock) } : null }),
                ...(animation ? { resolutionAnimation: animation } : {}) };
            }
            if (nextPose) {
              const effect = step.kind === 'resize'
                ? `The outline width changed from ${pose.w} to ${nextPose.w} grid units.`
                : `The ${pose.w}-unit outline moved from ${markPosition(pose.box)} to ${markPosition(nextPose.box)}.`;
              const animation = observedTrackedRegions(frames ?? [], second, [
                { label: 'Outline before the edit', box: pose.box }, { label: 'Outline after the edit', box: nextPose.box },
              ]);
              return { events: [], reviewEvidence: `${effect} Stock stayed the same.`, resolutionObservation: retain({ kind: 'span-edit', afterBox: nextPose.box,
                width: { before: pose.w, after: nextPose.w, unit: 'cell' },
                stocksUnchanged: layout.slots.every(slot => spanStock(first, slot) === spanStock(second, slot)) }),
                ...(animation ? { resolutionAnimation: animation } : {}) };
            }
          }
        }
        if (after.levels_completed > before.levels_completed && step.kind === 'place') {
          const bases = layout.bases.map(base => beamBox(base, layout.pitch));
          const bounds = encloseReturnRegions(beamBox(step.beam, layout.pitch), [...bases, ...layout.slots.map(slot => slot.box)]);
          const witness = observedCompletionFrame(frames, bounds, frame =>
            bases.every(([l, t, r]) => first[t]!.slice(l, r + 1).every((ink, index) => frame[t]?.[l + index] === ink))
            && observedSpanPlacement(layout, step.beam, first, frame));
          if (witness?.frameIndex != null) return { events: [], reviewEvidence: placement(frames[witness.frameIndex]!),
            resolutionCompletion: { ...witness, focus }, resolutionObservation: retain({ kind: 'span-placement', afterBox: location,
              stock: stock ? { width: step.beam.w, before: spanStock(first, stock), after: spanStock(frames[witness.frameIndex]!, stock) } : null,
              completion: { level: before.levels_completed + 1, frameIndex: witness.frameIndex } }) };
        }
        return { events: [], ...(after.levels_completed > before.levels_completed ? { resolutionObservation: retain({
          kind: 'completion-unobserved', completion: { level: before.levels_completed + 1, frameIndex: null } }) } : {}) };
      }
      const { local, choice, scene } = proposal;
      if (after.levels_completed > before.levels_completed) {
        learned = retainSpanMeasurements(local, before.observation_ref, after) ?? learned;
        if (choice.prepared) {
          const { donors, reference } = local.model;
          const combined = scene.layers.find(layer => new Set(layer.marks.map(mark => mark.color)).size === donors.length);
          if (combined) {
            const signatures = new Set(combined.marks.map(mark => mark.color));
            const bounds = encloseReturnRegions(reference.box, [scene.preview, combined.box]);
            const witness = observedCompletionFrame(frames ?? [], bounds, frame => {
              const returned = readStagedMarks(geometricComponents(frame), local.model);
              return !!returned?.layers.some(layer => coversX(layer.box, reference.mark)
                && containsSignatures(layer, signatures) && !scene.layers.some(previous => same(previous.box, layer.box)));
            });
            if (witness?.frameIndex != null) {
              const returned = readStagedMarks(geometricComponents(frames[witness.frameIndex]!), local.model);
              const layer = returned?.layers.find(layer => coversX(layer.box, reference.mark) && containsSignatures(layer, signatures)
                && !scene.layers.some(previous => same(previous.box, layer.box)));
              return { events: [], resolutionCompletion: witness,
                resolutionObservation: layer ? retain({ kind: 'marked-layer', afterBox: layer.box, layer,
                  completion: { level: before.levels_completed + 1, frameIndex: witness.frameIndex } }) : undefined,
                reviewEvidence: 'The winning animation shows a new layer aligned with the reference mark and carrying all the combined marks.' };
            }
            return { events: [], resolutionCompletion: { frameIndex: null, bounds },
              resolutionObservation: retain({ kind: 'completion-unobserved', completion: { level: before.levels_completed + 1, frameIndex: null },
                preparedBefore: { layerBox: combined.box, marks: combined.marks.length, referenceBox: reference.box } }),
              reviewEvidence: 'Before the final input, one layer held all the combined marks and the outline spanned the reference.' };
          }
        }
      }
      if (before.level_epoch !== after.level_epoch || before.state !== after.state) return { events: [] };
      const returned = readStagedMarks(geometricComponents(second), local.model);
      const confirmed = returned ? assessStagedMarkReturn(proposal, returned) : null;
      state = { ...local,
        refs: confirmed ? [...local.refs.slice(-4), after.observation_ref] : local.refs,
        ...measureMarkEffects(proposal, first, second, after.observation_ref, confirmed),
        resizeRef: choice.input === 'ACTION2' && confirmed ? after.observation_ref : local.resizeRef,
        rejected: confirmed ? local.rejected : [...local.rejected, scene.preview.join(',')] };
      return { events: [], ...(returned ? reviewStagedMarkReturn(proposal, confirmed, returned, second, frames ?? [], after.palette ?? [], retain,
        local.model.donors.filter(donor => !returned.layers.some(layer => coversX(layer.box, donor.mark)
          && layer.box[1] > donor.box[3] && layer.marks.length === 1)).length) : {}) };
    },
    state: () => ({ state, learned, planning }),
    restore(value: NativeRecord) {
      state = structuredClone(value.state as State | null);
      learned = structuredClone((value.learned as SpanMemory | undefined) ?? null);
      planning = structuredClone((value.planning as SpanState | undefined) ?? null);
    },
  };
}

type MarkStepCheck = { scene: Scene; choice: Choice; local: Pick<State, 'model'> };

export function checkStagedMarkStep(proposal: MarkStepCheck, rows: NativeRows): string | null {
  const returned = readStagedMarks(geometricComponents(rows), proposal.local.model);
  return returned ? assessStagedMarkReturn(proposal, returned) : null;
}

function assessStagedMarkReturn({ local, scene: before, choice }: MarkStepCheck, after: Scene): string | null {
  if (choice.click) return !same(before.preview, after.preview) && coversX(after.preview, choice.target) ? 'preview_alignment_observed' : null;
  if (choice.input === 'ACTION2') {
    const combined = before.layers.find(layer => new Set(layer.marks.map(mark => mark.color)).size === local.model.donors.length);
    const signatures = new Set(combined?.marks.map(mark => mark.color));
    return combined && width(after.preview) < width(before.preview)
      && after.layers.some(layer => same(layer.box, combined.box) && containsSignatures(layer, signatures))
      ? 'preview_narrowed_and_marks_preserved' : null;
  }
  return newMarkedLayer(before, after) ? 'new_marked_layer_observed' : null;
}
