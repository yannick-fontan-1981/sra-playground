/** Relational layer. A reading belongs to an addressed source, not to a
 * button, an order of exploration or the value reported by another source. */
export type Fact = { source: string; value: string; prior: string; returned: string };
export type Link = { control: string; source: string };
export type Scene = {
  sources: string[];
  links: Link[];
  choices: { control: string; value: string }[];
  requests: string[];
};
export type EvidenceMask = 'all' | 'without-gain' | 'without-value' | 'without-transfer' | 'without-retention';
export type Trial = {
  kind: 'measure' | 'reply' | 'reconfigure'; control: string; source: string;
  alternatives: { control: string; source: string; gain: number }[];
  expected: string; rival: string; known: Fact[];
};
export function missingSources(scene: Scene, known: readonly Fact[]) {
  return scene.sources.filter(id => !known.some(f => f.source === id));
}

export function separationOutcome(before: Scene, after: Scene): 'confirmed' | 'contradicted' | 'untested' | null {
  const pair = (scene: Scene) => !scene.choices.length && !scene.requests.length &&
    scene.sources.length === 2 && new Set(scene.sources).size === 2 && scene.links.length === 2 &&
    new Set(scene.links.map(link => link.control)).size === 2 &&
    scene.links.every(link => scene.sources.includes(link.source));
  if (!pair(before) || !pair(after) || !before.sources.every(source => after.sources.includes(source)) ||
      !before.links.every(link => after.links.some(other => other.control === link.control))) return null;
  if (new Set(before.links.map(link => link.source)).size !== 1) return 'untested';
  return new Set(after.links.map(link => link.source)).size === 2 ? 'confirmed' : 'contradicted';
}

export function compareExpectations(scene: Scene, facts: readonly Fact[], excluded: ReadonlySet<string>,
  mask: EvidenceMask = 'all'): Trial | null {
  if (!scene.sources.length || new Set(scene.sources).size !== scene.sources.length ||
      new Set(scene.choices.map(c=>c.control)).size !== scene.choices.length) return null;
  const known = facts.filter(f => scene.sources.includes(f.source));
  const missing = missingSources(scene, known);
  if (new Set(known.map(f=>f.source)).size !== known.length) return null;
  if (scene.choices.length) {
    // An open interface is not sufficient. A unique request and an
    // independently recorded value have to justify the response.
    if (missing.length || scene.requests.length !== 1) return null;
    const source = scene.requests[0]!;
    const fact = known.find(f => f.source === source);
    if (!fact) return null;
    const alternatives = scene.choices.map(c => ({control:c.control, source,
      gain: Number(mask !== 'without-value' && c.value === fact.value)}));
    const matches = alternatives.filter(c => c.gain);
    if (matches.length !== 1 || excluded.has(matches[0]!.control)) return null;
    return { kind:'reply', source, control:matches[0]!.control, known, alternatives,
      expected:'request advances or completion is credited', rival:'passive indication or unrelated selector' };
  }
  if (!missing.length || scene.requests.length) return null;
  const alternatives = scene.links.filter(l => scene.sources.includes(l.source) &&
      !excluded.has(l.control) && scene.links.filter(b => b.control === l.control).length === 1)
    .map(l => ({...l, gain:Number(mask !== 'without-gain' && missing.includes(l.source))}));
  // Equal costs. In a tie preserve the candidate order, without claiming
  // that it identifies the more useful control.
  const best = alternatives.reduce<typeof alternatives[number] | null>((a,b) =>
    !a || b.gain > a.gain ? b : a, null);
  if (!best) return null;
  if (!missing.includes(best.source)) return { kind:'reconfigure', source:best.source, control:best.control, known, alternatives,
    expected:'a missing source becomes reachable', rival:'the association remains fixed' };
  return { kind:'measure', source:best.source, control:best.control, known, alternatives,
    expected:'the linked source changes and a value is visible', rival:'a repeated or unavailable measurement' };
}

/** Revising a binding never clears an unrelated source. Ambiguous receipts
 * do not supply negative evidence or silently replace a different value. */
export function acceptMeasurement(facts: readonly Fact[], predicted: string, changed: readonly string[],
  value: string | null, prior: string, returned: string) {
  const other = facts.filter(f=>f.source!==predicted);
  if (changed.length > 1 || !value) return {status:'unreadable', facts:[...facts]} as const;
  if (changed[0] !== predicted) return {status:'contradicted', facts:[...facts]} as const;
  if (facts.some(f=>f.source===predicted && f.value!==value))
    return {status:'conflict', facts:other} as const;
  return {status:'confirmed', facts:[...other,{source:predicted,value,prior,returned}]} as const;
}
