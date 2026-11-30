export type SupportProof = {
  glyph: string;
  evidence: string;
  phase: string;
  checked: string;
  presence: 'visible' | 'covered' | 'unknown' | 'withdrawn';
};

/** Shape can survive occlusion, but only in the same phase. A public
 * observation of the shape supersedes any older control or recovery phase. */
export function revalidateSupport(
  proof: SupportProof, appearance: string, covered: boolean, phase: string, observation: string,
): SupportProof {
  if (proof.checked === observation && proof.phase === phase) return proof;
  const presence = covered
    ? proof.phase === phase && (proof.presence === 'visible' || proof.presence === 'covered') ? 'covered' : 'unknown'
    : appearance === proof.glyph ? 'visible' : 'withdrawn';
  return {...proof, checked:observation, presence, phase};
}

export function usableSupport(proof: SupportProof): boolean {
  return proof.presence === 'visible' || proof.presence === 'covered';
}
