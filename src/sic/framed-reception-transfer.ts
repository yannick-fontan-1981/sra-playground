import type { FramedOffer, FramedRecord } from '../logos-engine/v6-framed-transfer-observation.ts';
import { learnRole, transferRole } from './inner-voice-role-transfer.ts';

export type ReceptionOrigins = Record<string, { before: string; after: string; input: string }>;
type Appearance = {
  input: string;
  subject: string;
  site: string;
  extent: number[];
  mask: string;
  ink: number;
  border: number;
};
function describe(entry: Appearance) {
  const { input, subject, site, extent, mask, ink, border } = entry;
  const shape = extent.join('/'),
    port = 'point/frame/' + ink + '/' + border;
  return {
    input,
    site,
    appearance: { subject, shape, port, mark: mask },
    relations: [
      ['controls', input, port],
      ['interface', subject, port],
      ['extent', subject, shape],
      ['extent', site, shape],
    ],
  };
}

// The mechanical extractor enumerates hypotheses by extent. Check the original
// measured mask before quoting a past claim as evidence for a current shape.
export function supportReception(
  offer: FramedOffer,
  source: string,
  epoch: number,
  pairs: readonly FramedRecord[],
  receipts: readonly FramedRecord[],
  spans: readonly FramedRecord[],
  origins: ReceptionOrigins,
) {
  const { facts: f } = offer;
  if (
    !source ||
    !Number.isSafeInteger(offer.point_x) ||
    !Number.isSafeInteger(offer.point_y) ||
    f.parallel_solid_band_mutually_unique !== true ||
    !f.framed_reception_analogy ||
    f.framed_reception_locus_complete !== true ||
    f.framed_reception_locus_binding_count !== 1 ||
    f.framed_reception_locus_same_mask_marker !== true ||
    !Array.isArray(f.analogy_hypotheses) ||
    !Array.isArray(f.analogy_support_refs) ||
    !Array.isArray(f.framed_reception_locus_premise_refs)
  )
    return;
  const from = f.framed_reception_locus_source_ref,
    to = f.framed_reception_locus_marker_ref;
  if (!from || !to || from === to) return;
  const matches = pairs.flatMap((pair) =>
    (['first', 'second'] as const).flatMap((side) => {
      if (pair[side + '_component_ref'] !== from) return [];
      const other = side === 'first' ? 'second' : 'first';
      return [{ pair, side, target: pair[other + '_component_ref'] }];
    }),
  );
  if (matches.length !== 1 || matches[0]!.target !== to) return;
  const { pair, side } = matches[0]!;
  if (!pair.mask_digest || pair.mask_digest !== f.framed_reception_locus_mask_digest) return;
  const motion = spans.filter(
    (s) =>
      f.analogy_support_refs.includes(s.source_claim_ref) &&
      f.framed_reception_locus_premise_refs.includes(s.source_claim_ref),
  );
  if (!motion.length || motion.some((s) => !s.current_frame_ref || s.context_epoch !== epoch)) return;
  const claims = motion.map((s) => s.source_claim_ref);
  const tests = f.framed_reception_locus_premise_refs.filter((c: string) => !claims.includes(c));
  if (tests.length !== f.analogy_hypotheses.length) return;
  const current = describe({
    input: 'point/' + [offer.point_x, offer.point_y].join(','),
    subject: JSON.stringify([source, from]),
    site: to,
    extent: pair.mask_extent,
    mask: pair.mask_digest,
    ink: pair[side + '_inner_value'],
    border: pair[side + '_border_value'],
  });
  const confirmed = [];
  for (const [i, h] of f.analogy_hypotheses.entries()) {
    const claim = h.observed_claim;
    if (
      !claim ||
      !f.analogy_support_refs.includes(claim) ||
      h.source_ref !== from ||
      h.marker_ref !== to ||
      h.mask_digest !== pair.mask_digest ||
      h.epistemic_status !== 'hypothesis_not_observed_reception'
    )
      continue;
    const previous = receipts.filter((r) => r.source_claim_ref === claim);
    if (previous.length !== 1) continue;
    const old = previous[0]!,
      origin = origins[claim],
      after = old.current_frame_ref;
    if (!origin?.input || origin.after !== after || old.action_ref !== 'ACTION6') continue;
    const { before, input } = origin;
    if (
      !before ||
      !after ||
      old.context_epoch !== epoch ||
      old.marker_uniform !== true ||
      !old.mask_digest ||
      old.border_preserved !== true ||
      !Array.isArray(old.source_frame_bbox) ||
      !Array.isArray(old.marker_frame_bbox) ||
      !Array.isArray(old.mask_extent) ||
      old.mask_extent.join('/') !== current.appearance.shape
    )
      continue;
    const prior = describe({
      input,
      subject: JSON.stringify([before, old.source_frame_bbox]),
      site: JSON.stringify(old.marker_frame_bbox),
      extent: old.mask_extent,
      mask: old.mask_digest,
      ink: old.source_inner_value,
      border: old.source_border_value,
    });
    const rule = learnRole(
      before,
      { input: prior.input, subject: prior.appearance.subject, site: prior.site },
      prior.relations,
    );
    const proof = transferRole(
      { rule, appearance: prior.appearance, before, after },
      { source, ...current },
      motion.map((s) => ({ fact: s.source_claim_ref, ref: s.current_frame_ref })),
    );
    if (proof) confirmed.push({ claim, h, proof, id: tests[i] });
  }
  if (!confirmed.length) return;
  const proof = [...new Set(confirmed.flatMap((c) => c.proof))];
  const facts = {
    ...f,
    analogy_hypotheses: confirmed.map((c) => c.h),
    analogy_proof: proof,
    framed_reception_locus_premise_refs: [...claims, ...confirmed.map((c) => c.id)],
    analogy_support_refs: [...claims, ...confirmed.map((c) => c.claim)],
  };
  return { ...offer, facts };
}
