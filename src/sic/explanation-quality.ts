/** Select a real recorded quality review without relabelling its source as the
 * candidate currently being worked on. This never admits explanation text. */
export const explanationQualityAxes = ['clarity', 'fidelity', 'continuity', 'evidence', 'decisiveCoverage'] as const;
type Axis = typeof explanationQualityAxes[number];
export interface ExplanationQualityRating {
  readonly score: number;
  readonly provisional: boolean;
  readonly sourceSha: string;
  readonly dimensions: Readonly<Record<Axis, { readonly score: number; readonly reason: string }>>;
  readonly reviewCoverage: { readonly reviewedSamples: number; readonly totalOperations: number;
    readonly sampledVariants?: number; readonly observedVariants?: number };
  readonly detailUrl: string;
  readonly calculation: string;
  readonly limitations: string;
}
export interface ExplanationQualityReview {
  readonly candidate: string;
  readonly kind: 'current_native' | 'earlier_native' | 'historical';
  readonly rating: ExplanationQualityRating;
}
export interface ExplanationQualitySelection extends ExplanationQualityReview {
  readonly currentCandidate: string;
  readonly earlier: readonly ExplanationQualityReview[];
}
const record = (value: unknown): Record<string, any> | undefined => value !== null && typeof value === 'object'
  && !Array.isArray(value) ? value as Record<string, any> : undefined;
const nonempty = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0;
const validRating = (value: unknown): value is ExplanationQualityRating => {
  const row = record(value);
  return !!row && Number.isFinite(row.score) && row.score >= 0 && row.score <= 5
    && /^[0-9a-f]{40}$/.test(row.sourceSha ?? '') && typeof row.provisional === 'boolean'
    && explanationQualityAxes.every(axis => Number.isFinite(row.dimensions?.[axis]?.score)
      && row.dimensions[axis].score >= 0 && row.dimensions[axis].score <= 5 && nonempty(row.dimensions[axis].reason))
    && Number.isInteger(row.reviewCoverage?.reviewedSamples) && row.reviewCoverage.reviewedSamples > 0
    && Number.isInteger(row.reviewCoverage?.totalOperations)
    && row.reviewCoverage.reviewedSamples <= row.reviewCoverage.totalOperations
    && nonempty(row.detailUrl) && nonempty(row.calculation) && nonempty(row.limitations);
};
const hasNativeReceipt = (summary: Record<string, any>, code: string, sourceSha: string): boolean =>
  Array.isArray(summary.nativeReceipts) && summary.nativeReceipts.some((receipt: any) => receipt.sourceSha === sourceSha
    && receipt.sourceDirty === false && /^[0-9a-f]{64}$/.test(receipt.sha256 ?? '') && receipt.games?.includes(code));

export function selectExplanationQuality(value: unknown, code: string): ExplanationQualitySelection | undefined {
  const progress = record(value), current = record(progress?.current), row = record(progress?.perGame?.[code]);
  if (!progress || !current || !nonempty(current.candidate) || !row) return;
  const found: ExplanationQualityReview[] = [], seen = new Set<string>();
  const addNative = (summary: Record<string, any> | undefined, rating: unknown, kind: 'current_native' | 'earlier_native') => {
    if (!summary || !nonempty(summary.candidate) || !validRating(rating)
      || record(rating)?.status !== 'reviewed_native_wording' || rating.sourceSha !== summary.sourceSha
      || !hasNativeReceipt(summary, code, rating.sourceSha)) return;
    const key = summary.candidate + ':' + rating.sourceSha + ':' + JSON.stringify(rating);
    if (seen.has(key)) return;
    seen.add(key); found.push({ candidate: summary.candidate, kind, rating });
  };
  addNative(current, row['candidate' + current.candidate], 'current_native');
  if (Array.isArray(progress.reviewHistory)) for (const entry of [...progress.reviewHistory].reverse()) {
    const archived = record(entry);
    addNative(record(archived?.metadata?.current), archived?.perGame?.[code], 'earlier_native');
  }
  if (validRating(row.historicalC) && row.historicalC.sourceSha === progress.historical?.sourceSha)
    found.push({ candidate: 'C', kind: 'historical', rating: row.historicalC });
  const latest = found[0];
  return latest ? { ...latest, currentCandidate: current.candidate, earlier: found.slice(1) } : undefined;
}
