export type Claim = {
  author: string;
  command: string;
  score: number;
  cost: number;
  predicts: boolean;
  probe?: boolean;
};
export type RankedClaim = Claim & { index: number; peers: number; merit: number };
export function rankClaims(claims: Claim[]): RankedClaim[];
