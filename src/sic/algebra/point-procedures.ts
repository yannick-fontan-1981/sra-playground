import { add, diff, same, type XY } from '../access-terrain.ts';
import { compareHistories } from '../inner-voice-histories.ts';
import { checkBudget } from './relations.ts';

export type Inputs = readonly [XY,XY,XY];
export type Example = { source:string; inputs:Inputs; output:XY };
export type Expression = 0 | 1 | 2 | { op:'add'|'diff'; left:Expression; right:Expression };

// Up to three leaves, including repetitions. Keep every intermediate sum exact.
function checkPoints(points:readonly XY[]) {
  for (const p of points) if (p.length!==2 || !p.every(n=>Number.isSafeInteger(n) &&
      Math.abs(n)<=Math.floor(Number.MAX_SAFE_INTEGER/3))) throw new RangeError('Invalid grid point');
}

// All expressions are linear in the three arguments. Equal coefficients
// imply equal results on the whole domain, even away from the examples.
function coefficients(tree:Expression):number[] {
  if (typeof tree==='number') return [0,1,2].map(i=>Number(i===tree));
  const b=coefficients(tree.right);
  return coefficients(tree.left).map((a,i)=>tree.op==='add'?a+b[i]!:a-b[i]!);
}

function evaluate(tree:Expression, inputs:Inputs):XY {
  if (typeof tree === 'number') return inputs[tree];
  const a = evaluate(tree.left,inputs), b = evaluate(tree.right,inputs);
  return tree.op === 'add' ? add(a,b) : diff(a,b);
}

// Increasing number of operations. No constants, game labels or preferred
// argument order. A partial enumeration never certifies a winner.
function* trees(size:number):Generator<Expression> {
  if (!size) { yield 0; yield 1; yield 2; return; }
  for (let n=0;n<size;n++) for (const left of trees(n)) for (const right of trees(size-1-n)) {
    yield {op:'add',left,right};
    yield {op:'diff',left,right};
  }
}

export function learnPoints(examples:readonly Example[], limit:number) {
  checkBudget(limit);
  const seen = new Map<string,Example>();
  for (const e of examples) {
    if (!e.source) throw new TypeError('Missing evidence');
    checkPoints([...e.inputs,e.output]);
    const prior = seen.get(e.source);
    if (prior && (!same(prior.output,e.output) || e.inputs.some((p,i)=>!same(p,prior.inputs[i]!))))
      throw new TypeError('Conflicting source');
    seen.set(e.source,e);
  }
  const training = [...seen.values()];
  if (training.length<2) return {status:'incomplete',reason:'measurements',visited:0} as const;
  let visited=0, errors=Infinity, operations=Infinity;
  const best:{tree:Expression; exceptions:string[]}[]=[];
  for (let size=0;size<=2;size++) {
    for (const tree of trees(size)) {
      if (visited===limit) return {status:'incomplete',reason:'budget',visited} as const;
      visited++;
      const exceptions = training.filter(e=>!same(evaluate(tree,e.inputs),e.output)).map(e=>e.source);
      if (exceptions.length<errors) {
        best.length=0;
        errors=exceptions.length;
        operations=size;
      }
      if (exceptions.length===errors && size===operations) best.push({tree,exceptions});
    }
    if (!errors) break;
  }
  const distinct=new Map(best.map(item=>[coefficients(item.tree).join(),item]));
  return {status:'complete',visited,operations,errors,ties:best.length,
    best:[...distinct.values()],sources:[...seen.keys()]} as const;
}

export function applyPoints(model:ReturnType<typeof learnPoints>, inputs:Inputs) {
  if (model.status!=='complete') return;
  checkPoints(inputs);
  const values=model.best.map(({tree})=>evaluate(tree,inputs));
  if (compareHistories(values,p=>JSON.stringify(p)).status==='common') return values[0];
}
