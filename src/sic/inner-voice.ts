import { symbolicDigest } from '../logos-engine/v6-hash.ts';
import type { NativeProposal, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { AgentAction } from '../runtime/contracts.ts';
import type { V6AgentSnapshot } from '../runtime/v6-agent.ts';
import { readNativeResolution } from './native-resolution.ts';
import { proofSummary } from './inner-voice-proofs.ts';
import { selectionReference } from './inner-voice-common.ts';
import type { Dialogue, Prepared, VoiceAdapter, VoiceFact, VoiceRead, VoiceVerdict } from './inner-voice-common.ts';
import { createActorVoice } from './inner-voice-actors.ts';
import { createDisplayVoice } from './inner-voice-displays.ts';
import { createMaterialVoice } from './inner-voice-material.ts';

import type { CoherenceClaim } from './coherence-library.ts';
import type { Application } from './coherence-transfer.ts';

export type VoiceLocation = {level:number; action:number; use?:string};
export type VoiceEntry = VoiceLocation & {
  session:string; command:number; selected:string; returned:string;
  why?:string; check?:string;
  expectations?:CoherenceClaim[]; applications?:Application[];
  before?:Dialogue; after?:Dialogue; read?:VoiceRead; fact?:VoiceFact;
  verdicts?:Record<string,VoiceVerdict>;
  proof?: import('./inner-voice-proofs.ts').ProofDraft;
  supports?: ReturnType<typeof proofSummary>;
  source?:VoiceLocation; usedAt?:readonly VoiceLocation[];
};

function observation(ref:string, session:string, level:number, rows:NativeRows) {
  const prefix = session + ':epoch:' + level + ':revision:';
  if (!ref.startsWith(prefix)) return;
  const stamp = /^(\d+):frame:([a-f0-9]+)$/.exec(ref.slice(prefix.length));
  if (stamp && stamp[2] === symbolicDigest(rows).slice(0,16)) return Number(stamp[1]);
}

// Official progress is a public witness. It says nothing about a plan's hidden goal.
const progress: VoiceAdapter = ({plan,proposal}) => {
  if (plan.resolutionEvidence?.choice || plan.family !== proposal.kind) return;
  return {acquire: ({outcome,credit}) => {
    if (!credit || outcome.family !== plan.family
        || (outcome.reason !== 'official_boundary' && outcome.reason !== 'official_progress')) return;
    return {verdicts:{end:'confirmed'},after:{onRequest:true,question:'What tells me to stop?',
      answer:'The game credited the level. The exact winning condition may still be unknown.'}};
  }};
};
const observers = () => [createActorVoice(), createDisplayVoice(), createMaterialVoice(), progress];

// Separate from solver memory and from the asynchronous rendering queue.
// A preview can only inspect the current ticket. Only an acquisition may
// enter an observation into the history used to assess a later choice.
export class InnerVoice {
  private session?: string;
  private adapters: VoiceAdapter[] = [];
  private pending?: Omit<VoiceEntry,'returned'> & { acquire: Prepared['acquire']; revision:number };
  private lastProposal?: unknown;

  reset() {
    this.adapters = [];
    this.pending = undefined;
    this.session = undefined;
    this.lastProposal = undefined;
  }

  get selection(): Pick<VoiceEntry,'why'|'check'> | undefined {
    if (this.pending) return {why:this.pending.why,check:this.pending.check};
  }

  prepare(state: V6AgentSnapshot, action: AgentAction, before: NativeRows): Dialogue | undefined {
    const { sessionId: session, sequence, level } = state;
    if (!session || state.phase !== 'authorised_not_executed' || state.actions !== sequence) {
      this.reset();
      return;
    }
    try {
      const n = sequence + 1;
      if (session !== this.session || (this.pending && this.pending.action !== n)) {
        this.reset();
        this.session = session;
        this.adapters = observers();
      }
      const cached = this.pending;
      this.pending = undefined;
      const proposal = state.proposal as NativeProposal | null;
      const plan = readNativeResolution(state);
      const choice = plan?.resolutionEvidence?.choice;
      const at = choice?.capturedAt, index = plan?.nextIndex;
      if (!proposal || !plan || index == null || (at &&
          (at.sequence !== sequence || at.level !== level || at.stepIndex !== index))) return;
      const ref = selectionReference(plan), command = action.id;
      if (!ref || (!at && plan.resolutionEvidence?.execution?.id !== 'sic-plan:' + proposal.binding?.observation_ref)) return;
      const selected = proposal.actions[index];
      if (selected?.action_ref !== 'ACTION' + command || (action.id === 6 &&
          (selected.data?.x !== action.data.x || selected.data?.y !== action.data.y))) return;
      const revision = observation(ref,session,level,before);
      if (revision === undefined) return;
      if (cached && proposal === this.lastProposal && cached.selected === ref && cached.command === command) {
        this.pending = cached;
        return cached.before;
      }
      // Same signed ticket as the summary. Predictions are separate from verdicts.
      const step=(proposal as {steps?:{coherences?:CoherenceClaim[];applications?:Application[]}[]}).steps?.[index];
      const proof = state.voiceProof;
      const matches = proof && proof.at===ref && proof.order===n && proof.level===level && proof.revision===revision &&
        proof.index===index && proof.family===plan.family && proof.command===(action.id===6
          ? 'ACTION6:'+action.data.x+','+action.data.y : 'ACTION'+command);
      const proofOnly: VoiceAdapter = () => ({acquire:()=>({})});
      for (const adapt of matches ? [...this.adapters,proofOnly] : this.adapters) {
        const draft = adapt({session,n,level,ref,index,command,before,proposal,plan});
        if (!draft) continue;
        this.lastProposal = proposal;
        this.pending = {session,action:n,level,command,selected:ref,acquire:draft.acquire,revision,use:draft.use,
          ...(matches ? {proof:structuredClone(proof)} : {}),
          ...(step?.coherences?{expectations:structuredClone(step.coherences),applications:structuredClone(step.applications)}:{}),
          why:plan.resolutionEvidence?.why, check:plan.resolutionEvidence?.expected,
          before:draft.before && Object.freeze({...draft.before}), read:draft.read && Object.freeze({...draft.read})};
        return this.pending.before;
      }
    } catch { this.reset(); } // Missing display evidence must never block a command.
  }

  acquire(state: V6AgentSnapshot, after: NativeRows, frames: readonly NativeRows[], credit: boolean): VoiceEntry | undefined {
    const draft = this.pending;
    this.pending = this.lastProposal = undefined;
    if (!draft) return;
    try {
      const { acquire, revision, ...entry } = draft;
      if (state.sessionId !== entry.session || entry.action !== state.sequence || state.actions !== state.sequence
          || state.status === 'error') { this.reset(); return; }
      const outcome = readNativeResolution(state)?.outcome;
      const returned = outcome?.observationRef;
      if (!outcome || !returned || (state.level !== entry.level && !(credit && state.level === entry.level + 1))
          || observation(returned,entry.session,state.level,after) !== revision + 1) {
        this.reset();
        return;
      }
      const result = acquire({after, frames, outcome, credit});
      if (!result && !entry.before && !entry.read && !entry.proof) return;
      return {...entry, returned, ...result, ...(entry.proof && {supports:proofSummary(entry.proof)})};
    } catch { this.reset(); }
  }
}
