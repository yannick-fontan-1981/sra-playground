import { canonical } from '../../logos-engine/canonical.ts';
import { fields, type Fields } from './terms.ts';
import type { episodes } from './episodes.ts';

type Link = { control: string; source: string };

// Names are local to the scene. Use them for matching, not as predictive features.
export function linkContext(links: readonly Link[], control: string) {
  const selected = links.filter(l => l.control === control);
  if (selected.length !== 1 || links.some(l => !l.control || !l.source)) return;
  const target = selected[0]!.source;
  const mapping = canonical([...new Set(links.map(l => canonical([l.control,l.source])))].sort());
  return {
    identity: fields({control,target,mapping}),
    shared: links.some(l => l.control !== control && l.source === target),
  };
}

// History contains one row per completed transition, whether or not its
// effect was readable. Absence needs a complete prefix, presence one witness.
export function temporalFields(
  recall: ReturnType<typeof episodes>,
  range: { scope: string; entry: number; asOf: number },
  current: Fields,
) {
  const { scope, entry, asOf } = range;
  if (!Number.isSafeInteger(entry) || entry < 0 || entry > asOf) throw new RangeError('Invalid epoch entry');
  const past = recall({scope,asOf}).trials.filter(t => t.revision > entry);
  const complete = past.length === asOf-entry && past.every((t,i) => t.revision === entry+i+1);
  const values: Record<string, boolean> = {};
  const sources: Record<string, readonly string[]> = {};
  const all = past.map(t => t.source);
  function seen(name: string, matches: (t: typeof past[number]) => boolean | undefined) {
    const witness = past.find(matches);
    if (witness) {
      values[name] = true;
      sources[name] = [witness.source];
    } else if (complete && past.every(t => matches(t) === false)) {
      values[name] = false;
      sources[name] = all;
    }
  }
  for (const [name,key] of [['seenControl','control'], ['seenTarget','target']] as const) {
    if (Object.hasOwn(current,key))
      seen(name, t => Object.hasOwn(t.before,key) ? t.before[key] === current[key] : undefined);
  }
  seen('valueSeen', t => typeof t.outcome === 'boolean' ? t.outcome : undefined);
  const last = past.at(-1);
  if (Object.hasOwn(current,'mapping')) {
    if (entry === asOf) {
      values.linkChanged = false;
      sources.linkChanged = [];
    } else if (last?.revision === asOf && past.at(-2)?.revision !== asOf && Object.hasOwn(last.before,'mapping')) {
      values.linkChanged = last.before.mapping !== current.mapping;
      sources.linkChanged = [last.source];
    }
  }
  return { values:fields(values), sources };
}
