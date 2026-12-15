import { chooseReading } from './inner-voice-readings.ts';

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

// For isolated comparisons the caller supplies just one scene. A live
// proposal always calls chooseReading with the native observation ref.
export function compareExpectations(scene: Scene, facts: readonly Fact[], excluded: ReadonlySet<string>,
  mask: EvidenceMask = 'all'): Trial | null {
  return chooseReading(JSON.stringify(scene), scene, facts, excluded, mask)?.trial ?? null;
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
