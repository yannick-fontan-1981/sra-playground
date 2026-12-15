// Re-encode actual public frames before a policy reads them. No independent
// game credit can be earned through these counterfactual interface views.
import { receptionRivals } from '../../../../src/sic/reception-rivals.ts';
import { ReceptionArbitration } from '../../../../src/sic/reception-arbitration.ts';
export function variants(publicView, stamp, order, reference, rule, base) {
  const seen = [...new Set(publicView.frame_rows.flat())].sort((a, b) => a - b);
  const map = new Map(seen.map((n, i) => [n, seen[(i + 3) % seen.length]]));
  const altered = publicView.frame_rows.map((row) => row.map((v) => map.get(v)));
  const read = receptionRivals(
    altered,
    publicView.available_action_refs,
    stamp,
    order,
    { models: 16, experiments: 32 },
    true,
  );
  const original = base?.roles ?? [];
  const same = read && JSON.stringify(read.roles) === JSON.stringify(original);
  if (!read && !base) return { status: 'not-applicable' };
  if (!same)
    return { status: 'reader-diverged', original: original.length, variant: read?.roles.length ?? 0 };
  const other = new ReceptionArbitration(rule);
  const choice = other.compare(read, reference, stamp.episodeNonce, stamp.observationRef, order);
  return { status: 'compared', roles: original.length, reuse: choice.reuse.commands, arms: choice.arms };
}
