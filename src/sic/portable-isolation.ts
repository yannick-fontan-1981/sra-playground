import { symbolicDigest } from '../logos-engine/v6-hash.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { FieldInput } from './resolution-explanation-migration.ts';

// acquireFields identifies each rectangle by hashing its box and both original
// references. Check that relationship before removing the session namespace.
// Keep the association of every observation with its original rectangle.
export function portableIsolation(input: FieldInput, choice: CapturedChoiceRationale): FieldInput | undefined {
  if (!choice.criterion.startsWith('field_isolation.') || !input.knownEvidence) return;
  const { fields, history, other } = choice.facts;
  const at = choice.capturedAt;
  const scope = /^(.+):epoch:(\d+):revision:(\d+):frame:[\da-f]{16}$/.exec(at.observationRef);
  if (!scope || Number(scope[2]) !== at.level || !Array.isArray(fields) || !fields.length ||
      !Array.isArray(history) || history.length < 2) return;
  const ids = new Map<string, string>();
  for (const field of fields) {
    if (!field || !Array.isArray(field.bbox) || field.bbox.length !== 4 || !field.bbox.every(Number.isSafeInteger) ||
        !Array.isArray(field.evidence) || field.evidence.length !== 2) return;
    const refs = field.evidence as unknown[];
    const relative: string[] = [];
    let previous: number | undefined;
    for (const ref of refs) {
      if (typeof ref !== 'string' || !input.knownEvidence.has(ref)) return;
      const proof = /^(.+):epoch:(\d+):revision:(\d+):frame:[\da-f]{16}$/.exec(ref);
      if (!proof || proof[1] !== scope[1] || proof[2] !== scope[2] || Number(proof[3]) > Number(scope[3]) ||
          (previous !== undefined && Number(proof[3]) !== previous + 1)) return;
      previous = Number(proof[3]);
      relative.push(ref.slice(scope[1]!.length));
    }
    if (ids.has(field.id) || field.id !== symbolicDigest([field.bbox, refs])) return;
    ids.set(field.id, symbolicDigest([field.bbox, relative]));
  }
  if (new Set(ids.values()).size !== ids.size || (other !== null && (typeof other !== 'string' || !ids.has(other)))) return;
  const samples = [];
  for (const snapshot of history) {
    if (!snapshot || typeof snapshot !== 'object' || Array.isArray(snapshot) ||
        Object.keys(snapshot).length !== ids.size || fields.some(field => !Object.hasOwn(snapshot, field.id))) return;
    // Rebuild in the signed rectangle order, independent of lexicographic
    // order of the session-specific hash keys in the serialized snapshot.
    samples.push(Object.fromEntries(fields.map(field => [ids.get(field.id)!, snapshot[field.id]])));
  }
  const facts = { ...choice.facts, fields: fields.map(field => ({ ...field, id: ids.get(field.id)! })),
    history: samples, other: other === null ? null : ids.get(other)! };
  return { ...input, choice: { ...choice, facts } };
}
