import { review } from './inner-voice-common.ts';

type Outcome = { wins: number; cost: number };

// Scores refer to the same possible worlds, counted once each, with the same
// horizon. Cost includes preparation, observation, restoration and completion.
// A guaranteed common suffix may also prove that a detour has no use at all.
export function valueInformation(worlds: number, common: Outcome, conditional: Outcome) {
  const valid = (p: Outcome) =>
    Number.isSafeInteger(p.wins) &&
    p.wins >= 0 &&
    p.wins <= worlds &&
    Number.isSafeInteger(p.cost) &&
    p.cost >= 0;
  const premises = {
    alternatives: Number.isSafeInteger(worlds) && worlds > 1,
    comparable: valid(common) && valid(conditional),
  };
  const rescued = conditional.wins - common.wins;
  const saved = common.cost - conditional.cost;
  const result = review({
    premises,
    claims: [
      {
        id: 'invest',
        needs: Object.keys(premises),
        tested: true,
        witness: rescued > 0 || (rescued === 0 && saved > 0 && conditional.wins > 0),
      },
    ],
    goal: 'invest',
    boundary: true,
    handled: false,
  });
  const verdict = result.verdicts.invest;
  return {
    worlds,
    common: { wins: common.wins, cost: common.cost },
    conditional: { wins: conditional.wins, cost: conditional.cost },
    rescued,
    saved,
    decision:
      verdict === 'confirmed'
        ? ('invest' as const)
        : verdict === 'contradicted'
          ? ('common' as const)
          : ('unknown' as const),
  };
}
