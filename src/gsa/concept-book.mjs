import { WorldGraph } from './world-schema.mjs';
import { ontology } from './ontology.mjs';
import { scenes } from './world-families.mjs';
import { Atlas, rebuild, identity } from './law-atlas.mjs';
import { questionFor } from './world-contrast.mjs';

// Journal entries contain neither frame nor original action. Claims may have
// several parents. One occurrence contributes at most once, even after restart.
export class ConceptBook {
  constructor(programs, log = []) {
    this.programs = programs;
    this.log = [];
    this.entries = new Map();
    this.suspended = new Set();
    for (const event of log) this.apply(event);
  }
  apply(event) {
    const { op, record, id } = event;
    if (op === 'observe') {
      if (!record?.ref || !record.relation || !Number.isInteger(record.fold))
        throw Error('Invalid observation');
      const old = this.entries.get(record.ref);
      if (old) {
        if (JSON.stringify(old) !== JSON.stringify(record)) throw Error('Conflict: keep both sources apart');
        return;
      }
      this.entries.set(record.ref, record);
    } else {
      if (!this.entries.has(id)) throw Error('Unbound proof');
      if (op === 'retract') this.suspended.add(id);
      else if (op === 'restore') this.suspended.delete(id);
      else throw Error('Unknown operation');
    }
    this.log.push(event);
  }
  snapshot() {
    return JSON.stringify({ version: 1, programs: this.programs, log: this.log });
  }
  static open(text) {
    const data = JSON.parse(text);
    if (data.version !== 1) throw Error('Version not supported');
    return new ConceptBook(data.programs, data.log);
  }
  materialize(excluded) {
    const events = [...this.entries.values()].sort((a, b) => (a.ref < b.ref ? -1 : a.ref > b.ref ? 1 : 0));
    const { rules } = rebuild({ version: 1, programs: this.programs, events }, excluded, this.suspended);
    const g = new WorldGraph('concepts', this.log.length, ontology);
    const root = g.node('subject', 'component');
    const intern = (id, type, fields) => {
      if (!g.nodes.has(id)) g.node(id, type, fields);
      return id;
    };
    const linked = new Set();
    function connect(from, k, to) {
      const id = JSON.stringify([from, k, to]);
      if (!linked.has(id)) g.link(from, k, to, 'evidence');
      linked.add(id);
    }
    for (const rule of rules) {
      const m = rule.meaning;
      let current = root;
      for (let i = 0; i < m.when.length; i++) {
        const guard = intern('under/' + JSON.stringify(m.when.slice(0, i + 1)), 'concept', {
          condition: m.when[i],
        });
        connect(current, 'specializes', guard);
        current = guard;
      }
      const branch = intern(identity(m), 'dependence', { score: rule.score, counterexample: rule.counter });
      connect(current, 'proposes', branch);
      const effect = intern('change/' + JSON.stringify(m.law), 'transformation', {
        expression: m.law,
        units: m.units,
      });
      connect(branch, 'predicts', effect);
      for (const w of rule.proofs) {
        const proof = intern('source/' + w.ref, 'event', w);
        connect(branch, 'supportedBy', proof);
      }
    }
    return { graph: g, atlas: new Atlas(rules) };
  }
}
export function inquiries(job, subject, branches, goals = [], risk = 0) {
  const request = questionFor(job);
  const distinct = new Set(branches.map((b) => JSON.stringify(b.v))).size;
  return request.alternatives
    .map((id) => {
      const s = scenes[id];
      const bound = !!subject;
      const predicts =
        bound && ['assembly', 'container', 'identity', 'cause', 'clock'].includes(id) && distinct >= 2;
      const relevant = goals.includes(id);
      return {
        coherence: job.id,
        entity: subject ?? null,
        roles: [s.subject, s.object],
        question: s.question,
        rivals: [s.expected, s.rival],
        mode: request.mode,
        consequences: [s.yes, s.no],
        status: !bound ? 'missing entity' : predicts ? 'compare predictions' : 'open',
        utility: predicts ? ((relevant ? 2 : 1) * (distinct - 1)) / (1 + risk) : 0,
      };
    })
    .sort((a, b) => b.utility - a.utility);
}
