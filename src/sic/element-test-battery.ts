import type { NativeCommand } from '../logos-engine/v6-native-types.ts';

// A row is an exact public starting configuration. Its observations are comparable
// even when the same input has a different effect in a neighbouring configuration.
export type TestInput = {
  command: NativeCommand;
  prediction: string;
  inverse?: NativeCommand;
  changesCondition?: 'selected_actor' | 'actor_position';
  risk: 'selection' | 'clear_step' | 'unmeasured' | 'manipulation';
};
type Comparison = { anchor: string; evidence: string; condition: 'selected_actor' | 'actor_position' };
type Result = { after: string; evidence: string; changes: string[]; signature?: string[]; counterexample?: string;
  comparison?: Comparison & { sameVisibleChanges: boolean } };
type Row = {
  elements: string[];
  inputs: string[];
  results: Record<string, Result>;
  inconclusive?: Record<string, { evidence:string; reason:string }>;
};
type RecoveryMethod = 'undo' | 'level_reset' | 'physical_return';
export type BatteryMemory = {
  rows: Record<string, Row>;
  edges: Record<string, Record<string, { command: NativeCommand; to: string; evidence: string; contradicted?: boolean }>>;
  pending?: { anchor: string; inverse?: NativeCommand; at: string; recovery: string; inverseTarget?: string; condition?: Comparison['condition']; resumeInput?: string };
  awaitingUndo?: true;
  lastRecovery?: { method:RecoveryMethod; anchor:string; reference:string; restored:boolean };
  suspendedReferences?: Record<string,{reference:string;reason:string}>;
};
export type BatteryDecision = {
  phase: 'measure' | 'return';
  from: string;
  anchor: string;
  expectedAfter?: string;
  command: NativeCommand;
  prediction: string;
  recovery: string;
  alternatives: number;
  returnCommands?: number;
  fallback?: readonly ['undo_if_checkpoint_available','reset_and_replay_if_level_recoverable'];
  evidence: string[];
  inverse?: NativeCommand;
  comparison?: Comparison;
  hypotheses?: readonly [string,string];
  resumeInput?: string;
};
export const emptyBattery = (): BatteryMemory => ({ rows: {}, edges: {} });
export const inputKey = (c: NativeCommand) => JSON.stringify([c.action_ref, Object.entries(c.data).sort()]);
const riskOrder = { selection: 0, clear_step: 1, unmeasured: 2, manipulation: 3 };

function returnPath(m: BatteryMemory, start: string, anchor: string, remaining: number, inputs?: TestInput[]) {
  const queue = [{ state: start, route: [] as { command: NativeCommand; evidence: string }[] }];
  const visited = new Set([start]);
  for (let cursor = 0; cursor < queue.length; cursor++) {
    const { state, route } = queue[cursor]!;
    if (route.length >= remaining) continue;
    for (const edge of Object.values(m.edges[state] ?? {})) {
      if (edge.contradicted || visited.has(edge.to)) continue;
      if (!route.length && inputs && !inputs.some(input => inputKey(input.command) === inputKey(edge.command))) continue;
      const path = [...route, edge];
      if (edge.to === anchor) return path;
      visited.add(edge.to);
      queue.push({ state: edge.to, route: path });
    }
  }
}

export function planElementTest(m: BatteryMemory, state: string, inputs: TestInput[], remaining: number,
  start: boolean, evidence: string[]): BatteryDecision | undefined {
  if (remaining < 1) return;
  const pending = m.pending;
  const anchorRow = pending && m.rows[pending.anchor];
  const outstanding = anchorRow?.inputs.filter(key => !anchorRow.results[key] && !anchorRow.inconclusive?.[key]).length ?? 0;
  if (pending && outstanding && state !== pending.anchor) {
    // Keep one move for the experiment that justifies going back.
    const route = returnPath(m, state, pending.anchor, remaining - 1, inputs);
    const inverse = remaining > 1 && pending.at === state ? inputs.find(input =>
      pending.inverse && inputKey(input.command) === inputKey(pending.inverse)) : undefined;
    // Budget the contrast, its inverse, the route home and one further input.
    const changeBack = route?.length ?? (inverse ? 1 : Infinity);
    const contrast = pending.condition && pending.at === state && inputs.find(input => {
      const key = inputKey(input.command), predicted = m.edges[state]?.[key];
      if (input.risk !== 'clear_step' || !anchorRow?.results[key] || anchorRow.results[key]!.counterexample
        || m.rows[state]?.results[key] || m.rows[state]?.inconclusive?.[key]) return false;
      const verified = predicted && !predicted.contradicted && (predicted.to === pending.anchor
        || returnPath(m,predicted.to,pending.anchor,remaining-2));
      return remaining >= 3 && (verified || input.inverse && remaining >= changeBack + 3);
    });
    if (contrast) {
      const reference = anchorRow!.results[inputKey(contrast.command)]!;
      return { phase: 'measure', from:state, anchor: pending.anchor, command: contrast.command,
        prediction: 'same_input_after_changing_' + pending.condition + '_preserves_or_changes_the_measured_effects',
        alternatives: outstanding, evidence: [...evidence,reference.evidence],
        comparison: {anchor:pending.anchor,evidence:reference.evidence,condition:pending.condition!},
        hypotheses: ['response_is_invariant_after_the_selected_change','response_depends_on_the_selected_change'],
        ...(contrast.inverse?{inverse:contrast.inverse}:{}),
        ...(pending.resumeInput?{resumeInput:pending.resumeInput}:{}),
        recovery: contrast.inverse ? 'verify_inverse_then_restore_reference' : 'witnessed_return_from_predicted_outcome' };
    }
    if (route || inverse) return {
      phase: 'return', from:state, anchor: pending.anchor, command: route?.[0]!.command ?? inverse!.command,
      expectedAfter: route ? m.edges[state]![inputKey(route[0]!.command)]!.to : pending.inverseTarget??pending.anchor,
      prediction: 'restore_the_reference_configuration_before_comparing_the_next_input',
      recovery: route ? 'witnessed_return_path' : 'test_one_predicted_inverse',
      alternatives: outstanding, returnCommands:route?.length ?? 1, evidence: route?.map(edge => edge.evidence) ?? evidence,
    };
  }
  if (!start && !(pending?.anchor === state && outstanding)) return;
  const row = m.rows[state];
  const open = inputs.filter(input => {
    const key=inputKey(input.command);
    const previous=m.edges[state]?.[key];
    return !row?.results[key] && !row?.inconclusive?.[key] && !(previous?.to===state && !previous.contradicted);
  }).map(input => {
    const edge = m.edges[state]?.[inputKey(input.command)];
    const route = edge && !edge.contradicted && (edge.to === state ? []
      : returnPath(m,edge.to,state,Infinity));
    return { input, cost:Array.isArray(route) ? route.length : undefined,
      refs:Array.isArray(route) ? [edge!.evidence,...route.map(e=>e.evidence)] : [] };
  });
  const hasBaseline=!!row&&inputs.some(input=>input.risk==='clear_step'
    &&row.results[inputKey(input.command)]&&!row.results[inputKey(input.command)]!.counterexample);
  const usableContrast=(p:typeof open[number])=>hasBaseline&&p.input.changesCondition==='selected_actor'
    &&p.input.inverse!==undefined&&remaining>=5;
  open.sort((a,b) => Number(usableContrast(b))-Number(usableContrast(a)) || (a.cost ?? Infinity) - (b.cost ?? Infinity) || riskOrder[a.input.risk] - riskOrder[b.input.risk]);
  const chosen = open[0], next = chosen?.input;
  if (!chosen || !next || (open.length > 1 && remaining === 1)) return;
  if (open.length > 1 && chosen.cost!==undefined && remaining < chosen.cost + 2) return;
  return {
    phase: 'measure', from:state, anchor: state, command: next.command, prediction: next.prediction,
    recovery: chosen.cost!==undefined ? 'witnessed_return_from_predicted_outcome' : next.inverse ? 'inverse_to_verify_against_reference'
      : 'return_unproven_may_require_undo_or_level_reset',
    ...(chosen.cost===undefined && !next.inverse
      ? {fallback:['undo_if_checkpoint_available','reset_and_replay_if_level_recoverable'] as const} : {}),
    ...(next.inverse ? {inverse:next.inverse} : {}), alternatives: open.length - 1,
    ...(chosen.cost!==undefined ? {returnCommands:chosen.cost} : {}), evidence:[...evidence,...chosen.refs],
  };
}

export function observeBatteryRecovery(m: BatteryMemory, method:RecoveryMethod, state:string, reference:string) {
  delete m.awaitingUndo;
  const p = m.pending;
  if (!p) return;
  const restored = state === p.anchor;
  m.lastRecovery = {method,anchor:p.anchor,reference,restored};
  m.pending = {anchor:p.anchor,at:state,...(p.resumeInput ? {resumeInput:p.resumeInput} : {}),recovery:restored ? 'reference_restored'
    : method==='level_reset' ? 'reset_observed_replay_to_reference_still_needed'
      : method==='undo' ? 'undo_did_not_restore_reference' : 'physical_return_did_not_restore_reference'};
}

/** A verified preparation may make returning to an old comparison reference
 * incompatible with the result just acquired. Keep its rows and observations;
 * only stop demanding that reference as the next action. No input is marked
 * tested, refuted or impossible by this suspension. */
export function suspendElementReference(m:BatteryMemory,anchor:string,reference:string,reason:string):boolean {
  if(m.pending?.anchor!==anchor)return false;
  (m.suspendedReferences??={})[anchor]={reference,reason};
  delete m.pending;
  return true;
}

function batteryRow(m:BatteryMemory, state:string, elements:string[], inputs:TestInput[]):Row {
  if (m.rows[state]) return m.rows[state];
  const row:Row={elements,inputs:inputs.map(i=>inputKey(i.command)),results:{}};
  for (const key of row.inputs) {
    const edge=m.edges[state]?.[key];
    if (edge?.to===state && !edge.contradicted) row.results[key]={after:state,evidence:edge.evidence,changes:[]};
  }
  return m.rows[state]=row;
}

export function recordInterruptedTest(m: BatteryMemory, decision: BatteryDecision,
  evidence: string, reason: string, elements: string[], inputs: TestInput[]) {
  const row=batteryRow(m,decision.from,elements,inputs);
  (row.inconclusive ??= {})[inputKey(decision.command)]={evidence,reason};
  m.pending={anchor:decision.anchor,at:decision.from,recovery:'reference_must_be_reobserved_after_undo_or_reset'};
}

export function recordBatteryEdge(m: BatteryMemory, state: string, command: NativeCommand, to: string, evidence: string) {
  const edges = m.edges[state] ??= {};
  const key = inputKey(command), previous = edges[key];
  if (!previous) edges[key] = { command, to, evidence };
  else if (previous.to !== to) previous.contradicted = true;
  const measured=m.rows[state]?.results[key];
  if (measured && measured.after !== to) measured.counterexample=evidence;
}

export function recordElementTest(m: BatteryMemory, decision: BatteryDecision, state: string, after: string,
  evidence: string, elements: string[], inputs: TestInput[], changes: string[], condition?: Comparison['condition'],
  signature?: string[]) {
  recordBatteryEdge(m, state, decision.command, after, evidence);
  if (decision.phase === 'return') {
    if (m.pending) {
      delete m.pending.inverse;
      delete m.pending.inverseTarget;
      m.pending.at = after;
      m.pending.recovery = after === decision.anchor ? 'reference_restored'
        : after === decision.expectedAfter ? 'witnessed_return_in_progress'
        : 'reference_not_restored_replan_from_observed_state';
    }
    return;
  }
  const row = batteryRow(m,state,elements,inputs);
  const key = inputKey(decision.command), prior = row.results[key];
  const baseline = decision.comparison && m.rows[decision.comparison.anchor]?.results[key];
  const previousEffects=baseline?.signature??baseline?.changes;
  const measuredEffects=signature??changes;
  row.results[key] = { after, evidence, changes, ...(signature?{signature}:{}), ...(prior && prior.after !== after ? { counterexample: prior.evidence } : {}),
    ...(baseline && decision.comparison ? {comparison:{...decision.comparison,
      sameVisibleChanges: measuredEffects.length===previousEffects!.length && measuredEffects.every(x=>previousEffects!.includes(x))}} : {}) };
  m.pending = { anchor: decision.anchor, at: after,
    ...(decision.resumeInput ? {resumeInput:decision.resumeInput} : {}),
    ...(!decision.comparison && condition ? {condition,...(decision.inverse ? {inverse:decision.inverse} : {})} : {}),
    ...(decision.comparison && condition==='actor_position' && decision.inverse
      ? {inverse:decision.inverse,inverseTarget:decision.from} : {}),
    recovery: after === decision.anchor ? 'reference_preserved'
      : returnPath(m,after,decision.anchor,Infinity) ? 'witnessed_return_path_available'
      : condition && decision.inverse && !decision.comparison
      ? 'inverse_requires_confirmation' : 'no_verified_return_may_require_undo_or_level_reset' };
}
