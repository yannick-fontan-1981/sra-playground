// Full opt-in library for SIC. No judge, stored answer or game in the runtime path.
import { evidence } from './gsa-evidence.ts';
export { shapeOf, shapeIndex, learnedDispatch } from './gsa-shapes.ts';
import { stream } from './gsa-stream.ts';
import { catalogRouter } from './gsa-catalog-router.ts';
import intents from '../../docs/diagnostics/gsr-algebra/cooperation/integration/i3c-intents.json' with { type: 'json' };
import signatures from '../../docs/diagnostics/gsr-algebra/cooperation/integration/i3b-ports.json' with { type: 'json' };
import bindings from '../../docs/diagnostics/gsr-algebra/cooperation/integration/i3-bindings.json' with { type: 'json' };
import { modules } from '../../docs/diagnostics/gsr-algebra/cooperation/integration/i3-links.mjs';
import { build } from '../../docs/diagnostics/gsr-algebra/cooperation/exhaustivite/base/suite/requetes.mjs';
import { compile } from '../../docs/diagnostics/gsr-algebra/cooperation/exhaustivite/base/suite/compilateur-b23.mjs';
import { library } from './gsa-library.ts';
export { algebra, native, stage } from './gsa-library.ts';

const formulas = build(false);
const scalar = (x) => typeof x === 'string' || Number.isSafeInteger(x);

function query(id) {
  if (!Object.hasOwn(formulas, id)) throw Error('No formula ' + id);
  let compiled;
  return (domain, tables) => {
    compiled ??= compile(formulas[id]);
    if (
      !Array.isArray(domain) ||
      !domain.length ||
      domain.some((x) => !scalar(x)) ||
      new Set(domain).size !== domain.length
    )
      throw TypeError('A nonempty finite domain of distinct atoms is required');
    const set = new Set(domain),
      input = { Domain: domain.map((x) => [x]) };
    for (const [name, n] of compiled.arities) {
      if (
        !tables ||
        !Object.hasOwn(tables, name) ||
        !Array.isArray(tables[name]) ||
        tables[name].some((r) => !Array.isArray(r) || r.length !== n || r.some((x) => !set.has(x)))
      )
        throw TypeError('Missing or invalid relation ' + name + '/' + n);
      input['r' + name] = tables[name];
    }
    const answer = compiled.run(input);
    if (answer.interrupted) return { status: 'interrupted' };
    return compiled.outputs.map(({ name, vars }) => ({
      columns: vars.slice(),
      rows: answer(name).map((r) => r.slice()),
    }));
  };
}
export const gsa = library(
  bindings.map(([id, name, group, contract, proof, verdict, module, method, signature]) => {
    const run = group === 'GT01' ? query(id) : modules[module]?.[method];
    return [{ id, name, group, contract, proof, verdict, module, method, signature }, run];
  }),
);
export function requiredRelations(id) {
  if (gsa.describe(id).group !== 'GT01') throw TypeError('Not a finite formula');
  return Object.fromEntries(compile(formulas[id]).arities);
}

// Machine descriptors are indexed by identity. Construct them in the same module as the evaluator.
export * as machinePrograms from '../../docs/diagnostics/gsr-algebra/cooperation/exhaustivite/base/suite/piles.mjs';

export const routing = catalogRouter(gsa, signatures, requiredRelations, intents);
export const observationStream = () => stream(routing);
export const evidenceRouter = () => evidence(routing);
export { principle, preserve, alternative } from './gsa-principles.ts';
export { monitor } from './gsa-principle-review.ts';
export { recall, conflict, protocol } from './gsa-transfer.ts';
