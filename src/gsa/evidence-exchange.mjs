// Observation is distinct from command authority. Every learner gets the
// same immutable event and can make a prediction before the public return.
// Only the author closes a pending plan. A listener never wins by proxy.
import { observedCommandKey } from '../sic/observed-command-frontier.ts';

const streams = {
  shared: () => true,
  sham: () => true,
  closed: () => false,
  transitions: (credit) => !credit,
  credits: (credit) => credit,
};

function freeze(x) {
  if (x && typeof x === 'object' && !Object.isFrozen(x)) {
    Object.freeze(x);
    for (const v of Object.values(x)) freeze(v);
  }
  return x;
}
const copy = (x) => freeze(structuredClone(x));
const snapshot = ({ rows, o, left }) => ({
  rows: Object.freeze(rows.map((row) => Object.freeze(row.slice()))),
  o: copy(o), left, inputs: Object.freeze([]),
});
const identity = ({ o }) => Object.freeze({ o: Object.freeze({
  observation_ref: o.observation_ref, frame_hash: o.frame_hash,
  revision: o.revision, levels_completed: o.levels_completed,
}) });
const command = (a) => observedCommandKey(a);
const pointOK = (b, { action_ref, data }) =>
  action_ref !== 'ACTION6' || (Number.isInteger(data?.x) && Number.isInteger(data?.y) &&
    data.y >= 0 && data.y < b.rows.length && data.x >= 0 && data.x < b.rows[data.y].length);

export class EvidenceExchange {
  #listeners = new Map();
  #pending;
  #last;
  #sequence = 0;
  #listen;
  #stream;
  #eager;
  constructor(stream = 'shared', { eager = false } = {}) {
    this.#eager = eager;
    if (!Object.hasOwn(streams, stream)) throw Error('Unknown exchange control');
    this.#stream = stream;
    this.#listen = streams[stream];
  }

  subscribe(id, listener) {
    if (this.#pending || !id || this.#listeners.has(id) || typeof listener.observe !== 'function')
      throw Error('Invalid exchange subscription');
    this.#listeners.set(id, listener);
  }

  boundary() {
    if (this.#pending) throw Error('Missing exchange return');
    this.#last = undefined;
    this.receipt = undefined;
  }

  submit(b, author, vote, proposals = [], arbitration) {
    if (this.#pending) throw Error('Overlapping exchange decisions');
    if (!author || vote.source !== b.o.observation_ref ||
        !b.o.available_action_refs.includes(vote.action.action_ref) ||
        !pointOK(b, vote.action) || command(vote.action) !== vote.command)
      throw Error('Stale or illegal decision');
    // A dormant listener needs neither pixels nor masks. Without a receiver
    // only the four public fields required to validate a return survive.
    const eligible = this.#stream === 'closed' ? [] : [...this.#listeners].filter(
      ([id, listener]) => id !== author && listener.ready?.() !== false,
    );
    const prior = this.#last;
    const before = !eligible.length && !this.#eager ? identity(b) :
      (prior && prior.o.observation_ref === b.o.observation_ref &&
       prior.o.frame_hash === b.o.frame_hash && prior.left === b.left) ? prior : Object.freeze(snapshot(b));
    const common = copy({
      seq: ++this.#sequence, author, strategy: vote.strategy, action: vote.action,
      command: vote.command, source: vote.source, prediction: !!vote.prediction,
      hypothesis: vote.simulation?.hypothesis ?? vote.induction?.revision?.hypothesis,
      ...(vote.peers?.length?{peers:vote.peers}:{}),
      ...(vote.probe?{probe:vote.probe}:{}),
      ...(vote.induction?.intent?.inference?{inference:vote.induction.intent.inference}:{}),
      ...(vote.induction?.revision?.objective?{investigation:{
        intent:vote.induction.revision.objective,span:vote.induction.revision.forecast?.length,
        bearer:vote.induction.revision.bearer,
        ...(vote.induction.revision.coincide?{coincide:vote.induction.revision.coincide,
          alternative:vote.induction.revision.alternative}:{}),
        ...(vote.induction.revision.counterfactual?{other:vote.induction.revision.counterfactual,
          first:vote.induction.revision.options,continuation:vote.induction.revision.remaining}:{}),
      }}:{}),
      proposals, arbitration,
    });
    const listeners = [];
    const expectations = {};
    for (const [id, learner] of eligible) {
      if (learner.accept?.(before, common) === false) continue;
      const forecast = learner.predict?.(before, common);
      if (forecast !== undefined) expectations[id] = copy(forecast);
      listeners.push([id, learner]);
    }
    const trial = Object.freeze({ ...common, expectations: Object.freeze(expectations) });
    this.#pending = { before, trial, listeners };
    this.receipt = undefined;
    return trial;
  }

  async settle(next, outcome, effects = []) {
    const p = this.#pending;
    if (!p) throw Error('Return without a decision');
    const { before, trial, listeners } = p;
    const gain = next.o.levels_completed - before.o.levels_completed;
    if ((gain !== 0 && gain !== 1) || !!gain !== ['credit','unexpected-credit'].includes(outcome) ||
        next.o.revision <= before.o.revision || next.o.observation_ref === before.o.observation_ref)
      throw Error('Inconsistent exchange return');
    this.#pending = undefined;
    const deliver = listeners.length > 0 && this.#listen(!!gain);
    const after = deliver || this.#eager ? Object.freeze(snapshot(next)) : identity(next);
    this.#last = deliver || this.#eager ? after : undefined;
    const changed = before.o.frame_hash !== after.o.frame_hash;
    const event = Object.freeze({
      before, after, trial, credit: !!gain, changed, outcome,
      matched: copy(effects.filter((x) => x.command === trial.command)),
    });
    const learned = {};
    if (deliver) {
      for (const [id, learner] of listeners) {
        const record = await learner.observe(event);
        // Distinguish receiving a return from changing a belief.
        learned[id] = record === undefined ? null : copy(record);
      }
    }
    return this.receipt = copy({
      seq: trial.seq, after: after.o.observation_ref, credit: !!gain, changed, outcome,
      subscribers: learned, matched: event.matched,
    });
  }
}
