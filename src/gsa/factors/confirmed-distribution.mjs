// A suffix belongs to a current hypothesis and a precise observed ledger.
// It cannot grant authority across a missing selection or a level boundary.
import {verifyContinuation} from '../verified-continuation.ts';
import {complete,identity,transfer} from './allocation.mjs';

const signature=spec=>JSON.stringify([spec.capacity,spec.precedence,
  spec.items.map(t=>[t.where,t.admissible]),!!spec.approval]);
const charge=(focus,i)=>i===0&&focus!=null?1:2;

export function retain(spec,places,focus,moves){
  if(!moves?.length||moves.length>128)return;
  return {law:signature(spec),ledger:identity(places),focus,moves:moves.map(([a,b])=>[a,b])};
}
export function continueDistribution(spec,places,focus,left,verify,saved){
  if(!saved||saved.law!==signature(spec)||saved.ledger!==identity(places)||saved.focus!==focus||
    !saved.moves.length||spec.approval&&!verify)return;
  const {moves}=saved,[[from,to]]=moves;
  if(focus!=null&&from!==focus)return;
  const proof=verifyContinuation(places,moves,left-Number(!!spec.approval),
    (state,[a,b])=>transfer(spec,state,a,b),state=>complete(spec,state),{
      price:(_,__,i)=>charge(focus,i),
      satisfied:state=>state.reduce((n,items,k)=>n+items.filter(i=>spec.items[i].where.includes(k)).length,0)
    });
  if(!proof||proof.pending.length)return;
  const path=moves.flatMap(pair=>pair.map(i=>spec.sites[i].p));
  if(focus!=null)path.shift();
  if(spec.approval)path.push(5);
  if(path.length>left)return;
  return {phase:focus==null?'select':'apply',path,from,to,object:places[from].at(-1),
    moves,expanded:0,cut:false,continuation:{projected:moves.length,cost:path.length,
      recovered:proof.recovered,origin:saved.origin}};
}

// Advance only on an observed match, never on an offer. Re-evaluation
// under the current law and budget happens on the next decision.
export function advanceDistribution(saved,phase,confirmed,places){
  if(!saved||!confirmed)return;
  const {moves}=saved;
  const [from,to]=moves[0];
  if(phase==='select'){
    if(saved.focus!=null||identity(places)!==saved.ledger)return;
    return {...saved,focus:from};
  }
  if(phase!=='apply'||moves.length===1||saved.focus!==from||!places[to]?.length)return;
  // Undo just the observed top transfer in a copy. An unrelated change
  // or a different recipient must not authorize the old continuation.
  const prior=places.slice();
  prior[from]=[...places[from],places[to].at(-1)];
  prior[to]=places[to].slice(0,-1);
  if(identity(prior)!==saved.ledger)return;
  return {...saved,focus:undefined,ledger:identity(places),moves:moves.slice(1)};
}
