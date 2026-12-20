// Bounded to a single episode. No code, target, hidden state or future outcome is available to predict().
import type { catalogRouter } from './gsa-catalog-router.ts';
type Effect = 'change' | 'still';
type Router = ReturnType<typeof catalogRouter>;
type Answer = { columns: string[]; rows: string[][] };
type Expert = { id: string; guess: Effect; hits: number; latest: number };
const names = ['control', 'local', 'pair'] as const;
export function stream(routing: Router) {
  const observations = new Map<string, Effect>();
  // Compare only forecasts issued on the same opportunities.
  const score = new Map<string, { hits: number; latest: number }>();
  const cohort = (experts: { id: string }[]) => experts.map((e) => e.id).join('/');
  const calls: Record<string, number> = {};
  let previous: string | undefined, pending: { source: string; input: string; experts: Expert[] } | undefined;
  // No capability ID, goal or signature lookup in the caller.
  function ask(tables: Record<string, string[][]>) {
    const domain = [...new Set(Object.values(tables).flat(2))];
    const result = routing.solve({ domain, ...tables });
    if (result.status !== 'answer') throw Error('No unambiguous symbolic answer: ' + result.status);
    for (const id of result.steps) calls[id] = (calls[id] ?? 0) + 1;
    return (result.value as Answer[])[0]!.rows;
  }
  function predict(source: string, input: string) {
    if (pending) throw Error('Missing outcome');
    const keys = [JSON.stringify([input]), JSON.stringify(['local', source, input])];
    if (previous !== undefined) keys.push(JSON.stringify(['pair', previous, input]));
    const available = keys.flatMap((key, i) => {
      const guess = observations.get(key),
        id = names[i]!;
      return guess ? [{ id, guess }] : [];
    });
    const pool = cohort(available);
    const experts = available.map((e) => ({
      ...e,
      ...(score.get(pool + ':' + e.id) ?? { hits: 0, latest: 0 }),
    }));
    pending = { source, input, experts: experts.map((e) => ({ ...e })) };
    if (!experts.length) return { experts };
    if (new Set(experts.map((e) => e.guess)).size === 1) return { experts, guess: experts[0]!.guess };
    // Keep both the long-run and most recent result on comparable disagreements.
    const order = (f: (a: Expert, b: Expert) => boolean) =>
      experts.flatMap((a) => experts.filter((b) => f(a, b)).map((b) => [a.id, b.id]));
    const best = ask({
      C: experts.map((e) => [e.id]),
      Gain1: order((a, b) => a.hits >= b.hits),
      Gain2: order((a, b) => a.latest >= b.latest),
    });
    // A prediction is admissible only in every surviving hypothesis.
    const common = ask({ B: best, T: experts.map((e) => [e.id, e.guess, 'ok']), G: [['ok']] });
    return { experts, frontier: best.flat(), guess: common[0]?.[0] as Effect | undefined };
  }
  function observe(effect: Effect | 'credit', boundary = false) {
    if (!pending) throw Error('Missing forecast');
    const { source, input, experts } = pending;
    pending = undefined;
    if (boundary || effect === 'credit') {
      observations.clear();
      previous = undefined;
      score.clear();
      return;
    }
    const event = 'observation';
    const [[frame, command, value]] = ask({
      Épisode: [[event, source]],
      Geste: [[event, input]],
      Résultat: [[event, effect]],
    }) as [[string, string, Effect]];
    observations.set(JSON.stringify([command]), value);
    observations.set(JSON.stringify(['local', frame, command]), value);
    if (previous !== undefined) observations.set(JSON.stringify(['pair', previous, command]), value);
    previous = command;
    if (experts.length) {
      const survivors = ask({
        Modèle: experts.map((e) => [e.id]),
        Observé: [[event, value]],
        Défini: experts.map((e) => [e.id, event]),
        Permis: experts.map((e) => [e.id, event, e.guess]),
        Mieux: [],
      }).flat();
      if (new Set(experts.map((e) => e.guess)).size > 1)
        for (const e of experts) {
          const latest = Number(survivors.includes(e.id));
          score.set(cohort(experts) + ':' + e.id, { hits: e.hits + latest, latest });
        }
      return survivors;
    }
  }
  return { predict, observe, counts: () => ({ ...calls }) };
}
