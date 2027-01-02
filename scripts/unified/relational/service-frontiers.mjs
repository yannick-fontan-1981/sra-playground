// Prospective challenges to the provisional equivalences. The historical
// domain remains intact. Exclude it by construction from the new counts.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,digest,save} from '../harness.mjs';
import {measure} from '../../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../../src/gsa/knowledge/atlas/projects.mjs';
import {assign} from '../../../src/gsa/knowledge/common/source-allocation.mjs';
import {maintain} from '../../../src/gsa/knowledge/common/service-window.mjs';
import {plansFor} from './service-cases.mjs';
import {keyFor,output,signatures} from './service-contrasts.mjs';

export function* repeat(){
  const lists=[[],[0],[1],[0,1],[0,0,1],[0,1,1],[0,0],[1,1]];
  const groups=[[0,0,0],[0,1,1],[0,1,0],[0,0,1],[0,1,2]];
  for(const a of lists)for(const b of lists)for(const c of lists){
    const offers=[a,b,c];
    if(!offers.some(t=>t.length===2&&t[0]===t[1]))continue;
    for(const origins of groups)for(let i=0;i<=3;i++)for(let j=0;j<=3;j++){
      for(const [budget,required]of [[3,[]],[2,[]],[3,[0,1]]])
        yield {offers,origins,budget,required,need:[i,j]};
    }
  }
}
export function* fourth(){
  const people=[0,1,2,3];
  const all=Array.from({length:16},(_,k)=>people.map(i=>Math.floor(k/2**i)%2));
  for(const start of [all[1],all[3]])for(const a of all)for(const b of all)for(const c of all){
    for(const authority of [[],[[0,1],[1,2]],[[1,0],[2,1]]]){
      const frames=[start,a,b,c],newWitness=frames.some(v=>v[3]===1);
      if(newWitness)yield {frames,authority,original:0};
      for(const tick of [1,2,3])for(const i of people){
        if((!newWitness&&i!==3)||frames[tick][i])continue;
        const hidden=frames.map(row=>row.slice());
        hidden[tick][i]=-1;
        yield {frames:hidden,authority,original:0};
      }
    }
  }
}
export function authorityCheck(s,p,hidden){
  const at=s.frames.map(row=>row.flatMap((x,i)=>(x===-1?hidden:x)?[i]:[]));
  const valid=at.map(v=>v.length>=(p.strength==='single'?1:2)&&
    (p.identity==='any'||v.includes(s.original)));
  if(p.interval==='use')return valid.at(-1);
  if(!valid[0]||!valid.at(-1))return false;
  if(p.interval==='continuous'&&valid.includes(false))return false;
  if(!valid[1]&&!valid[2])return false;
  if(p.handover==='open')return true;
  const eligible=at.filter((_,i)=>valid[i]);
  return eligible.slice(1).every((next,i)=>{
    const prev=eligible[i];
    return next.some(k=>prev.includes(k))||p.handover==='delegated'&&
      s.authority.some(([x,y])=>prev.includes(x)&&next.includes(y));
  });
}
function rival(s,p){
  const a=authorityCheck(s,p,false),b=authorityCheck(s,p,true);
  return a!==b?'unknown':a?'yes':'no';
}
export function mergePartitions(earlier,now,n){
  // The union splits a class iff either disjoint cohort did.
  const location=(x,i)=>x.findIndex(block=>block.includes(i));
  const keys=Array.from({length:n},(_,i)=>{
    const a=location(earlier,i),b=location(now,i);
    assert(a>=0&&b>=0);
    return [i,a+'/'+b];
  });
  return Array.from(Map.groupBy(keys,x=>x[1]),([,v])=>v.map(t=>t[0]));
}
export function challenge(name){
  assert(name==='allocate'||name==='maintain');
  const old=read(output(name)),first=old.overall.answers.groups;
  const p=name==='allocate',rows=[],pool=p?repeat:fourth,solver=p?assign:maintain;
  const ties=old.pairs.filter(t=>!t.changes).map(({i,j})=>({i,j,n:0,witness:null}));
  const work={replies:0,peak:0,search:0,edges:0,unknown:0};
  const plans=[];
  for(const sample of pool()){
    const answers=[],moves=[];
    for(const {terms}of old.details){
      const cost=measure(initialEffort(),{direct:true});
      const result=solver(sample,terms,cost),bill=cost.report();
      assert(!bill.cuts&&result.reason!=='limit');
      work.replies++;
      work.peak=Math.max(work.peak,bill.branches);
      work.search+=bill.spent.search;work.edges+=bill.spent.edges;
      if(p){
        const alt=plansFor(sample,terms);
        assert.equal(keyFor(result.plans),alt);
        assert.equal(result.state,alt?'yes':'no');
        moves.push(alt);
      }else assert.equal(result.state,rival(sample,terms));
      if(result.state==='unknown')work.unknown++;
      answers.push(result.state);
    }
    for(const item of ties){
      const {i,j}=item;
      if(answers[i]===answers[j])continue;
      item.n++;
      const contrast={sample,left:answers[i],right:answers[j]};
      // Prefer a completely observable witness if one exists.
      if(!item.witness||(!p&&item.witness.sample.frames.flat().includes(-1)&&!sample.frames.flat().includes(-1)))
        item.witness=structuredClone(contrast);
    }
    rows.push(answers);if(p)plans.push(moves);
  }
  const current=signatures(rows,old.n);
  assert.equal(rows.length,p?71040:155136);
  const combined=mergePartitions(first,current.groups,old.n);
  // For plan signatures the empty set is encoded as the empty string.
  const next=p?signatures(plans,old.n):null;
  const choices=p?mergePartitions(old.overall.plans.groups,next.groups,old.n):null;
  return {name,old:digest(old),current,combined,ties,work,next,choices};
}
export const path=name=>'docs/unified/evidence/U881c-'+name+'.json.gz';
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [which,action]=process.argv.slice(2);
  for(const name of which?[which]:['allocate','maintain']){
    const out=challenge(name),file=path(name);
    console.log(name,out.current.n,out.current.groups.length,out.combined.length,out.ties.map(t=>t.n),out.work,digest(out));
    if(action==='--write'){assert(!existsSync(file));save(file,out)}
    assert.equal(digest(out),digest(read(file)));
  }
}