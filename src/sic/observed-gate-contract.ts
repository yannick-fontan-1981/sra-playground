/** Gate predictions are conditional on observed pressure, never on initial openness. */
export type GateObservation = {
  controls: Record<string, {accent:number; held:boolean|undefined}>;
  gates: Record<string, {accent:number; open:boolean|undefined}>;
};
export type ObservedGateLaw = {
  control:string; accent:number; closedWhenPressed:boolean; evidence:string[];
};
export type GateLawMemory = {
  laws:Record<string, ObservedGateLaw>;
  refuted:Record<string, {law:ObservedGateLaw; reference:string}>;
};
export type GateExpectation = {
  // This contract is persisted inside a native Step. Unknown values must be
  // explicit JSON nulls; undefined is permitted only in transient projections.
  gate:string; accent:number; before:boolean|null; after:boolean|null;
};
export type OccupiedGateCondition = {
  gate:string; control:string; accent:number; held:boolean;
  status:'measured'|'unmeasured'; evidence:string[];
};

/** A live consumer scopes preservation to an occupied output. A unique matching
 * input is only a precautionary association until an isolated contrast exists.
 * An empty output carries no standing keep-open obligation. */
export function occupiedGateConditions(view:GateObservation, memory:GateLawMemory|undefined,
  occupied:ReadonlySet<string>):OccupiedGateCondition[] {
  const conditions:OccupiedGateCondition[]=[], controls=Object.entries(view.controls), gates=Object.entries(view.gates);
  for(const [gate,output] of gates) {
    if(!occupied.has(gate)||output.open===false)continue;
    const law=memory?.laws[gate], input=law&&view.controls[law.control];
    if(law&&input&&input.held!==undefined&&input.accent===output.accent&&law.accent===output.accent
      &&(output.open===undefined||output.open===(input.held!==law.closedWhenPressed))) {
      conditions.push({gate,control:law.control,accent:law.accent,held:input.held,status:'measured',evidence:[...law.evidence]});
    } else if(!law&&!memory?.refuted[gate]&&controls.length===1&&gates.length===1) {
      const [control,mark]=controls[0]!;
      if(mark.held===true&&mark.accent===output.accent)
        conditions.push({gate,control,accent:output.accent,held:true,status:'unmeasured',evidence:[]});
    }
  }
  return conditions;
}

export function emptyGateLaws():GateLawMemory {
  return {laws:{}, refuted:{}};
}

/** An isolated public contrast binds one visible control to one visible gate.
 * A later conflicting return removes that law, retaining its refutation. Other
 * gate laws and independent actor abilities are outside this ledger. */
export function observeGateLaws(memory:GateLawMemory, before:GateObservation, after:GateObservation,
  previousReference:string, reference:string):void {
  for (const [cell, law] of Object.entries(memory.laws)) {
    for (const [view, ref] of [[before, previousReference], [after, reference]] as const) {
      const gate = view.gates[cell], control = view.controls[law.control];
      if (gate?.open === undefined || control?.held === undefined) continue;
      if (gate.accent !== law.accent || control.accent !== law.accent
        || gate.open !== (control.held !== law.closedWhenPressed)) {
        memory.refuted[cell] = {law, reference:ref};
        delete memory.laws[cell];
        break;
      }
    }
  }
  const controls = Object.keys(before.controls).sort();
  if (controls.join(';') !== Object.keys(after.controls).sort().join(';')
    || controls.some(cell => before.controls[cell]!.held === undefined || after.controls[cell]!.held === undefined
      || before.controls[cell]!.accent !== after.controls[cell]!.accent)) return;
  const changed = controls.filter(cell => before.controls[cell]!.held !== after.controls[cell]!.held);
  if (changed.length !== 1) return;
  const control = changed[0]!, pressed = after.controls[control]!;
  // A single changed input does not identify an AND/OR composition when other
  // controls share its marking. The compound-condition learner owns that case.
  if (controls.filter(cell => before.controls[cell]!.accent === pressed.accent).length !== 1) return;
  for (const [cell, gate] of Object.entries(after.gates)) {
    const prior = before.gates[cell];
    if (prior?.open === undefined || gate.open === undefined || prior.accent !== gate.accent
      || gate.accent !== pressed.accent || prior.open === gate.open || memory.refuted[cell]) continue;
    memory.laws[cell] = {control, accent:gate.accent, closedWhenPressed:pressed.held !== gate.open,
      evidence:[previousReference, reference]};
  }
}

/** Occupancy is recomputed by the caller for each simulated actor placement.
 * An unmeasured gate may retain its visible value only while all matching
 * pressure inputs retain their observed values. */
export function projectGateStates(view:GateObservation, memory:GateLawMemory|undefined,
  held:ReadonlySet<string>):Record<string,boolean|undefined> {
  const result:Record<string,boolean|undefined> = {};
  for (const [cell, gate] of Object.entries(view.gates)) {
    const law = memory?.laws[cell];
    const control = law && view.controls[law.control];
    if (law && control && control.held !== undefined && law.accent === gate.accent
      && control.accent === gate.accent
      && (gate.open === undefined || gate.open === (control.held !== law.closedWhenPressed))) {
      result[cell] = held.has(law.control) !== law.closedWhenPressed;
      continue;
    }
    const inputs = Object.entries(view.controls).filter(([, input]) => input.accent === gate.accent);
    result[cell] = inputs.some(([input, value]) => value.held === undefined || value.held !== held.has(input))
      ? undefined : gate.open;
  }
  return result;
}

export function gateExpectations(view:GateObservation, before:Record<string,boolean|undefined>,
  after:Record<string,boolean|undefined>):GateExpectation[] {
  return Object.entries(view.gates).map(([gate, mark]) => ({gate, accent:mark.accent,
    before:before[gate]??null, after:after[gate]??null}));
}

/** Unknown/occluded feedback is not a confirmation and must end the prefix. */
export function verifyGateExpectations(view:GateObservation, expected:readonly GateExpectation[],
  side:'before'|'after'):boolean|null {
  let known = true;
  for (const item of expected) {
    const actual = view.gates[item.gate];
    if (actual && actual.accent !== item.accent) return false;
    if (item[side] === null || actual?.open === undefined) { known = false; continue; }
    if (actual.open !== item[side]) return false;
  }
  return known ? true : null;
}
