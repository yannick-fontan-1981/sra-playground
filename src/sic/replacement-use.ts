import type { ResourceQuestion } from './resource-questions.ts';

// A replacement must fit the vacated contact. A different question is
// whether it can still host the next use. Look for the outgoing occupant
// competing with that use on a port of the replacement itself.
type Candidate = { id: string; port: string; accepts: readonly string[] };
export function replacementUse(
  source: string,
  questions: readonly ResourceQuestion[],
  contact: string,
  occupant: string,
  candidates: readonly Candidate[],
) {
  if (
    !source ||
    !contact ||
    !occupant ||
    candidates.length < 2 ||
    new Set(candidates.map((c) => c.id)).size !== candidates.length ||
    new Set(candidates.map((c) => c.port)).size !== candidates.length
  )
    return;
  const choices = [];
  for (const candidate of candidates) {
    const replacement = questions.find(
      (q) =>
        q.id === 'C19' &&
        q.source === source &&
        q.probe[1] === occupant &&
        q.probe[2] === candidate.id &&
        q.probe[3] === contact,
    );
    if (!replacement || !candidate.port || candidate.id === occupant) return;
    const uses = candidates
      .filter((c) => c.id !== candidate.id && candidate.accepts.includes(c.id))
      .map((c) => c.id);
    choices.push({ replacement, candidate, uses });
  }
  // Preserve the only candidate that can serve every other exposed demand.
  const capable = choices.filter((c) => c.uses.length === choices.length - 1);
  const best = capable[0];
  if (capable.length !== 1 || !best || !best.candidate.accepts.includes(occupant)) return;
  const competing = questions.find(
    (q) =>
      q.id === 'C06' &&
      q.source === source &&
      q.probe[1] === occupant &&
      q.probe[2] === best.candidate.port &&
      best.uses.includes(q.probe[3]!),
  );
  if (!competing) return;
  const alternatives = choices.filter((c) => c !== best && c.candidate.accepts.includes(occupant));
  if (alternatives.length !== 1) return;
  return {
    source,
    contact,
    occupant,
    keep: best.candidate.id,
    park: alternatives[0]!.candidate.id,
    nextUse: competing.probe[3]!,
    competition: competing,
    replacements: choices.map((c) => ({ question: c.replacement, uses: c.uses })),
  };
}

export function supportPriority(
  source: string,
  questions: readonly ResourceQuestion[],
  stacks: readonly (readonly number[])[],
  target: number,
) {
  const stack = stacks[target],
    current = stack?.at(-1);
  if (!stack || current === undefined || !questions.some((q) => q.id === 'C19' && q.source === source))
    return;
  const slot = stack.length - 1;
  const goal = stacks.flat().sort((a, b) => b - a);
  if (current === goal[slot] || stack.slice(0, slot).some((v, j) => v !== goal[j])) return;
  const top = stacks.flatMap((s, i) =>
    s.length
      ? [
          {
            i,
            id: 'piece/' + i + '/' + (s.length - 1),
            width: s.at(-1)!,
            port: 'support/' + i + '/' + s.length,
          },
        ]
      : [],
  );
  const below = stack.at(-2);
  const candidates = top.filter((p) => p.i !== target && (below === undefined || p.width < below));
  const occupant = 'piece/' + target + '/' + slot;
  const proof = replacementUse(
    source,
    questions,
    'support/' + target + '/' + slot,
    occupant,
    candidates.map((p) => ({
      id: p.id,
      port: p.port,
      accepts: top.filter((t) => t.width < p.width).map((t) => t.id),
    })),
  );
  if (!proof) return;
  const keep = candidates.find((c) => c.id === proof.keep),
    park = candidates.find((c) => c.id === proof.park);
  if (!keep || !park || keep.width !== goal[slot] || park.width !== goal[slot + 1]) return;
  // If an empty support or another legal landing exists the parking choice
  // is ambiguous. Leave that comparison to the full search.
  if (
    stacks.some((s, i) => i !== target && i !== keep.i && i !== park.i && (!s.length || s.at(-1)! > current))
  )
    return;
  return {
    source: target,
    destination: park.i,
    keepFree: keep.i,
    holder: keep.width,
    load: park.width,
    proof,
  };
}
