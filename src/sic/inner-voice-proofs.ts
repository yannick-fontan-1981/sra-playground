// A proof is an executed transition, not a rule, citation or strategy.
// This observer has no reference to the solver's command authority.
import type { NativeObservation } from '../logos-engine/v6-native-types.ts';
import { supportGraph, type ProofRoot, type Justification } from './inner-voice-support.ts';
import type { Rule } from './relation-hypotheses.ts';

export type Origin = { before: string; after: string };
export const identity = (o: Origin) => JSON.stringify([o.before, o.after]);
export type Finding = {
  reader: string;
  source: Origin & { command: string };
  rules: Rule[];
  supported: Rule[];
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
  experiments: { domain: string; action: string; attributed: boolean }[];
};
export type ProofResult = 'confirmed' | 'contradicted' | 'suspended' | 'credit' | 'unselected';
type Return = { after: string; credit: boolean; effects: { domain: string; verdict: ProofResult }[] };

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
  private reads = new Map<string, Finding>();
  private context?: string;
  private expected?: string;
  private pending?: ProofDraft;
  private rows: (ProofDraft & Return)[] = [];

  expire() {
    this.context = this.expected = this.pending = undefined;
    this.history.clear();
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

  begin(ref: string) {
    if (this.context === ref) return;
    this.pending = undefined;
    this.reads.clear();
    this.context = ref;
    if (this.expected !== ref) this.history.clear();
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

  release(ticket: Ticket, experiments: ProofDraft['experiments']) {
    this.begin(ticket.at);
    const dependencies: Dependency[] = [];
    for (const f of this.reads.values()) {
      const s = this.history.get(f.source.before);
      if (s && s.after === f.source.after && s.command === f.source.command && s.order < ticket.order)
        dependencies.push({ ...f, from: s.order, producer: s.family });
    }
    this.pending = { ...ticket, dependencies, experiments };
  }

  get draft() {
    const d = this.pending;
    return d && (d.dependencies.length || d.experiments.length) ? d : undefined;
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
      this.history.clear();
      return;
    }
    const credit = a.levels_completed > b.levels_completed;
    const after = a.observation_ref;
    if (ticket.dependencies.length || ticket.experiments.length)
      this.rows.push({ ...ticket, after, credit, effects: [] });
    if (credit || a.level_epoch !== b.level_epoch) {
      this.history.clear();
      return;
    }
    this.expected = after;
    this.history.set(ticket.at, { order: ticket.order, family: ticket.family, command, after });
  }

  report() {
    return structuredClone(this.rows);
  }
}
