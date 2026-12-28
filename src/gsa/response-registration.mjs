import {predict,roles,symbol,validPatch} from './response-program.mjs';

// A spatial program is composed only after a failed response. Its centre
// may move with the command, the previous command or the initial movement.
const cycle=['advance','probe','back','across'];
const reference=(rule,e)=>rule.basis==='command'?e.action:rule.basis==='previous'?e.prior:'advance';
const offset=(rule,e)=>cycle[(cycle.indexOf(reference(rule,e))+rule.turn)%4];
const ref=x=>typeof x==='string'&&x.length>0&&x.length<=256;
const same=(a,b)=>symbol(a)===symbol(b);
const models=['full','learned'].flatMap(mask=>['initial','previous','command'].flatMap(basis=>
  cycle.map((_,turn)=>({basis,turn,mask}))));

export function assemble(program,input){
  if(program?.op!=='exchange'||!validPatch(input.before)||!roles.includes(input.prior)||!roles.includes(input.action)||
     !validPatch(input.here)||!Array.isArray(input.around)||input.around.length!==4||
     !input.around.every(row=>row===null||validPatch(row)))throw Error('invalid registration input');
  const expected=predict(program,[{role:input.prior,patch:input.before}],input.action);
  const scans={};
  for(const mask of ['full','learned']){
    const indices=mask==='full'?expected.map((_,i)=>i):[0,...program.slots];
    const matches=row=>row&&indices.every(i=>row[i]===expected[i]);
    scans[mask]={indices,stationary:matches(input.here),
      candidates:roles.filter((_,i)=>matches(input.around[i]))};
  }
  const fits=models.filter(rule=>{
    const {stationary,candidates}=scans[rule.mask];
    return !stationary&&candidates.length===1&&candidates[0]===offset(rule,input);
  });
  return {expected,scans,fits};
}
export function restorationMatches(program,e,returned){
  if(!validPatch(returned))return false;
  const moved=predict(program,[{role:e.prior,patch:e.before}],e.action);
  const reverse=cycle[(cycle.indexOf(e.action)+2)%4];
  const expected=predict(program,[{role:e.action,patch:moved}],reverse);
  return [0,...program.slots].every(i=>expected[i]===returned[i]);
}

export function calibrate(program,examples){
  if(!Array.isArray(examples)||examples.length>64)throw Error('invalid registration history');
  let possibilities=models;
  const actions=new Set(),sources=new Set();
  for(const e of examples){
    if(!ref(e.source)||!ref(e.moved)||!ref(e.restored)||e.source===e.moved||e.restored===e.moved||
       sources.has(e.source)||!validPatch(e.returned)||e.verdict!=='isolated')
      throw Error('invalid registration witness');
    const {fits}=assemble(program,e);
    if(!restorationMatches(program,e,e.returned))throw Error('missing restored response');
    possibilities=possibilities.filter(p=>fits.some(q=>same(p,q)));
    if(!possibilities.length)throw Error('conflicting registration witness');
    actions.add(e.action);
    sources.add(e.source);
  }
  const bases=new Set(possibilities.map(p=>p.basis));
  const adopted=sources.size>=2&&actions.size>=2&&bases.size===1;
  return structuredClone({phase:adopted?'adopted':sources.size?'trial':'explore',
    rule:adopted?possibilities[0]:undefined,possibilities,sources:[...sources]});
}
export function locate(program,state,input){
  const {expected,scans,fits}=assemble(program,input);
  const permitted=state.rule?[state.rule]:state.possibilities;
  const consistent=fits.filter(f=>permitted.some(r=>same(r,f)));
  const proposals=[...new Set(consistent.map(rule=>offset(rule,input)))];
  return {expected,scans,consistent,role:proposals.length===1?proposals[0]:undefined};
}
