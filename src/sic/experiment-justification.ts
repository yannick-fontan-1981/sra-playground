/** A small clause renderer. Its leaves name a relation and its arguments;
 * coordination, causal links, and conditions can be composed recursively. */
export type ExperimentClaim =
  | { kind: 'relation'; subject: string; verb: string; complement?: string }
  | { kind: 'and'; clauses: readonly ExperimentClaim[] }
  | { kind: 'because'; conclusion: ExperimentClaim; premise: ExperimentClaim }
  | { kind: 'if'; premise: ExperimentClaim; conclusion: ExperimentClaim };

function clause(claim: ExperimentClaim): string {
  switch (claim.kind) {
    case 'relation': return [claim.subject, claim.verb, claim.complement].filter(Boolean).join(' ');
    case 'and': return new Intl.ListFormat('en', { type: 'conjunction' }).format(claim.clauses.map(clause));
    case 'because': return `${clause(claim.conclusion)} because ${clause(claim.premise)}`;
    case 'if': return `if ${clause(claim.premise)}, ${clause(claim.conclusion)}`;
  }
}

export function explainClaims(...claims: readonly ExperimentClaim[]): string {
  return claims.map(claim => {
    const sentence = clause(claim);
    return sentence.charAt(0).toUpperCase() + sentence.slice(1) + '.';
  }).join(' ');
}
