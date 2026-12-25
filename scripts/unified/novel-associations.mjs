// Audit only. Read completed public trajectories and reproduce every
// stationary pooling certificate from prefixes, without calling the pilot.
// The actual rule table and true command pairs never enter the audit.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {digest,read,save} from './harness.mjs';
import {design,world} from './novel-scenes.mjs';
import {validate} from './novel-audit.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {cells,readSites,same} from '../../src/gsa/factors/permutation.mjs';
import {opKey} from '../../src/gsa/factors/effects.mjs';

function factorial(n){
  let b=0;
  while(n>1)b+=Math.log(n--);
  return b;
}
// Count admissible bijections independently by column multiplicities.
function mass(samples){
  const n=samples[0].before.length;
  const index=field=>{
    const counts=new Map();
    for(let i=0;i<n;i++){
      const key=JSON.stringify(samples.map(t=>t[field][i]));
      counts.set(key,(counts.get(key)??0)+1);
    }
    return counts;
  };
  const counts=index('before');
  assert.deepEqual(counts,index('after'),'inconsistent common law');
  return [...counts.values()].reduce((a,c)=>a+factorial(c),0)-factorial(n);
}
export function verifyLink(link,table){
  const {sources,input,population,support,surplus}=link;
  assert(sources.length>=2&&new Set(sources.map(t=>t.name)).size===sources.length);
  assert.equal(sources.find(t=>t.name===input)?.reverse,false);
  assert(Number.isSafeInteger(population)&&population>=sources.length&&population<=table.size);
  const all=[];
  let separate=0;
  for(const {name,reverse,phase,observations}of sources){
    const h=table.get(name);
    assert(h?.length===observations&&h.some(t=>!same(t.before,t.after)));
    assert.equal(phase,0);
    assert.equal(typeof reverse,'boolean');
    separate+=mass(h);
    for(const {before,after}of h)all.push(reverse?{before:after,after:before}:{before,after});
  }
  assert.equal(support,all.length);
  const prior=(sources.length-1)*Math.log(Math.max(2,2*(population-1)));
  const gap=mass(all)-separate-prior;
  assert(gap>0&&Math.abs(gap-surplus)<1e-8,'unsupported pooled explanation');
}
function trace(design,cell,sample){
  const sim=world(design,cell.law,cell.display,cell.menu);
  let s=scan(sim.observe().rows);
  const fields=cells(s),history=fields.map(()=>new Map());
  let plans=0,issued=0,verified=0,failed=0,reverse=0,used=false,final=false;
  for(const e of sample.events){
    // Even an operator in a hypothetical future has to be justified now.
    if(e.links){
      assert.equal(e.links.length,e.horizon);
      plans++;
      for(const link of e.links)if(link){
        let found=false;
        for(const table of history){
          try{verifyLink(link,table);found=true;break}
          catch(error){if(!(error instanceof assert.AssertionError))throw error}
        }
        assert(found,'no public history justifies a step of the proposed route');
      }
    }
    final=false;
    for(const [i,z]of (e.laws??[]).entries())if(z.link){
      verifyLink(z.link,history[z.field]);
      assert.deepEqual(z.link,e.links[0]);
      assert.equal(z.link.support,z.support);
      used=true;
      issued++;
      if(z.link.sources.some(t=>t.reverse))reverse++;
      if(e.readings[i]===true)verified++;
      if(e.readings[i]===false)failed++;
      final=Boolean(e.expectsWin);
    }
    const n=scan(sim.send(e.command).rows);
    if(typeof e.command.d==='number'){
      const k=opKey({d:e.command.d,p:e.command.point});
      for(const [i,g]of fields.entries()){
        const before=readSites(g,s),after=readSites(g,n);
        if(!before||!after)continue;
        const table=history[i];
        if(!table.has(k))table.set(k,[]);
        const list=table.get(k);
        if(!list.some(t=>same(t.before,before)&&same(t.after,after)))list.push({before,after});
      }
    }
    s=n;
  }
  return {plans,issued,verified,failed,reverse,used:Number(used),wonWithLink:Number(used&&sample.won),
    correctFinal:Number(final&&sample.won),falseFinal:Number(final&&!sample.won)};
}
export function audit(data,previous=[]){
  const validation=validate(data,previous);
  const rows=data.policies.map(({policy})=>({policy,byLaw:{}}));
  for(const t of data.results){
    const d=design(t.seed);
    for(const c of t.results)for(const [i,s]of c.attempts.entries()){
      const total=rows[i].byLaw[c.law]??={};
      if(!s.events.some(e=>e.links||e.laws?.some(m=>m.link)))continue;
      const z=trace(d,c,s);
      for(const [k,v]of Object.entries(z))total[k]=(total[k]??0)+v;
    }
  }
  return {source:digest(data),validation,rows};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [file,out,...previous]=process.argv.slice(2);
  const r=audit(read(file),previous.map(read));
  console.log(r.validation.checked);
  for(const {policy,byLaw} of r.rows)console.log(policy,byLaw);
  save(out,r);
}
