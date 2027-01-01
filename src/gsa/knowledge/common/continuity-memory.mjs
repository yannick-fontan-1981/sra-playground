// A receipt stores counts, never addresses or commands. Values are
// estimates of the two observed treatment arms, not hidden correct labels.
import {generation} from './generation.mjs';

export const vocabulary=['local','remote','opposed','repeated'];
export const version=1;
export const blank=()=>({version,revision:0,events:0,unbound:0,receipts:[],law:null});
const has=(facts,key)=>facts[key]===1||facts[key]===0;
const code=(facts,keys)=>keys.map(k=>facts[k]??'-').join('');
export function contrasts(variables=vocabulary,rate=false){
  if(variables.length>4||new Set(variables).size!==variables.length)
    throw Error('Unsupported number of variables');
  const partitions=Array.from({length:1<<variables.length},(_,mask)=>
    variables.filter((_,j)=>mask&(1<<j))).sort((a,b)=>a.length-b.length);
  return {variables,partitions,rate};
}
const usual=contrasts();

function fit(rows,keys,work,rate){
  if(!work.spend('inspected',rows.length*(keys.length+1)))return;
  const groups=new Map();
  for(const r of rows){
    const value=code(r.facts,keys);
    if(!groups.has(value))groups.set(value,[0,0,0,0]);
    const pair=groups.get(value);
    for(let j=0;j<4;j++)pair[j]+=r.counts[j];
  }
  if(!work.spend('comparisons',groups.size*5))return;
  const entries=[];
  let error=0,blind=0;
  for(const [bits,[nf,ny,pf,py]] of groups){
    // A failed contact does not prove that its rival succeeds. Retain
    // absent and contradictory evidence separately for abstention.
    const minus=(ny+1)/(nf+ny+2),plus=(py+1)/(pf+py+2);
    const seen=nf+ny+pf+py;
    const sign=py+ny===0||plus===minus?0:plus>minus?1:-1;
    // In a reliability study the two actions can both fail or both
    // succeed. Estimate each outcome separately in that case.
    const mistakes=rate?Math.min(nf,ny)+Math.min(pf,py):
      sign===0?seen:sign===1?pf+ny:nf+py;
    const trials=sign===1?py+pf:ny+nf;
    const contrary=sign===1?ny:py;
    error+=mistakes;
    if(!sign||!trials||contrary>=trials)blind++;
    entries.push({bits,sign,support:seen,contradictions:mistakes,
      choices:[nf+ny,pf+py],success:[ny,py]});
  }
  entries.sort((a,b)=>a.bits.localeCompare(b.bits));
  work.held(groups.size+entries.length);
  return {keys,entries,error,blind,score:error*8+keys.length+groups.size+blind};
}
function identity(law){
  return law&&[law.keys.join('/'),...law.entries.map(e=>e.bits+'='+e.sign)].join('|');
}
function hypotheses(state,work,{partitions,rate}){
  let best;
  for(const keys of partitions){
    if(!work.spend('formed',1,1))return;
    const p=fit(state.receipts,keys,work,rate);
    if(!p)return;
    if(!best||p.score<best.score)best=p;
  }
  return best;
}
export function updateContinuity(state,facts,preserve,credit,cost,scheme=usual){
  const {variables}=scheme;
  const work=generation(cost,'maintain-validity');
  const previous=identity(state.law);
  if(typeof credit!=='boolean'||typeof preserve!=='boolean')throw Error('Unobserved treatment');
  if(!work.spend('inspected',variables.length*(1+state.receipts.length)))
    return {status:'unpaid',work:work.stats};
  if(!variables.every(k=>has(facts,k))){
    state.unbound++;
    return {status:'uncertain-context',work:work.stats};
  }
  const clean=Object.fromEntries(variables.map(k=>[k,facts[k]]));
  const bits=code(clean,variables);
  let row=state.receipts.find(v=>code(v.facts,variables)===bits);
  if(!row){row={facts:clean,counts:[0,0,0,0]};state.receipts.push(row)}
  row.counts[Number(preserve)*2+Number(credit)]++;
  state.events++;
  const next=hypotheses(state,work,scheme);
  if(!next)return {status:'unrevised',work:work.stats};
  const change=identity(next)!==previous;
  if(change){state.revision++;if(previous)work.spend('invalidations')}
  state.law=next;
  return {status:previous?change?'revised':'retained':'proposed',
    keys:next.keys,revision:state.revision,work:work.stats};
}

export function interpretContinuity(law,facts,cost,options={}){
  const work=generation(cost,'test-validity');
  const result={work:work.stats,unknown:[],rival:'unrelated-response'};
  if(!law)return {...result,reason:'empty'};
  const {keys,entries}=law;
  if(!work.spend('comparisons',keys.length*(entries.length+1)+entries.length))return result;
  const possible=entries.filter(v=>keys.every((k,i)=>!has(facts,k)||facts[k]===Number(v.bits[i])));
  const unknown=keys.filter(k=>!has(facts,k));
  const signs=new Set(possible.map(v=>v.sign));
  const enough=possible.length===(1<<unknown.length)&&
    possible.every(v=>v.support>=2&&v.contradictions*3<=v.support);
  const stable=signs.size===1&&!signs.has(0)&&enough;
  work.held(possible.length+unknown.length);
  const direction=stable?[...signs][0]:0;
  const discriminating=unknown.length&&signs.size>1;
  return {...result,unknown,keys,direction,
    reason:stable?'supported':discriminating?'missing-discriminator':
      possible.length?'insufficient-evidence':'no-local-case',
    witnesses:possible.map(v=>[v.bits,v.support,v.contradictions,v.sign])};
}
export function compactContinuity(state){
  return {version,revision:state.revision,events:state.events,unbound:state.unbound,
    law:structuredClone(state.law)};
}
