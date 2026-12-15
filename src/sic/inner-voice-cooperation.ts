import {
  generalizeProof,
  transferProof,
  type Schema,
  type Proof,
  type Observation,
} from './inner-voice-proof-transfer.ts';

// Learn a sufficient arrangement to try again, never an assertion that every
// participant was necessary. Resource names and episode locations are local.
export type RoleScene = {
  subject: string;
  slots: { id: string; role: string; source: string }[];
  opposed: [string, string][];
  ref: string;
};
export type TeamProof = { schema: Schema; witness: string; arity: number };
function describe(scene: RoleScene) {
  const { subject, slots, opposed, ref } = scene;
  if (
    !subject ||
    !ref ||
    slots.length < 2 ||
    new Set(slots.map((t) => t.id)).size !== slots.length ||
    slots.some((t) => !t.id || t.id === subject || !t.source || !t.role)
  )
    return;
  const facts: Observation[] = [];
  function observe(atom: string[], source = ref) {
    facts.push({ atom, truth: true, time: 0, source });
  }
  for (const t of slots) {
    observe(['part', subject, t.id]);
    observe(['affords/' + t.role, t.id], t.source);
  }
  for (const [i, a] of slots.entries())
    for (const b of slots.slice(i + 1)) {
      const relation = opposed.some((pair) => pair.includes(a.id) && pair.includes(b.id))
        ? 'opposed'
        : 'adjacent';
      observe([relation, a.id, b.id]);
      observe([relation, b.id, a.id]);
    }
  return facts;
}
export function explainCooperation(
  scene: RoleScene,
  participants: { slot: string; actor: string }[],
  witness: string,
) {
  const facts = describe(scene);
  if (
    !facts ||
    !witness ||
    witness === scene.ref ||
    participants.length !== scene.slots.length ||
    new Set(participants.map((t) => t.actor)).size !== participants.length ||
    !scene.slots.every((t) => participants.some((p) => p.actor && p.slot === t.id))
  )
    return;
  const graph: Record<string, Proof> = {};
  for (const [i, f] of facts.entries())
    graph[String(i)] = { atom: f.atom, source: f.source, time: 0, parents: [] };
  graph.result = { atom: ['try_joint', scene.subject], parents: Object.keys(graph), time: 1 };
  return { schema: generalizeProof(graph, 'result'), witness, arity: participants.length };
}

export function reuseCooperation(rules: readonly TeamProof[], scene: RoleScene, withdrawn: string[] = []) {
  const facts = describe(scene);
  if (!facts) return;
  for (const rule of rules) {
    if (
      rule.arity !== scene.slots.length ||
      withdrawn.includes(rule.witness) ||
      rule.schema.needs.some((t) => withdrawn.includes(t.source))
    )
      continue;
    const match = transferProof(rule.schema, facts, 0, withdrawn);
    const answer = match.answers[0];
    if (match.status !== 'supported' || answer?.atom[0] !== 'try_joint' || answer.atom[1] !== scene.subject)
      continue;
    return {
      count: rule.arity,
      witness: rule.witness,
      proofs: [...new Set([rule.witness, ...rule.schema.needs.map((t) => t.source), ...answer.sources])],
    };
  }
}
