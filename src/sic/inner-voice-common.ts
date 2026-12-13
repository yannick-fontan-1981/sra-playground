import type { VoiceLocation, VoiceEntry } from './inner-voice.ts';
import type { NativeRows, NativeProposal } from '../logos-engine/v6-native-types.ts';
import type { NativeResolution } from './native-resolution.ts';
export type VoiceVerdict = 'suspended'|'unknown'|'not-tested'|'confirmed'|'contradicted';
export type Claim = {id:string;needs:string[];tested:boolean|null;witness:boolean|null};
export type Contract = {premises:Record<string,boolean|null|undefined>;claims:Claim[];goal:string;boundary:boolean;handled:boolean};
export type VoiceFact = {session:string;scope:string;subject:string;property:string;version:string;before:string;after:string;order:number;verdict:VoiceVerdict};
export type VoiceRead = Omit<VoiceFact,'order'|'verdict'>;
export type Dialogue = {question:string;answer?:string;revision?:string; onRequest?:boolean; suspended?:boolean};
export type VoiceInput = {session:string;n:number;level:number;ref:string;index:number;command:number;
  before:NativeRows;proposal:NativeProposal;plan:NativeResolution};
export type VoiceReturn = {after: NativeRows; frames:readonly NativeRows[]; outcome: NonNullable<NativeResolution['outcome']>; credit:boolean};
export type Prepared = {
  before?:Dialogue; read?:VoiceRead; use?:string;
  acquire:(r:VoiceReturn)=>{after?:Dialogue;fact?:VoiceFact;verdicts?:Record<string,VoiceVerdict>}|undefined
};
export type VoiceAdapter = (input:VoiceInput)=>Prepared|undefined;

// Pure observer. Adapters own the meaning of the tokens and the execution of a proposal.
// A witness can refute a prediction only if the test actually took place.
export function review({premises, claims, goal, boundary, handled}: Contract) {
  const ids = claims.map(c => c.id);
  if (!ids.includes(goal) || new Set(ids).size !== ids.length ||
      claims.some(c => !c.id || !Array.isArray(c.needs))) throw Error('ambiguous contract');
  const missing = Object.fromEntries(claims.map(({id, needs}) =>
    [id, needs.filter(key => !Object.hasOwn(premises,key) || premises[key] !== true)]));
  const verdicts = Object.fromEntries<VoiceVerdict>(claims.map(({id, tested, witness}) => [
    id, missing[id]!.length ? 'suspended' :
      tested === false ? 'not-tested' :
      tested !== true || typeof witness !== 'boolean' ? 'unknown' :
      witness ? 'confirmed' : 'contradicted'
  ]));
  const keep = ids.filter(id => verdicts[id] === 'confirmed');
  const reopen = ids.filter(id => verdicts[id] !== 'confirmed');
  const suspend = reopen.filter(id => ['suspended','unknown'].includes(verdicts[id]!));
  const has = (verdict:VoiceVerdict) => Object.values(verdicts).includes(verdict);
  // The owner may have already handled the distinction. Preserve the audit, skip the interruption.
  const trigger = !boundary || handled || keep.includes(goal) ? null :
    has('suspended') ? 'premise' : keep.length && reopen.length ? 'partial' :
    has('unknown') ? 'uncertain' : has('contradicted') ? 'contradiction' : null;
  return {verdicts, missing, trigger, propose:{keep, reopen, suspend}};
}

// CR03. Exposure to a different test does not guarantee information gain.
// A missing terminal, or an unverified comparison, cannot justify a veto.
export function repeat({repeated, terminal, tried, gain, comparable}: {repeated?:boolean|null; terminal?:string|null; tried?:readonly string[]|null; gain?:boolean|null; comparable?:boolean|null}) {
  if (repeated === false) return {verdict:'first', trigger:null};
  const verdict = repeated !== true || comparable !== true || terminal == null ||
      terminal === '' || !Array.isArray(tried) ? 'unknown' :
    gain === true ? 'progress' : !tried.includes(terminal) ? 'new' :
    gain === false ? 'redundant' : 'unknown';
  return {verdict, trigger:'repeat'};
}

// The ordinary observer has no counterfactual command and cannot establish a decision change.
export function consumes(fact: VoiceFact, read: VoiceRead, session: string, action: number, citations: readonly string[]): boolean {
  const keys = ['session', 'scope', 'subject', 'property', 'version', 'before', 'after'] as const;
  return fact.session === session && fact.verdict === 'confirmed'
    && Number.isSafeInteger(fact.order) && fact.order > 0 && Number.isSafeInteger(action) && fact.order < action
    && fact.before !== fact.after && citations.includes(fact.after)
    && keys.every(key => typeof fact[key] === 'string' && fact[key].trim() !== '' && fact[key] === read[key]);
}


// Resolve in a fresh projection. A shorter history cannot inherit a future link.
export function voiceLinks(steps: Iterable<{voice?:VoiceEntry; choice?:{evidence:readonly string[]}}>) {
  const facts = new Map<string, VoiceEntry | null>();
  const targets = new Map<number,VoiceLocation[]>();
  const sources = new Map<number,VoiceLocation>();
  const consumers = [];
  for (const item of steps) {
    const v = item.voice;
    if (v?.fact && v.fact.order === v.action && v.fact.session === v.session
        && v.fact.before === v.selected && v.fact.after === v.returned) {
      facts.set(v.returned, facts.has(v.returned) ? null : v);
    }
    if (v?.read && item.choice) consumers.push({v, read:v.read, choice:item.choice});
  }
  for (const {v, read, choice} of consumers) {
    const source = facts.get(read.after);
    if (!source?.fact || !consumes(source.fact,read,v.session,v.action,choice.evidence)) continue;
    sources.set(v.action,{level:source.level,action:source.action});
    const uses = targets.get(source.action) ?? [];
    uses.push({level:v.level,action:v.action,...(v.use && {use:v.use})});
    targets.set(source.action,uses);
  }
  return (v:VoiceEntry):VoiceEntry => ({...v,source:sources.get(v.action),usedAt:targets.get(v.action)});
}

// Some sealed executions carry a plan and a guard, without a compositional
// choice. They support effect checks only. Never manufacture a choice or read.
export function selectionReference(plan: NativeResolution | null) {
  const evidence = plan?.resolutionEvidence;
  if (evidence?.choice) return evidence.choice.capturedAt.observationRef;
  const execution = evidence?.execution;
  if (!plan || !execution || execution.index !== plan.nextIndex || !execution.id.startsWith('sic-plan:')) return;
  const start = execution.id.slice('sic-plan:'.length);
  if (execution.index === 0) return start;
  const ref = plan.outcome?.observationRef;
  const match = /^(.+:epoch:\d+:revision:)(\d+):frame:[a-f0-9]+$/.exec(start);
  if (match && ref?.startsWith(match[1]! + (Number(match[2]) + execution.index) + ':frame:')) return ref;
}
