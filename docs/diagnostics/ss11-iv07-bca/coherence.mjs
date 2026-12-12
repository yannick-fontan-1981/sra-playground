// BCA-02c/02d distinguish seeing an effect from having enough evidence to
// commit. A confirmed transposition licenses a new local measurement, with
// scope and explicit evidence, when the native solver exposes one.
import {induce} from '../inner-voice/iv07/effect.mjs';

function observedRay(scene, step) {
  const start = step.from.split(',').map(Number);
  const target = step.contact.split(',').map(Number);
  const delta = target.map((point, axis) => point - start[axis]);
  if (delta.every(Boolean) || !delta.some(Boolean)) return;
  const distance = Math.max(...delta.map(Math.abs));
  const direction = delta.map(Math.sign);
  return Array.from({length: distance}, (_, i) =>
    scene.tiles.get(start.map((point, axis) => point + (i + 1) * direction[axis]).join(','))?.pixels);
}

export function exchangeCoherence() {
  let credit = 0;
  let source;
  let pending;
  const attempts = new Set();
  const probes = [];
  let inspected = 0;
  let eligible = 0;
  // Exclusive first failure per decision. Never modify the native offers.
  const exclusions = {empty: 0, noDirectContact: 0, missingBinding: 0, ambiguous: 0};

  return {
    probes,
    counts: () => ({inspected, eligible, exclusions: {...exclusions}}),
    after(observer, before, effect) {
      if (effect.credit) {
        credit++;
        if (!source && induce(observer.learned?.proof)) {
          source = {action: observer.learned.n, reference: observer.learned.reference};
        }
      }
      if (!pending) return;
      const {entry, attempt, contact} = pending;
      if (entry.command === before.command && entry.observation === before.before &&
          contact === before.offer?.steps[before.index]?.contact) {
        attempts.add(attempt);
        Object.assign(entry, {issued: before.n, after: effect.after, matched: effect.matched});
      }
      pending = undefined;
    },
    consider(ordinary, offers, scene, observation, remaining) {
      if (!credit || !source) return;
      inspected++;
      let direct = 0;
      const unique = new Map();
      for (const offer of offers) {
        const [step] = offer.steps;
        const target = scene.tiles.get(step.contact);
        const relevant = offer.kind === 'test_observed_object_interaction' ||
          offer.supportRoute?.purpose === 'measure_exchange_across_gap';
        if (offer.steps.length !== 1 || remaining < 1 || step.select !== undefined ||
            !target?.object || !relevant) continue;
        direct++;
        if (!offer.evidence?.includes(observation.observation_ref)) continue;
        const signature = JSON.stringify([offer.ink, step.from, step.contact, step.action.action_ref]);
        unique.set(signature, offer);
      }
      if (unique.size !== 1) {
        if (!offers.length) exclusions.empty++;
        else if (!direct) exclusions.noDirectContact++;
        else if (!unique.size) exclusions.missingBinding++;
        else exclusions.ambiguous++;
        return;
      }
      eligible++;
      const [[signature, offer]] = unique;
      if (offer === ordinary) return;
      const [step] = offer.steps;
      const ray = observedRay(scene, step);
      if (!ray || ray.some(tile => !tile)) return;
      const attempt = JSON.stringify([credit, ray, signature]);
      if (attempts.has(attempt)) return;
      const entry = {source, observation: observation.observation_ref,
        command: step.action.action_ref, kind: offer.kind,
        ordinary: ordinary.steps[0].action.action_ref};
      probes.push(entry);
      pending = {entry, attempt, contact: step.contact};
      return offer;
    }
  };
}
