// A specific observation does not supply support to a merely similar
// vacancy. Binding by named arguments is independent of array order.
import {canonical} from './knowledge.mjs';
import {generation} from './generation.mjs';

const atom=x=>(typeof x==='string'&&x.length>0)||Number.isSafeInteger(x);
const slots=x=>!!x&&typeof x==='object'&&!Array.isArray(x)&&
  Object.values(x).length>0&&Object.values(x).every(atom);
const tick=x=>Number.isSafeInteger(x)&&x>=0;
const range=(a,b)=>tick(a)&&tick(b)&&a<=b;
const seal=({predicate,args},drop=false)=>canonical([predicate,drop?
  Object.fromEntries(Object.entries(args).filter(([k])=>k!=='beneficiary')):args]);
const unit=x=>Object.keys(x.args).length+1;
export const sign=(yes,no)=>yes?(no?'contested':'established'):(no?'contradicted':'unknown');

// Keep two polarities independently. An indirect reading must name
// the original source. A repeated citation has just one origin.
export function evidenceView(frame,cost,options={}){
  const {facts,scope,now}=frame;
  const g=generation(cost,'scope-of-evidence'),table=new Map(),invalid=[];
  if(!atom(scope)||!tick(now)||!Array.isArray(facts))throw Error('Missing observation domain');
  const base={work:g.stats,invalid};
  if(!g.spend('inspected',facts.length+1))return base;
  for(const [i,f]of facts.entries()){
    if(!atom(f.predicate)||!slots(f.args)||!atom(f.origin)||!atom(f.scope)||
      !range(f.from,f.until)||!tick(f.seen)||!tick(f.recheck)||
      ![true,false,null].includes(f.positive))throw Error('Malformed evidence');
    if(!g.spend('links',unit(f)))return base;
    if(f.scope!==scope||f.seen>now){invalid.push(i);continue}
    const key=seal(f,options.noBeneficiary);
    if(!table.has(key))table.set(key,[]);
    table.get(key).push({i,f});
  }
  function read(query){
    const {from=now,until=from}=query;
    if(!atom(query.predicate)||!slots(query.args)||!range(from,until))throw Error('Incomplete relation');
    if(!g.spend('links',unit(query)))return;
    const group=table.get(seal(query,options.noBeneficiary))??[];
    const rejected=[],pro=[],con=[],seen=new Set(),partial=[],hints=[],models=[];
    if(!g.spend('comparisons',group.length))return;
    for(const {i,f}of group){
      let why=null;
      if(f.recheck<now)why='expired';
      else if(f.from>from||f.until<until)why='outside-window';
      else if(f.visibility!=='visible')why=f.visibility??'missing';
      else if(f.positive===null)why='undetermined';
      else if(f.kind==='hint'){hints.push(i);continue}
      else if(f.kind==='projection'){
        models.push(i);
        if(options.within!==f.model||!atom(f.model))why='other-model';
      }else if(!['observed','necessary'].includes(f.kind))why='unsupported';
      if(why){rejected.push({i,why});continue}
      (f.positive?pro:con).push(i);
      seen.add(f.origin);
    }
    // A partially exposed positive site may be absent from the
    // record. Neither a negative match nor an exact result follows.
    for(const v of rejected)if(v.why!=='expired'&&v.why!=='outside-window')partial.push(v.i);
    const state=sign(pro.length,con.length);
    return {state,pro,con,origins:[...seen],rejected,hints,models,partial,
      stale:state==='unknown'&&rejected.some(v=>v.why==='expired'),
      basis:pro.concat(con).some(i=>facts[i].kind==='projection')?'hypothesis':'evidence'};
  }
  return {...base,read,entries:table.size};
}

// Dependencies are specified by the party recording a premise. Updating
// a date alone cannot invalidate another role or broaden a local refusal.
export function affected(changed,proofs,now,cost){
  if(!tick(now))throw Error('Missing revision date');
  const g=generation(cost,'affected-premises'),keys=new Map(),review=[],retained=[];
  if(!g.spend('inspected',changed.length+proofs.length))return {complete:false,work:g.stats};
  for(const f of changed){
    if(!g.spend('comparisons',unit(f)))return {complete:false,work:g.stats};
    if(f.seen>now)continue;
    const k=canonical([f.scope,seal(f)]);
    if(!keys.has(k))keys.set(k,[]);
    keys.get(k).push(f);
  }
  for(const p of proofs){
    if(!g.spend('links',p.depends.length+1))return {complete:false,work:g.stats};
    let revisit=p.recheck<now;
    for(const f of p.depends){
      const updates=keys.get(canonical([p.scope,seal(f)]))??[];
      if(!g.spend('comparisons',unit(f)+updates.length))return {complete:false,work:g.stats};
      if(updates.some(u=>u.until>=(f.from??now)&&u.from<=(f.until??f.from??now)))revisit=true;
    }
    (revisit?review:retained).push(p.id);
  }
  return {complete:true,work:g.stats,review,retained};
}
