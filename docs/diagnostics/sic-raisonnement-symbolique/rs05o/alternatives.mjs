import { route, key } from './route.mjs';
import { relaySingleSteps } from '../../../../src/sic/observed-relay-plan.ts';
import { supposer } from '../rs04/supposer.mjs';
const price = (line, active) =>
  line.reduce((sum, t, i) => sum + 1 + Number(t.actor !== (line[i - 1]?.actor ?? active)), 0);
function consumes(m, t) {
  return m.pull?.[t.actor] && t.before.actors.some((a, i) => i !== t.actor && a !== t.after.actors[i]);
}
export function alternatives(view, cap, source) {
  const {
    model: m,
    start,
    initial: { active },
  } = view;
  const free = route(m, start, active, cap, { weight: 2 });
  if (!free.line) return { free };
  // Only count uses of the same role in the same type of context.
  const context = (t) =>
    [
      t.actor,
      m.gates.some((g) => g.cell === t.before.actors[t.actor] || g.cell === t.after.actors[t.actor])
        ? 'gate'
        : 'ground',
      t.before.actors.findIndex((n, i) => i !== t.actor && n !== t.after.actors[i]),
    ].join('/');
  const first = free.line.find((t) => consumes(m, t) && (!m.tow?.[t.actor] || context(t).includes('/gate/')));
  if (!first) return { free };
  const uses = free.line
    .map((t, i) => (consumes(m, t) && context(t) === context(first) ? i : -1))
    .filter((i) => i >= 0);
  if (!uses.length) return { free };
  const reject = (t) => consumes(m, t);
  const guaranteed = route(m, start, active, cap, { weight: 2, reject });
  const index = uses[0],
    test = free.line[index],
    actor = test.actor;
  const position = price(free.line.slice(0, index + 1), active);
  const restricted = { ...m, pull: m.pull.map((v, i) => (i === actor ? false : v)) };
  const other = relaySingleSteps(restricted, test.before).find(
    (t) => t.actor === actor && t.action === test.action,
  );
  const alternative = other?.after ?? test.before;
  const returnRoute = route(m, alternative, actor, cap - position, { weight: 2, reject, limit: 10000 });
  const restore = relaySingleSteps(restricted, alternative).find(
    (t) => t.actor === actor && key(t.after) === key(test.before),
  );
  const id = actor + '/' + test.action + '/' + key(test.before);
  const facts = [
    ['disponible', id],
    ['prévoit', 'joint', id, key(test.after)],
    ['prévoit', 'alone', id, key(alternative)],
  ];
  const links = supposer(
    facts.map((fait) => ({ fait, ref: source, contexte: source, instant: 0 })),
    { contexte: source, instant: 0 },
  ).filter((x) => x.id === 'C13' && x.roles.H === 'joint' && x.roles.K === 'alone');
  const comparison = {
    context: context(first),
    preceding: m.tow?.[actor]?.after,
    position,
    actor,
    action: test.action,
    uses: uses.map((i) => price(free.line.slice(0, i + 1), active)),
    positive: key(test.after),
    negative: key(alternative),
    recovery: returnRoute.cost ?? null,
    inverse: restore?.action ?? null,
    normal: free.cost,
    avoid: guaranteed.cost ?? null,
    links: links.map((l) => l.attendu),
  };
  return { free, guaranteed, comparison, other, returnRoute };
}
