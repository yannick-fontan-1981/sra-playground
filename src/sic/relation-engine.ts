import type {
  NativeCommand,
  NativeObservation,
  NativeProposal,
  NativeRows,
} from '../logos-engine/v6-native-types.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import { observedCommandKey } from './observed-command-frontier.ts';
import {
  coverageEdits,
  deliberate,
  relationQuestions,
  sharedMark,
  rules,
  type Rule,
  type Reading,
} from './relation-hypotheses.ts';
import { readCatalogue, verifyChange, type CatalogueAcquisition } from './visible-configuration-coverage.ts';
import type { SpanState } from './staged-marks.ts';
import { assessSpanStep, nextSpanStep, readSpanPose, reconsiderSpan, spanStock } from './supported-span.ts';
import { peerChange, peerExperiment, readPeers } from './visible-peer-change.ts';
import { DecisionPhases } from './decision-phases.ts';
import { relationImpact, type PositiveReading } from './relation-impact.ts';
import { CoverageObserver } from './coverage-observer.ts';
import { VoiceProofs } from './inner-voice-proofs.ts';
import { assessPersistence } from './selective-dependence.ts';

export type RelationMode = 'observe' | 'active';
type Event = NonNullable<Reading['event']>;
type Scene = NonNullable<ReturnType<typeof readCatalogue>>;
const key = (a: number[]) => a.join(',');
const actionFor = ([x, y, r, b]: readonly number[]) =>
  'ACTION6:' + Math.floor((x! + r!) / 2) + ',' + Math.floor((y! + b!) / 2);

// A regular row with one internal gap suggests a missing member, not a command.
// Reject multiple possible gaps, occupied cells and irregular spacing.
export function visibleGap(o: NativeObservation, rows: NativeRows) {
  const groups = new Map<string, number[][]>();
  for (const e of o.entities) {
    if (!e.rectangular) continue;
    const [x, y, r, b] = e.bbox;
    for (const vertical of [false, true]) {
      const id = [Number(vertical), e.palette_value, r - x, b - y, vertical ? x : y].join(',');
      const group = groups.get(id) ?? [];
      group.push([vertical ? y : x, x, y, r, b]);
      groups.set(id, group);
    }
  }
  let gap;
  for (const [id, group] of groups) {
    if (group.length < 4) continue;
    group.sort((a, b) => a[0]! - b[0]!);
    const intervals = group.slice(1).map((item, i) => item[0]! - group[i]![0]!);
    const pitch = Math.min(...intervals);
    if (
      !pitch ||
      intervals.some((d) => d !== pitch && d !== 2 * pitch) ||
      intervals.filter((d) => d === 2 * pitch).length !== 1
    )
      continue;
    const vertical = id.startsWith('1,');
    const [_, x, y, r, b] = group[intervals.indexOf(2 * pitch)]!;
    const dx = vertical ? 0 : pitch,
      dy = vertical ? pitch : 0;
    const box = [x! + dx, y! + dy, r! + dx, b! + dy];
    const colour = rows[box[1]!]![box[0]!]!;
    if (
      colour === rows[y!]![x!] ||
      !rows
        .slice(box[1], box[3]! + 1)
        .every((row) => row.slice(box[0], box[2]! + 1).every((c) => c === colour))
    )
      continue;
    if (gap) return;
    const motif = JSON.stringify([id,pitch]);
    const place = box.join(',');
    const questions = relationQuestions(o.observation_ref, [
      ...sharedMark(group[0]!.slice(1),group[1]!.slice(1),id),
      ['répétition',motif], ['place',motif,place], ['vide',place]
    ]);
    gap = { box, vertical, pitch, members: group.length, questions };
  }
  return gap;
}

function configuration(
  o: NativeObservation,
  rows: NativeRows,
  state: CatalogueAcquisition & { stopped?: number | null },
  event?: Event,
) {
  if (state.stopped === o.level_epoch || !o.available_action_refs.includes('ACTION6')) return;
  const local = state.learned?.epoch === o.level_epoch ? state.learned : undefined;
  const witness = state.witness?.epoch === o.level_epoch ? state.witness : undefined;
  const border = witness?.visitedBorder ?? local?.visitedBorder;
  const scene = readCatalogue(o, rows, border);
  if (!scene) return;
  const card = scene.cards.find(c=> key(c.values)===key(scene.current));
  const factor = scene.factors[0];
  const missing = new Set(scene.cards.map((c) => key(c.values)).filter((k) => !scene.visited.includes(k)));
  const edits =
    local?.intervention && border !== undefined
      ? coverageEdits(
          scene.current,
          scene.factors.map((f) => f.values),
          scene.factors.map((f) => actionFor(f.box)),
          missing,
        )
      : [];
  const evaluation = deliberate(
    {
      values: scene.current,
      marks: card && factor && card.values[0] === factor.active
        ? sharedMark(factor.box,card.box,'ink/'+factor.active) : [],
      reference: o.observation_ref,
      source: local?.intervention,
      event,
      correspondence: true,
      incomplete: missing.size > 0,
    },
    edits,
  );
  return { scene, border, evaluation };
}
const units = (span: SpanState, rows: NativeRows) =>
  span.layout.slots.reduce((n, s) => n + spanStock(rows, s), 0);
function poseOf(span: SpanState, rows: NativeRows) {
  const l = span.layout;
  return readSpanPose(geometricComponents(rows), l.pitch, l.h * l.pitch, l.validPaint, {
    rows,
    slots: l.slots,
  });
}
function support(o: NativeObservation, rows: NativeRows, span?: SpanState, event?: Event) {
  if (!span?.intervention || span.epoch !== o.level_epoch || span.refused || span.stopped || span.suspended)
    return;
  const pose = poseOf(span, rows);
  if (!pose) return;
  const stock = units(span, rows);
  const revised = reconsiderSpan(
    span.layout,
    pose,
    span.plan,
    span.placed,
    span.intervention,
    o.observation_ref,
    stock,
  );
  if (!revised) return;
  const beam = revised.plan[span.placed]!;
  const step = nextSpanStep(span.layout, pose, beam, false);
  if (!step || !o.available_action_refs.includes(step.action)) return;
  const matching = span.layout.slots.find(s=>s.width===pose.w && spanStock(rows,s)>0);
  const values = [pose.x, pose.w, stock];
  const axis = step.kind === 'place' ? 2 : step.kind === 'align' ? 0 : 1;
  const expected = values.slice();
  expected[axis] = axis === 2 ? stock - 1 : axis === 0 ? beam.x : beam.w;
  const evaluation = deliberate(
    {
      reference: o.observation_ref,
      values,
      marks: matching ? sharedMark(pose.box,matching.box,'width/'+pose.w) : [],
      source: span.intervention,
      event,
      correspondence: span.layout.slots.some((s) => s.width === beam.w),
      incomplete: span.placed < span.plan.length,
    },
    [
      {
        action: revised.trial.action,
        axis,
        protect: revised.trial.protect,
        expected,
        cost: revised.trial.best,
      },
    ],
  );
  return { evaluation, revised, step, pose, span };
}
export type RelationFrame = {
  ref: string;
  mode: RelationMode;
  catalogue?: ReturnType<typeof configuration>;
  span?: ReturnType<typeof support>;
  peer?: ReturnType<typeof peerExperiment>;
  gap?: ReturnType<typeof visibleGap>;
  defer?: { action: string; before: string; after: string };
};
type Result = 'confirmed' | 'contradicted' | 'suspended' | 'credit' | 'unselected';
type Receipt = {
  domain: 'settings' | 'peers' | 'supports';
  level: number;
  revision: number;
  rules: Rule[];
  questions: ReturnType<typeof relationQuestions>;
  predictions: NonNullable<ReturnType<typeof deliberate>['selected']>['trial']['predictions'];
  protect: number;
  retained: number;
  action: string;
  actual: string;
  result: Result;
  applied: boolean;
  alternatives: { action: string; cost: number }[];
};

// One instance per native session. Projections are read-only with respect to
// the action frontier. Count only witnessed decisions, never speculative calls.
export class RelationEngine {
  readonly proofs = new VoiceProofs();
  private phases = new DecisionPhases();
  expire() {
    this.proofs.expire();
    this.phases.expire();
  }
  private readonly coverage = new CoverageObserver();
  inspectCoverage() { return this.coverage.inspect(); }

  release(o:NativeObservation, p:NativeProposal, family:string, index:number, order:number) {
    const at = o.observation_ref;
    const command = observedCommandKey(p.actions[index]!);
    const frame = index === 0 && this.frame?.ref === at ? this.frame : undefined;
    const experiments = [];
    if (frame) {
      for (const [domain, evaluation] of [['supports',frame.span?.evaluation],
          ['settings',frame.catalogue?.evaluation],['peers',frame.peer?.evaluation]] as const) {
        if (!evaluation?.dependence) continue;
        const action = evaluation.selected!.edit.action;
        this.proofs.read(at,{reader:domain,...evaluation.dependence});
        experiments.push({domain,action,attributed:p.relationSource===at && command===action});
      }
    }
    this.phases.release(o,p,family,index,order);
    this.proofs.release({at,command,family,index,order,level:o.level_epoch,revision:o.revision},experiments,
      p.kind === family ? p.inputTrial : undefined,
      p.kind === family && p.binding?.level_epoch === o.level_epoch && (index || p.binding?.observation_ref === at)
        ? p.contrasts?.[index] : undefined,
      !index && p.kind===family && p.status==='proposed' && p.binding?.level_epoch===o.level_epoch &&
        p.binding?.observation_ref===at && Array.isArray(p.route_refs) && p.route_refs.includes(at)
        ? p.viability : undefined);
  }
  readonly mode: RelationMode;
  private priorPeers?: ReturnType<typeof peerChange>;
  private event?: Event;
  private frame?: RelationFrame;
  private refusal?: RelationFrame['defer'];
  private counts = Object.fromEntries(
    rules.map((id) => [id, { activated: 0, proposed: 0, applied: 0, confirmed: 0, contradicted: 0 }]),
  );
  private receipts: Receipt[] = [];
  private readings: PositiveReading[] = [];

  read(o: NativeObservation, rules: PositiveReading['rules'], proposed?:string) {
    if (!rules.length || !this.frame || this.frame.ref !== o.observation_ref) return;
    this.readings.push({at: JSON.stringify([o.level_epoch,o.revision]), rules:[...rules], proposed});
  }

  private scanned = 0;
  private gaps = 0;
  private postponed = 0;
  constructor(mode: RelationMode) {
    this.mode = mode;
  }
  prepare(
    o: NativeObservation,
    rows: NativeRows,
    state: CatalogueAcquisition,
    planning?: SpanState,
  ): RelationFrame {
    const ref = o.observation_ref;
    this.proofs.begin(ref);
    if (this.frame?.ref === ref) return this.frame;
    const event = this.event?.after === ref ? this.event : undefined;
    const gap = visibleGap(o, rows);
    const catalogue = configuration(o, rows, state, event);
    const span = support(o, rows, planning, event);
    const defer = this.refusal?.after === ref ? this.refusal : undefined;
    const peer =
      !catalogue && !span && !defer && event && this.priorPeers
        ? peerExperiment(this.priorPeers, o, rows, event)
        : undefined;
    this.frame = { ref, mode: this.mode, catalogue, span, defer, peer, gap };
    // The independent K.3 reading is never passed into the command selector.
    this.coverage.observe(o,this.frame);
    const active = new Set<Rule>([
      ...(gap?.questions.map(q=>q.id) ?? []),
      ...(catalogue?.evaluation.active ?? []),
      ...(span?.evaluation.active ?? []),
      ...(peer?.evaluation.active ?? []),
    ]);
    this.scanned++;
    if (gap) this.gaps++;
    this.read(o,[...active]);
    for (const id of active) this.counts[id]!.activated++;
    return this.frame;
  }
  returned(b:NativeObservation,a:NativeObservation,command:NativeCommand,index:number,
    result:Pick<import('../logos-engine/v6-native-types.ts').NativeAfterResult,'matched'|'seal_prefix'>={matched:null,seal_prefix:true}) {
    this.phases.returned(b,a,command,index,result);
    this.proofs.settle(b,a,observedCommandKey(command),index);
  }
  observe(
    b: NativeObservation,
    a: NativeObservation,
    command: NativeCommand,
    first: NativeRows,
    second: NativeRows,
    p: NativeProposal,
    index: number,
    answer?: import('./contrast-trial.ts').ContrastAnswer,
  ) {
    const frame = this.frame?.ref === b.observation_ref ? this.frame : undefined;
    this.frame = undefined;
    this.refusal = undefined;
    const actual = observedCommandKey(command);
    if (answer && answer.at === b.observation_ref && answer.after === a.observation_ref)
      this.proofs.answer(actual,index,answer);
    const credit = a.levels_completed > b.levels_completed;
    this.event =
      b.level_epoch === a.level_epoch && !credit
        ? { before: b.observation_ref, after: a.observation_ref, command: actual }
        : undefined;
    this.priorPeers = this.event ? peerChange(b, a, command, first, second) : undefined;
    if (!frame || index !== 0) return;
    if (p.relationDeferral === frame.defer?.action && frame.defer && actual !== frame.defer.action)
      this.postponed++;
    const span = frame.span;
    const catalogue = frame.catalogue;
    const peer = frame.peer;
    const evaluation = span?.evaluation ?? catalogue?.evaluation ?? peer?.evaluation;
    if (!evaluation?.selected) return;
    const { trial, edit } = evaluation.selected;
    const applied = p.relationSource === frame.ref && actual === edit.action;
    let result: Result = 'unselected';
    if (actual === edit.action) {
      result = credit ? 'credit' : 'suspended';
      if (this.event) {
        let values: number[] | undefined;
        let edited = false;
        if (span) {
          const next = poseOf(span.span, second);
          if (next) values = [next.x, next.w, units(span.span, second)];
          edited = !!assessSpanStep(span.span.layout, span.step, span.pose, first, second);
        } else if (peer) {
          values = readPeers(second, peer.boxes);
          edited = values[edit.axis] === edit.expected[edit.axis];
        } else if (catalogue) {
          const next = readCatalogue(a, second, catalogue.border);
          if (next && sameControls(catalogue.scene, next)) {
            values = next.current;
            edited = values[edit.axis] === edit.expected[edit.axis];
          }
        }
        const verdict = assessPersistence(trial, values, edited).selective;
        if (verdict === 'confirmed' || verdict === 'contradicted') result = verdict;
        if (result === 'confirmed' && catalogue) {
          const next = readCatalogue(a, second, catalogue.border);
          if (!next || !verifyChange(catalogue.scene, next, edit.expected)) result = 'suspended';
        }
        if (result === 'contradicted' && applied)
          this.refusal = { action: actual, before: b.observation_ref, after: a.observation_ref };
      }
    }
    for (const id of evaluation.used) {
      const count = this.counts[id]!;
      count.proposed++;
      if (applied) count.applied++;
      if (result === 'confirmed' || result === 'contradicted') count[result]++;
    }
    this.proofs.effect(b.observation_ref,a.observation_ref,actual,
      span ? 'supports' : peer ? 'peers' : 'settings',result);
    this.receipts.push({
      domain: span ? 'supports' : peer ? 'peers' : 'settings',
      level: b.level_epoch,
      revision: b.revision,
      rules: evaluation.used,
      questions: evaluation.questions,
      predictions: trial.predictions,
      protect: trial.protect,
      retained: trial.retained,
      action: edit.action,
      actual,
      result,
      applied,
      alternatives: evaluation.alternatives,
    });
  }
  report() {
    const proofs = this.proofs.report();
    const phases = this.phases.report();
    return structuredClone({
      mode: this.mode,
      scanned: this.scanned,
      gaps: this.gaps,
      postponed: this.postponed,
      counts: this.counts,
      receipts: this.receipts,
      proofs,
      phases,
      impact: relationImpact(this.readings,this.receipts,proofs,phases),
      coverage: this.coverage.report(),
    });
  }
}
function sameControls(a: Scene, b: Scene) {
  return (
    a.factors.length === b.factors.length &&
    a.factors.every(
      (f, i) =>
        key(f.values) === key(b.factors[i]!.values) && key([...f.box]) === key([...b.factors[i]!.box]),
    )
  );
}
