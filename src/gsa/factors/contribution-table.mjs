// Algebraic compilation of a sum of one- and two-predicate rules.
// A transferable predicate is a member of a fixed observable vocabulary.
// Only indices into that vocabulary and scalar weights cross the boundary.
import {features} from './induction.mjs';
import {effects} from './changed-use.mjs';
import {projections} from './projected-relations.mjs';
import {preparation} from './contrast-credit.mjs';

const prefix=(s,a)=>a.map(name=>s+'/'+name);
const parts=['point','unbound','center','offset','move','button','background','edge','several',
  'counterpart','same ink',...features,...prefix('meet',features)];
const category=['point','motion','press',...features];
export const predicates=[...new Set([
  ...prefix('prior',[...category,'changed','more','fewer','several','one']),
  ...prefix('action',category),...prefix('role',parts),
  ...prefix('delta/became',parts),...prefix('delta/lost',parts),'delta/retained','delta/repeated',
  ...prefix('relation/project',projections),...prefix('relation/rel',effects),'pair/repeat','pair/shared','pair/axis'
])].sort();
const index=new Map(predicates.map((t,j)=>[t,j]));
function identify(t){
  const i=index.get(t);
  if(i==null)throw Error('Predicate outside the public vocabulary');
  return i;
}
export function compress(rules){
  const sums=new Map();
  for(const rule of rules){
    const weight=rule.weight/rule.alternatives.length;
    for(const h of rule.alternatives){
      const [a,b=a]=h.tests.map(identify).sort((x,y)=>x-y);
      if(h.tests.length<1||h.tests.length>2)throw Error('Only conjunctions of at most two features');
      const k=a*predicates.length+b;
      sums.set(k,(sums.get(k)??0)+weight*h.orientation);
    }
  }
  return [...sums].sort(([a],[b])=>a-b).filter(([,v])=>Math.abs(v)>1e-12)
    .map(([k,v])=>[Math.floor(k/predicates.length),k%predicates.length,v]);
}
export function lookup(rules){
  const n=predicates.length;
  const table=new Float64Array(n*n);
  if(!Array.isArray(rules)||rules.length>n*(n+1)/2)throw Error('Malformed contribution table');
  let last=-1;
  for(const row of rules){
    if(!Array.isArray(row)||row.length!==3)throw Error('Malformed conjunction');
    const [a,b,w]=row,k=a*n+b;
    if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||a>b||b>=n||last>=k||
      !Number.isFinite(w)||Math.abs(w)>1)throw Error('Invalid contribution');
    table[k]=table[b*n+a]=w;last=k;
  }
  return input=>{
    let score=0;
    const indexes=input.map(identify);
    for(let i=0;i<indexes.length;i++){
      const base=n*indexes[i];
      for(let j=0;j<=i;j++)score+=table[base+indexes[j]];
    }
    return score;
  };
}
// Hold the physical preparation and all earlier facts fixed. One model
// predicts its public effect, the rival predicts the initial scene.
// The latter is an imagined null experiment, not another real frame.
export function contrastAt(s,b,next,score){
  const yes=preparation(s,b,next),no=preparation(s,b,s);
  return candidate=>{
    const observed=score(yes(candidate)),identity=score(no(candidate));
    return {observed,identity,change:observed-identity};
  };
}
