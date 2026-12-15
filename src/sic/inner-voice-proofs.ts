// A proof is an executed transition, not a rule, citation or strategy.
// This observer has no reference to the solver's command authority.
import type { NativeObservation } from '../logos-engine/v6-native-types.ts';
import { supportGraph, type ProofRoot, type Justification } from './inner-voice-support.ts';
import type { Coherence as Rule } from './coherence-library.ts';
import { validContrast, type ContrastAnswer, type ContrastTrial } from './contrast-trial.ts';
import type { PremiseProof } from './inner-voice-premises.ts';
import type { Viability } from './inner-voice-continuations.ts';
import type { InputTrial } from './input-trial-evidence.ts';

export type Origin = { before: string; after: string };
export const identity = (o: Origin) => JSON.stringify([o.before, o.after]);
export type Finding = {
  reader: string;
  source: Origin & { command: string };
  rules: Rule[];
  supported: Rule[];
  premises?: PremiseProof<Rule>;
  projection?: import('./selective-dependence.ts').InterventionProjection;
  independent: Rule[];
  withProof: string | null;
  withoutProof: string | null;
  predicts?: { axis: number; value: number; protect: number; retained: number };
};

// Remove every alias of the tested event in the local calculation. The caller
// supplies the same pure decision procedure that produced the real reading.
export function withdraw<T extends Origin>(facts: readonly T[], root: Origin) {
  return facts.filter((f) => f.before !== root.before || f.after !== root.after);
}

type Stamp = Pick<NativeObservation, 'observation_ref' | 'revision' | 'level_epoch' | 'levels_completed'>;
type Ticket = {
  order: number;
  level: number;
  at: string;
  revision: number;
  family: string;
  command: string;
  index: number;
};
type Source = { order: number; family: string; command: string; after: string };
export type Dependency = Finding & { from: number; producer: string };
export type ProofDraft = Ticket & {
  dependencies: Dependency[];
  inputTrial?: InputTrial;
  viability?: Viability;
  contrast?: ContrastTrial;
  experiments: { domain: string; action: string; attributed: boolean }[];
};
export type ProofResult = 'confirmed' | 'contradicted' | 'suspended' | 'credit' | 'unselected';
type Return = { answer?: ContrastAnswer; after: string; credit: boolean; effects: { domain: string; verdict: ProofResult }[] };

// Condition on the actual public decision. Each local withdrawal establishes
// necessity for that reading only. No claim about the winning policy follows.
export function explainProofDraft(draft:ProofDraft) {
  const roots=new Map<string,ProofRoot>();
  roots.set('scene',{id:'scene',kind:'observation'});
  const edges:Justification[]=[];
  const readers=new Map<string,Set<string>>();
  for(const d of draft.dependencies){
    const id=identity(d.source);
    roots.set(id,{id,kind:'transition',matched:true,readable:true});
    const key=JSON.stringify([d.reader,d.withProof]);
    const premises=readers.get(key)??new Set<string>();
    readers.set(key,premises);
    if (d.premises) {
      // A claim may follow from several other claims but they still cite
      // the same transition. Scene-only premises survive its withdrawal.
      const node = (rule:Rule) => JSON.stringify([key,id,rule]);
      for (const basis of d.premises.basis) {
        const claim = node(basis.id);
        const all = d.independent.includes(basis.id) ? ['scene'] : ['scene',id];
        edges.push({claim,all,rule:basis.id,version:'premise-v1'});
        premises.add(claim);
      }
      for (const derived of d.premises.derived) {
        for (const parent of derived.from)
          edges.push({claim:node(derived.id),all:[node(parent)],rule:derived.id,version:'implication-v1'});
      }
      continue;
    }
    for(const rule of d.supported) {
      const claim=JSON.stringify([key,id,rule]);
      edges.push({claim,all:['scene',id],rule,version:'local-withdrawal-v1'});
      premises.add(claim);
    }
  }
  for(const [claim,all] of readers) if(all.size)
    edges.push({claim,all:[...all],rule:'reader-premises',version:'1'});
  const graph=supportGraph(draft.at,[...roots.values()],edges);
  return {graph,readers:[...readers.keys()]};
}

export function proofSummary(draft:ProofDraft){
  const {graph,readers}=explainProofDraft(draft);
  return readers.map(key=>({reader:JSON.parse(key)[0] as string, status:graph.explain(key).status,
    ...graph.provenance(key)}));
}

export class VoiceProofs {
  private history = new Map<string, Source>();
  // A boundary is never a generic in-level observation. Only an explicit
  // credit premise can cite the single preceding level's last ticket.
  private boundary?: Source & { before: string; nextLevel: number };
  private retainedControls = new Map<string, Source>();
  private completed?: Map<string, Source>;

  private clearSources() {
    this.history.clear();
    this.retainedControls.clear();
    this.completed = this.boundary = undefined;
  }

  // At reconciliation keep only the exact observations that functional
  // memory still attests. These can never satisfy an ordinary local read.
  retainControls(at:string, controls:import('./functional-memory.ts').FunctionalView['controls']) {
    if (!this.completed || this.boundary?.after !== at) return;
    const kept = new Map<string,Source>();
    for (const bank of controls ?? []) for (const effect of bank.effects) {
      const s = this.completed.get(effect.ref);
      if (s && effect.verdicts.remote === 'confirmed' && s.after === effect.evidence && s.command === effect.actionTested && s.family === effect.owner)
        kept.set(effect.ref,s);
    }
    this.retainedControls = kept;
    this.completed = undefined;
  }
  private reads = new Map<string, Finding>();
  private context?: string;
  private expected?: string;
  private pending?: ProofDraft;
  private rows: (ProofDraft & Return)[] = [];

  expire() {
    this.context = this.expected = this.pending = undefined;
    this.clearSources();
    this.reads.clear();
  }

  effect(at: string, after: string, command: string, domain: string, verdict: ProofResult) {
    const row = this.rows.find((r) => r.at === at && r.after === after && r.command === command);
    if (
      !row ||
      !row.experiments.some((e) => e.domain === domain) ||
      row.effects.some((e) => e.domain === domain)
    )
      return;
    row.effects.push({ domain, verdict });
  }

  answer(command:string,index:number,answer:ContrastAnswer) {
    if (!Number.isFinite(answer.outcome)) return;
    const row=this.rows.find(r=>r.at===answer.at && r.after===answer.after && r.index===index && r.command===command);
    if (row?.contrast?.selected && !row.answer) row.answer={...answer};
  }

  begin(ref: string) {
    if (this.context === ref) return;
    this.pending = undefined;
    this.reads.clear();
    this.context = ref;
    if (this.expected !== ref) {
      this.clearSources();
    }
  }

  read(ref: string, f: Finding) {
    if (
      this.context !== ref ||
      this.pending ||
      !f.source.before ||
      !f.source.after ||
      f.source.before === f.source.after ||
      !f.supported.length
    )
      return;
    this.reads.set(JSON.stringify([f.reader, identity(f.source), f.withProof]), f);
  }

  private bindTrial(ticket: Ticket, trial: InputTrial): Dependency[] | undefined {
    if (ticket.index || trial.at !== ticket.at || trial.action !== ticket.command ||
        trial.action === trial.original || trial.candidates < 2 || !trial.sources.length) return;
    const result: Dependency[] = [];
    for (const source of trial.sources) {
      const proof = source.credit
        ? this.boundary?.nextLevel === ticket.level && this.boundary.before === source.before ? this.boundary : undefined
        : this.history.get(source.before) ?? (source.controlOwner ? this.retainedControls.get(source.before) : undefined);
      const rule = source.rules[0];
      if (!proof || proof.after !== source.after || proof.command !== source.command || proof.order >= ticket.order ||
          (source.controlOwner && (proof.family !== source.controlOwner || proof.family === ticket.family)) ||
          !rule || !trial.without[rule] || result.some(d => d.from === proof.order)) return;
      result.push({
        reader: ticket.family, source: {before: source.before, after: source.after, command: source.command},
        rules: trial.rules, supported: source.rules, independent: [],
        withProof: trial.action, withoutProof: trial.without[rule]!,
        from: proof.order, producer: proof.family,
      });
    }
    if (trial.rules.some(rule => !result.some(d => d.supported.includes(rule)))) return;
    return result;
  }

  release(ticket: Ticket, experiments: ProofDraft['experiments'], trial?: InputTrial, contrast?: ContrastTrial|null, viability?: Viability) {
    this.begin(ticket.at);
    const dependencies: Dependency[] = [];
    for (const f of this.reads.values()) {
      const s = this.history.get(f.source.before);
      if (s && s.after === f.source.after && s.command === f.source.command && s.order < ticket.order)
        dependencies.push({ ...f, from: s.order, producer: s.family });
    }
    const bound = trial && this.bindTrial(ticket, trial);
    if (bound) dependencies.push(...bound);
    this.pending = { ...ticket, dependencies, experiments, ...(bound ? { inputTrial:trial } : {}),
      ...(contrast && validContrast(contrast,ticket.command) ? {contrast} : {}),
      ...(!ticket.index && viability?.history===ticket.at && viability.rows.some(t=>t.command===ticket.command)
        ? {viability:structuredClone(viability)} : {}) };
  }

  get draft() {
    const d = this.pending;
    return d && (d.dependencies.length || d.experiments.length || d.contrast) ? d : undefined;
  }

  settle(b: Stamp, a: Stamp, command: string, index: number) {
    const ticket = this.pending;
    this.pending = undefined;
    this.reads.clear();
    if (!ticket) return;
    this.expected = undefined;
    if (
      ticket.at !== b.observation_ref ||
      ticket.revision !== b.revision ||
      ticket.index !== index ||
      ticket.level !== b.level_epoch ||
      ticket.command !== command ||
      a.revision !== b.revision + 1 ||
      !a.observation_ref ||
      a.observation_ref === b.observation_ref
    ) {
      this.clearSources();
      return;
    }
    const credit = a.levels_completed > b.levels_completed;
    const after = a.observation_ref;
    if (ticket.dependencies.length || ticket.experiments.length || ticket.contrast || ticket.viability)
      this.rows.push({ ...ticket, after, credit, effects: [] });
    if (credit || a.level_epoch !== b.level_epoch) {
      if (a.levels_completed === b.levels_completed + 1 && a.level_epoch === b.level_epoch + 1) {
        this.completed = this.history;
        for (const [ref,control] of this.retainedControls) this.completed.set(ref,control);
        this.retainedControls.clear();
        this.history = new Map();
        this.expected = after;
        this.boundary = { before: ticket.at, after, command, family:ticket.family, order:ticket.order, nextLevel:a.level_epoch };
      } else this.clearSources();
      return;
    }
    this.expected = after;
    this.history.set(ticket.at, { order: ticket.order, family: ticket.family, command, after });
  }

  report() {
    return structuredClone(this.rows);
  }
}
