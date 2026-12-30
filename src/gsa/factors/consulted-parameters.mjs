// Trace the *simulator's own* pure, finite, data-only laws. Only the
// symbolic parameters being reasoned over are instrumented. No access
// to a world, a game process or a simulator supplied by an environment.
import {derive} from './finite-relations.mjs';
import {sameEncoding as same} from './collections.mjs';
import {difference} from './shared-conditions.mjs';

const address=path=>JSON.stringify(path);
function watch(tree,path,used){
  if(!tree||typeof tree!=='object')return tree;
  const cache=new Map();
  function request(k){
    used.add(address([...path,String(k)]));
  }
  return new Proxy(tree,{
    get(t,k,receiver){
      if(typeof k!=='string'||k in Object.prototype&&!Object.hasOwn(t,k))
        return Reflect.get(t,k,receiver);
      const v=Reflect.get(t,k,receiver);
      if(typeof v==='function')return v;
      if(!cache.has(k)){
        request(k);
        cache.set(k,watch(v,[...path,k],used));
      }
      return cache.get(k);
    },
    has(t,k){request(k);return Reflect.has(t,k)},
    ownKeys(t){used.add('*');return Reflect.ownKeys(t)},
    set(){throw Error('A symbolic law may not change during evaluation')},
    deleteProperty(){throw Error('A symbolic law may not change during evaluation')},
    defineProperty(){throw Error('A symbolic law may not change during evaluation')},
  });
}
export function consult(formula,input,law){
  const used=new Set([address([])]);
  const outcome=derive(formula,input,watch(law,[],used));
  return {outcome,used};
}
function side(formula,x,a,b,paths,dispute,check){
  const left=consult(formula,x,a),right=consult(formula,x,b);
  if(check){check(left.outcome,x,a);check(right.outcome,x,b)}
  const reads=tag=>left.used.has('*')||right.used.has('*')||left.used.has(tag)||right.used.has(tag);
  return {comparable:!!left.outcome&&!!right.outcome&&same(left.outcome,right.outcome),
    focus:reads(dispute),uses:paths.map(reads),cost:left.used.size+right.used.size};
}
export function consultations(formula,x,laws,options,check){
  const disputed=difference(...laws);
  if(!disputed)throw Error('Require a disagreement');
  const terms=options.map(t=>address(t.delta.path)),tag=address(disputed.path);
  const ask=(a,b)=>side(formula,x,a,b,terms,tag,check);
  const root=ask(...laws);
  const first=options.map(t=>ask(t.left,t.right));
  return {root,first,reads:root.cost+first.reduce((n,t)=>n+t.cost,0),
    calls:2*(1+first.length)};
}
export function screen({root,first},a,b){
  if(a===b||!first[a]||!first[b])throw Error('Need two distinct changes');
  const x=first[a],y=first[b];
  if(!root.comparable||!x.comparable||!y.comparable)return 'incomplete';
  if(!root.uses[a]&&!root.uses[b])return 'unread';
  // E.g. if neither computation after A ever consults B, adding B
  // cannot change their agreement. Make the same check in reverse.
  if(!x.uses[b]||!y.uses[a])return 'inactive';
  if(!root.focus&&(x.focus||y.focus))return 'activated';
  if(!root.uses[a]||!root.uses[b])return 'dependent';
  return 'other';
}
export function* interleave(left,right){
  const a=left[Symbol.iterator](),b=right[Symbol.iterator](),seen=new Set();
  function next(it){
    let t=it.next();
    while(!t.done&&seen.has(t.value))t=it.next();
    if(!t.done)seen.add(t.value);
    return t;
  }
  while(true){
    const l=next(a);if(!l.done)yield l.value;
    const r=next(b);if(!r.done)yield r.value;
    if(l.done&&r.done)break;
  }
}
