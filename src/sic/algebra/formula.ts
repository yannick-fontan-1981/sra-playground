// Controlled language with a supplied lexicon. Only unary relations. Resolve
// references before evaluation and keep both readings of a contradiction.
import { quantify, truth, type Truth, type Evidence } from './inference.ts';
import type { Scalar } from './terms.ts';

type Formula =
  | { kind: 'test'; predicate: string; item: Scalar }
  | { kind: 'not'; body: Formula }
  | { kind: 'all' | 'any'; items: Formula[] };
type Lexicon = {
  predicates: ReadonlyMap<string, string>;
  references: ReadonlyMap<string, readonly Scalar[]>;
  previous?: Scalar;
};
export function evaluateFormula(expr: Formula, facts: readonly Evidence[]): Truth {
  switch (expr.kind) {
    case 'test':
      return truth(facts, expr.predicate, { item: expr.item });
    case 'not': {
      const t = evaluateFormula(expr.body, facts);
      return t === 'supported' ? 'refuted' : t === 'refuted' ? 'supported' : t;
    }
    default:
      return quantify(
        expr.items.map((e) => evaluateFormula(e, facts)),
        expr.kind,
      );
  }
}
export function parseFormula(text: string, lexicon: Lexicon) {
  const tokens = text.normalize('NFC').match(/[()]|[^()\s]+/gu) ?? [];
  if (!tokens.length || tokens.length > 128) return { status: 'invalid' } as const;
  let n = 0;
  const bad = Symbol('syntax');
  let query: { name: string; candidates: readonly Scalar[] } | undefined;
  const take = () => {
    const t = tokens[n++];
    if (!t) throw bad;
    return t;
  };
  function atom(): Formula {
    const t = take();
    if (t === 'non') return { kind: 'not', body: atom() };
    if (t === '(') {
      const expr = disjunction();
      if (take() !== ')') throw bad;
      return expr;
    }
    const predicate = lexicon.predicates.get(t);
    if (!predicate) throw bad;
    const name = take();
    if (['(', ')', 'et', 'ou', 'non'].includes(name)) throw bad;
    const candidates =
      name === 'précédent'
        ? lexicon.previous === undefined
          ? []
          : [lexicon.previous]
        : [...new Set(lexicon.references.get(name) ?? [])];
    if (candidates.length !== 1) query ??= { name, candidates };
    return { kind: 'test', predicate, item: candidates[0] ?? '' };
  }
  function group(join: string, kind: 'all' | 'any', parse: () => Formula): Formula {
    const items = [parse()];
    while (tokens[n] === join) {
      n++;
      items.push(parse());
    }
    return items.length === 1 ? items[0]! : { kind, items };
  }
  const conjunction = () => group('et', 'all', atom);
  function disjunction() {
    return group('ou', 'any', conjunction);
  }
  try {
    const tree = disjunction();
    if (n !== tokens.length) throw bad;
    if (query) return { status: 'clarify', query } as const;
    return { status: 'parsed', tree } as const;
  } catch (e) {
    if (e !== bad) throw e;
    return { status: 'invalid' } as const;
  }
}
