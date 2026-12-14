import { supposer } from '../rs04/supposer.mjs';
export function linksFor(q) {
  const {
    writer,
    reader,
    scope: ref,
    current: { value: current },
    required: { value: need },
    produced: { value: produced },
  } = q;
  const facts = [];
  function add(source, ...fait) {
    facts.push({ ref: source.ref, contexte: ref, instant: 0, fait });
  }
  add(q.required, 'requiert', reader, need);
  add(q.produced, 'produit', writer, produced);
  if (current !== need) add(q.current, 'manque', need);
  else {
    const ready = 'ready/' + reader;
    add(q.current, 'actif', current);
    add(q.required, 'actif', ready);
    add(q.required, 'indiceLien', current, ready);
    if (produced !== current) add(q.produced, 'libérable', current);
  }
  const links = supposer(facts, { contexte: ref, instant: 0 });

  return links;
}
