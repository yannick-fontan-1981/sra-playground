import type { Prediction } from './autonomous.ts';
export function independent(issued: Prediction, choices: Prediction[]): Prediction[];
export type Claim = {
  author: string;
  command: string;
  score: number;
  cost: number;
  predicts: boolean;
  probe?: boolean;
};
export type RankedClaim = Claim & { index: number; peers: number; merit: number };
export function reserveBudget(claims: Claim[], predictions: { induction?: unknown; test?: unknown }[], left: number): Claim[];
export function rankClaims(claims: Claim[]): RankedClaim[];
