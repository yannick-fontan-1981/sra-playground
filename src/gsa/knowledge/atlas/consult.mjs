import { episode } from './episode.mjs';
import { localGoal, assemble } from './assembly.mjs';
import { record } from './catalogue.mjs';
import { applyForm } from './contracts.mjs';
import { bounds } from './scenarios.mjs';

// One account per decision, including intake after the command. No caller
// can supply a kernel, precomputed conclusion or an authority field.
export function account(atlas, options = {}, profile) {
  const { limit } = bounds(atlas, options, ['strategy']);
  const { strategy = 'bound', withdraw = [] } = options;
  const removed = new Set(withdraw);
  if (!['bound', 'index', 'scan', 'local'].includes(strategy)) throw Error('Unknown query strategy');
  const records = [];
  const cost = { branches: 0, applications: 0, considered: 0, questions: 0, actions: 0 };
  function ask(term, values, source = 'projection') {
    record(values, [], Object.keys(values));
    if (localGoal(term)) {
      const {
        answer,
        used,
        trace,
        absent,
        premises,
        cost: paid
      } = assemble(atlas, profile, term, values, {
        limit: limit - cost.branches,
        withdraw,
        strategy: strategy === 'bound' ? 'index' : strategy
      });
      cost.questions++;
      for (const k of ['branches', 'applications', 'considered']) cost[k] += paid[k];
      records.push({
        source,
        term,
        status: answer.status,
        reason: answer.reason,
        used,
        trace,
        ...(absent.length&&{absent}),
        premises,
        branches: paid.branches,
        value: answer.value,
        carry: answer.carry
      });
      return answer;
    }
    const candidates = atlas.find('effect', term);
    if (profile) {
      const blocked = candidates
        .map((f) => profile(f.id))
        .find((x) => !['supported', 'hypothesis'].includes(x.status));
      if (blocked) {
        const status = blocked.status === 'incompatible' ? 'incompatible' : 'missing';
        cost.questions++;
        records.push({ source, term, status, reason: 'model', model: blocked, used: [], branches: 0 });
        return { term, status, reason: 'model' };
      }
    }
    // Closed positive grounding. There is no other producer, pending
    // obligation or contrary evidence in this new scope. Do not build an
    // episode merely to read back the supplied facts. Fall back to full
    // proof search if a derived input might itself need an explanation.
    const f = candidates.length === 1 && candidates[0];
    if (
      strategy === 'bound' &&
      f &&
      !f.guards.length &&
      f.inputs.length === Object.keys(values).length &&
      f.inputs.every(
        (k) =>
          Object.hasOwn(values, k) &&
          !/^(rights|public)\./.test(k) &&
          atlas.find('effect', k).every((p) => p.guards.some((g) => !Object.hasOwn(values, g)))
      )
    ) {
      const excluded = removed.has(f.id),
        limited = cost.branches >= limit;
      const branches = Number(!excluded && !limited);
      cost.questions++;
      cost.considered++;
      cost.branches += branches;
      cost.applications += branches;
      const a = excluded
        ? { status: 'missing', reason: 'withdrawn' }
        : limited
          ? { status: 'budget', reason: 'branches' }
          : applyForm(
              f,
              f.inputs.map((k) => values[k])
            );
      records.push({
        source,
        term,
        status: a.status,
        reason: a.reason,
        used: a.status === 'found' ? [f.id] : [],
        branches,
        premises: f.inputs,
        value: a.value
      });
      return { term, ...a };
    }
    const e = episode(atlas);
    const add = Object.entries(values).map(([k, value]) => {
      if (k === term) throw Error('Cannot supply the requested conclusion');
      return { term: k, value, kind: 'assumption' };
    });
    e.revise({ add });
    const q = e.ask(term, {
      limit: limit - cost.branches,
      strategy: strategy === 'bound' ? 'index' : strategy,
      withdraw
    });
    cost.questions++;
    for (const k of ['branches', 'applications', 'considered']) cost[k] += q.cost[k];
    const a = q.answers[0];
    const used = q.proof.flatMap(
      (n) => n.methods?.filter((r) => r.status === 'found').map((r) => r.id) ?? []
    );
    records.push({
      source,
      term,
      status: a.status,
      reason: a.reason,
      used,
      branches: q.cost.branches,
      premises: q.dependencies.filter((k) => Object.hasOwn(values, k)),
      value: a.value
    });
    return a;
  }
  // Structural discovery is a look-up, not authority to execute. Always
  // return through ask so parent guards, withdrawals and limits apply.
  function lookup(effect,roles,available=false) {
    const candidates=atlas.find('output',effect).filter(f=>(!available||!removed.has(f.id))&&f.roles.length===roles.length&&
      f.roles.every((t,i)=>t.key===roles[i]));
    if(candidates.length!==1)return;
    const {output,inputs}=candidates[0];
    return {output,inputs};
  }
  return { ask, cost, records, lookup };
}
