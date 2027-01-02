// Predict only equality of the requested component. Extra changes
// may be correlated without being necessary for this substitution.
import {freeRelation,competing,validMask} from './discernment.mjs';
import {prediction,readings,recordContrast,blankScope,checkScope,compact} from './scoped-congruence.mjs';
import {language,clues,stimulus,discrepancy} from './intervention-properties.mjs';

export const empty=()=>blankScope(language.length,clues.length);
export function validate(state,book){
  checkScope(state,book);
  if(state.bits!==language.length||state.clues!==clues.length)
    throw Error('Unknown evidence language');
  return state;
}
function observeEffects(left,right,strict){
  if(left.signal==null||right.signal==null)return null;
  return left.signal===right.signal&&(!strict||left.motion===right.motion);
}
// Incorporate a newly returned operation against past measurements.
// Sharing an intervention between two intellectual operations does not
// manufacture a second observation.
export function receive(snapshot,settings,left,right,book,opt={}){
  const d=discrepancy(left.terms,right.terms,book);
  book.debit({edges:settings.length*3});
  const receipts=[];
  for(const [i,at]of settings.entries()){
    const equal=observeEffects(left.values[i],right.values[i],opt.whole);
    if(equal===null){receipts.push({at,equal,status:'unmeasured'});continue}
    const step=recordContrast(snapshot,at,d,equal,book);
    snapshot=step.snapshot;
    receipts.push({at,equal,status:step.status});
  }
  return {snapshot,d,receipts};
}
export function supported(snapshot,at,book,opt={}){
  if(opt.bare)return {guards:[],views:[freeRelation(language.length)],status:'without'};
  const info=readings(snapshot,at,book,opt);
  return {...info,relation:compact(info.views,book)};
}

// Foreground the difference that still matters to a distinct choice.
// An intervention can be useful in one component and inert in another.
export function forecast(scopes,ds,book){
  book.debit({edges:ds.length*(scopes.length+2)});
  return ds.map(d=>{
    const parts=scopes.map(s=>prediction(s.views,d,book));
    return {parts,holds:parts.includes(false)?false:parts.includes(null)?null:true};
  });
}
export function resolveAgenda(votes,book){
  book.debit({edges:4*votes.length});
  const proven=[],open=[];
  for(const [i,v]of votes.entries()){
    if(v.holds===true)proven.push(i);
    else if(v.holds===null)open.push(i);
  }
  if(proven.length)return {status:'witness',choice:proven[0],open};
  if(!open.length)return {status:'excluded',choice:null,open};
  return {status:'question',choice:open[0],open};
}
export function summary(views,d,book){
  const disputes=views.flatMap((v,i)=>{
    const terms=competing(v,d,book);
    return terms.same===null?[{i,equal:terms.equal,distinct:terms.distinct}]:[];
  });
  return {outcome:prediction(views,d,book),disputes};
}
export function comparison(scene,word,values,book){
  if(values.length!==scene.outputs.length)throw Error('Incomplete measurement');
  return {terms:stimulus(scene,word,book),values};
}

// The deliberately weaker menu arm tests only one property at a time.
// All predicates are supplied as individual possibilities.
export function singleProperty(snapshot,at,book){
  const view=supported(snapshot,at,book,{local:true});
  const {available,necessary}=view.views[0];
  // Consensus of all remaining singletons can be computed from
  // their intersection constraints, with no per-label programme.
  book.debit({edges:2*necessary.length+3});
  const keep=necessary.reduce((mask,c)=>mask&c,available);
  const views=keep?[{bits:language.length,available:keep,necessary:[keep]}]:
    [freeRelation(language.length)];
  return {views,status:keep?'offered':'none',guards:[]};
}

// Control for externally enumerated complete answers. The caller
// supplies a short explicit list; a free learner sees no such list.
export function proposals(snapshot,at,book,list){
  if(!Array.isArray(list)||list.length>8||
    list.some(k=>!validMask(language.length,k)))throw Error('Unsupported offer');
  const {available,necessary}=supported(snapshot,at,book,{local:true}).views[0];
  book.debit({branches:list.length,edges:list.length*(language.length+necessary.length+4)});
  const views=[];
  for(const k of list){
    if((available&k)!==k||necessary.some(c=>!(c&k)))continue;
    const q={bits:language.length,available:k,necessary:[]};
    for(let bit=1;bit<=k;bit*=2)if(bit&k)q.necessary.push(bit);
    views.push(q);
  }
  if(views.length)return {views,status:'specified',guards:[]};
  return {views:[freeRelation(language.length)],status:'none',guards:[]};
}
