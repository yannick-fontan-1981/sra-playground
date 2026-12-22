import { Beliefs } from './revisable-world.mjs';
import { equal } from './learn-motion.mjs';
import { diff } from './observable-properties.mjs';

const same = (a, b) => a === b || (!!a && !!b && equal(a.u, b.u) && equal(a.v, b.v));
const matches = (t, terms) => terms.every(([key, value]) => t[key] === value);

// A contradiction can refute a local consequence without erasing its
// parent law. Find a shortest separating condition on public predicates.
// Opposite labels at the very same description rule out a separation.
export function distinguish(positive, others) {
  if (!others.length) return null;
  const keys = Object.keys(positive).filter((k) => typeof positive[k] === 'boolean');
  for (const width of [1, 2]) {
    for (const [i, k] of keys.entries()) {
      for (const other of width === 1 ? [null] : keys.slice(i + 1)) {
        const terms = [k, other].filter(Boolean).map((name) => [name, positive[name]]);
        if (others.every((t) => !matches(t, terms))) return terms;
      }
    }
  }
  return null;
}

export class MotionJournal {
  constructor() {
    this.proof = new Beliefs();
    this.entries = new Map();
    this.log = [];
  }
  put(key, value, reason) {
    const previous = this.entries.get(key);
    if (previous && this.proof.explain(previous.claim).valid) {
      if (same(previous.value, value)) return;
      this.proof.apply({ kind: 'suspend', id: previous.id });
    }
    const id = 'e' + this.log.length;
    const claim = this.proof.define('c' + this.log.length, value);
    this.proof.justify(id, claim, [], reason);
    this.entries.set(key, { id, claim, value });
    this.log.push({ key, id, replaced: previous?.id ?? null, reason });
  }
  get(key) {
    const e = this.entries.get(key);
    return e && this.proof.explain(e.claim).valid ? e.value : undefined;
  }
}
export class LocalMotion {
  constructor() {
    this.journal = new MotionJournal();
    this.samples = new Map();
    this.patches = new Map();
  }
  add(id, scene, t, parent, observed) {
    const bucket = this.samples.get(id) ?? [];
    bucket.push({ scene, t, observed });
    this.samples.set(id, bucket);
    this.journal.put(JSON.stringify([id, scene]), observed, 'observed');
    const retained = bucket.filter((s) => !same(s.observed, observed)).map((s) => s.t);
    const terms = distinguish(t, retained);
    // Recheck all previous exceptions when a new fact arrives.
    const patches = (this.patches.get(id) ?? []).filter(
      (p) => same(p.value, observed) || !matches(t, p.terms),
    );
    if (!same(observed, parent) && terms && observed !== null) {
      patches.push({ terms, value: observed });
    }
    this.patches.set(id, patches);
    return terms;
  }
  predict(id, scene, t, parent) {
    const value = this.journal.get(JSON.stringify([id, scene]));
    if (value !== undefined) return { value, source: 'observed' };
    const patches = (this.patches.get(id) ?? []).filter((p) => matches(t, p.terms));
    if (patches.length && patches.every((p) => same(p.value, patches[0].value)))
      return { value: patches[0].value, source: 'condition' };
    return { value: parent, source: 'translation' };
  }
}
export function displacement(value) {
  return value ? diff(value.u, value.v) : null;
}
