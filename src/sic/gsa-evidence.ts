import type { catalogRouter } from './gsa-catalog-router.ts';
import type { stream } from './gsa-stream.ts';
import { conflict } from './gsa-transfer.ts';

type Forecast = ReturnType<ReturnType<typeof stream>['predict']>;
type Reports = Forecast['experts'];
// Resolve the question from the state of the evidence. No receipt, source
// game, code, labelled answer, or future outcome is available to assess().
export function evidence(routing: ReturnType<typeof catalogRouter>) {
  const calls: Record<string, number> = {};
  const ask = (facts: Record<string, unknown>, word: string) => {
    const answer = routing.orient({ facts, wants: [word] });
    if (answer.status !== 'answer') throw Error('Inconclusive ' + word);
    for (const id of answer.steps) calls[id] = (calls[id] ?? 0) + 1;
    return (answer.value as { rows: string[][] }[]).map((v) => v.rows);
  };
  const models = (experts: Reports, value?: string) => ({
    domain: [...experts.map((e) => e.id), 'trial', 'still', 'change', ...(value === 'credit' ? [value] : [])],
    Modèle: experts.map((e) => [e.id]),
    Défini: experts.map((e) => [e.id, 'trial']),
    Permis: experts.map((e) => [e.id, 'trial', e.guess]),
    Observé: value ? [['trial', value]] : [],
  });
  function assess(f: Forecast) {
    const { experts } = f;
    const facts = {
      domain: ['change'],
      Pos: experts.filter((e) => e.guess === 'change').map(() => ['change']),
      Neg: experts.filter((e) => e.guess === 'still').map(() => ['change']),
    };
    if (experts.length < 2) {
      const [yes, no, missing] = ask(facts, 'connaissance');
      return {
        state: missing!.length ? 'unknown' : yes!.length ? 'change' : no!.length ? 'still' : 'unknown',
      };
    }
    const [both, positive] = ask(facts, 'conflit');
    if (!both!.length) return { state: positive!.length ? 'change' : 'still' };
    const pairs = ask(models(experts), 'comparaison')[2]!;
    if (!pairs.length) return { state: 'unknown' };
    const issue = conflict(f);
    if (!issue) throw Error('Missing contrast');
    return { state: 'contrast', issue };
  }
  function verify(f: Forecast, effect: 'still' | 'change' | 'credit') {
    if (!f.experts.length) return;
    const tables = models(f.experts, effect);
    if (effect === 'credit') return { outside: !!ask(tables, 'réfutation')[0]!.length };
    return { survivors: ask(tables, 'sélection')[0]!.flat() };
  }
  return { assess, verify, counts: () => ({ ...calls }) };
}
