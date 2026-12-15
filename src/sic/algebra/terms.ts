import { assertPortableNumber, assertUnicode, immutableJson } from '../../logos-engine/canonical.ts';
import { substitute, unify } from '../../logos-engine/kernel.ts';

// Absence is represented by an omitted column. Structural null is not a measurement.
export type Scalar = boolean | number | string;
export type Fields = Readonly<Record<string, Scalar>>;
export type Term = Scalar | { readonly variable: string };
export type Pattern = Readonly<Record<string, Term>>;

function scalar(value: unknown): asserts value is Scalar {
  if (typeof value === 'number') assertPortableNumber(value);
  else if (typeof value === 'string') assertUnicode(value);
  else if (typeof value !== 'boolean') throw new TypeError('Expected a measured Logos scalar');
}

export function fields(values: Fields): Fields {
  for (const [name, value] of Object.entries(values)) {
    if (!name) throw new TypeError('Empty column');
    scalar(value);
  }
  return immutableJson(values);
}

function variableName(term: { readonly variable: string }) {
  if (!Object.hasOwn(term, 'variable') || Object.keys(term).length !== 1 ||
      typeof term.variable !== 'string' || !term.variable || term.variable.includes('.'))
    throw new TypeError('Invalid Logos variable');
  return term.variable;
}

// Logos unify uses structured variables and namespaces, whereas substitute
// uses $paths. Keep the private term encoding inside the kernel.
export function bind(pattern: Pattern, values: Fields): Fields | undefined {
  const terms: Term[] = [], actual: Scalar[] = [];
  const bindings = new Map<string, Scalar>();
  for (const [column, term] of Object.entries(pattern)) {
    if (!Object.hasOwn(values, column)) return;
    const value = values[column]!;
    scalar(value);
    if (term && typeof term === 'object') {
      bindings.set(variableName(term), value);
    } else scalar(term);
    terms.push(term);
    actual.push(value);
  }
  if (unify(terms, actual).matched) return fields(Object.fromEntries(bindings));
}

export function instantiate(pattern: Pattern, bindings: Fields): Fields {
  const entries = Object.entries(pattern).map(([column, term]) => {
    if (!term || typeof term !== 'object') return [column, term] as const;
    const value = substitute('$' + variableName(term), bindings);
    scalar(value);
    return [column, value] as const;
  });
  return fields(Object.fromEntries(entries));
}
