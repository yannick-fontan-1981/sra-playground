// Diagnostic on public data only. This module has no renderer, game identifier,
// level number, colour vocabulary, direction codes or command names.
import { expectationFor } from '../../../../src/sic/expected-coherences.ts';
import { jointAssignments } from '../../../../src/sic/inner-voice-joint-assignments.ts';
import { anticipateUse } from '../../../../src/sic/inner-voice-prerequisite.ts';
import { adjudicate } from '../../../../src/sic/inner-voice-refutations.ts';
import { comparePair, pairPreparations } from '../../../../src/sic/inner-voice-paired-test.ts';

// 'projected' is a proposed footprint, never an observation of the future.
// Competing uses of a site are a reason to investigate, not a ban on overlap.
export function forecast({ source, command, projected, occupied, participants, compatible = [] }, withdraw) {
  const ask = (id, ...facts) => (withdraw === id ? undefined : expectationFor(id, source, ...facts));
  const conflicts = [];
  for (const item of projected) {
    for (const resident of occupied) {
      if (item.site !== resident.site || item.role === resident.role) continue;
      if (compatible.some(([x, y]) => x === item.kind && y === resident.kind)) continue;
      const id = 'place/' + resident.site;
      const q = ask('C06', ['vise', item.role, id], ['vise', resident.role, id], ['ressourceDélimitée', id]);
      if (q) conflicts.push({ item, resident, q });
    }
  }
  if (!conflicts.length) return;
  const competing = ask(
    'C13',
    ['disponible', command],
    ['prévoit', 'exclusion', command, 'no-local-effect'],
    ['prévoit', 'compatible', command, 'local-effect'],
  );
  if (!competing) return;
  const [a, b] = [...new Set(participants)];
  const joint =
    a &&
    b &&
    ask('C23', ['condition', command, a], ['condition', command, b], ['variable', a], ['variable', b]);
  return { source, command, conflicts, competing, joint };
}

// Local loss of evidence need not cancel an earlier supported relation.
export function judge({ source, command, joint }, after, outcome, released) {
  const test = { source, input: command, subject: 'observed-effects' };
  const predictions = [
    { model: 'inactive', values: ['none'] },
    { model: 'unconditional-local', values: ['local', 'both'] },
    { model: 'local-condition', values: released ? ['local', 'both'] : ['none', 'other'] },
    ...(joint ? [{ model: 'joint-condition', values: [released ? 'both' : 'none'] }] : []),
  ];
  return adjudicate({ ...test, predictions }, { ...test, after, value: outcome });
}

// The decoder certifies how to reach each candidate. All predicted sites
// must be freed together while retaining the other necessary supports.
// The comparison holds under the current exclusion hypothesis only.
export function prepare(risk, after, candidates, withdraw) {
  const { command, conflicts } = risk;
  if (!candidates.length) return;
  const joint = jointAssignments(
    [candidates.map((_, i) => i)],
    [],
    [
      { id: 'preserve', holds: ([i]) => candidates[i].preserves },
      ...conflicts.map(({ item }, k) => ({
        id: 'access/' + k,
        holds: ([i]) => !candidates[i].remaining.includes(item.site),
      })),
    ],
    512,
  );
  if (joint.status !== 'supported') return;
  const viable = joint.possible.map(({ values: [i] }) => candidates[i]).sort((a, b) => a.cost - b.cost);
  const chosen = viable[0];
  if (!chosen || viable[1]?.cost === chosen.cost || !chosen.proof) return;
  const { input } = chosen;
  const need = 'accessible/' + conflicts.map((x) => x.item.site).join(',');
  const ask = (id, ...facts) => (id === withdraw ? undefined : expectationFor(id, after, ...facts));
  const unlock = ask('C26', ['bloqué', command], ['commande', input], ['indiceLien', input, command]);
  const produce = ['produit', input, need],
    require = ['requiert', command, need];
  const compose = ask('C21', produce, require);
  const order = ask('C28', require, ['manque', need], produce);
  if (!unlock || !compose || !order) return;
  const scope = JSON.stringify([risk.source, command, need]);
  const links = [compose, order].map((q) => ({
    id: q.id,
    contexte: scope,
    roles: { T: input, X: need, U: command },
    attendu: q.forecasts[0],
    sources: [
      q.evidence.map((f) =>
        f.terms[0] === 'produit' ? chosen.proof : f.terms[0] === 'requiert' ? risk.source : after,
      ),
    ],
  }));
  const use = anticipateUse(
    { scope, start: after, producer: input, condition: need, consumer: command },
    links,
    withdraw,
  );
  if (!use?.priorMissing) return;
  return { chosen, unlock, compose, order, use };
}

export function contrast(factor, a, b) {
  const pair = pairPreparations('act', factor, a, b);
  if (pair) return comparePair(pair, a, b);
}
