// Post-freeze diagnostic. No change to a ranking, to the authority or to a
// command. Compare the two endpoint patches that 'otherChanges' omits.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {writeFileSync} from 'node:fs';
import {laboratory} from './lab.mjs';
import {regulator} from './obligations.mjs';
const [mode,out]=process.argv.slice(2);
assert.ok(['observe','IC','full'].includes(mode));
const policy=regulator({info:true,cost:true,memory:mode!=='IC',write:mode!=='observe'});
const sample=[],ledger=[],side=[];
const eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
const pixel=(rows,[x,y],{pitch:p,phase:[a,b]})=>rows.slice(b+y*p,b+y*p+p).flatMap(r=>r.slice(a+x*p,a+x*p+p));
globalThis.inspectEndpoints=(p,e,b,a)=>{
  if(!e.from||!e.to||eq(e.from,e.to)||p.facts.select!==undefined)return;
  const src=pixel(b,e.from,p.shape),dst=pixel(b,e.to,p.shape);
  const left=pixel(a,e.from,p.shape),right=pixel(a,e.to,p.shape);
  const distance=e.to.reduce((s,x,i)=>s+Math.abs(x-e.from[i]),0);
  if(distance<=1&&!eq(dst,left))return;
  if(distance===1&&new Set(dst).size<2)return;
  const mask=p.shape.mask;
  const occupied=patch=>mask.filter(i=>patch[i]===p.facts.actor).length>=mask.length-1;
  if(!occupied(src)||!occupied(right))return;
  sample.push({n:p.n,goal:p.offer.kind,distance,from:e.from,to:e.to,expected:p.facts.to,
    plannedContact:p.facts.contact?.at,actualContact:!!p.offer.steps[p.index].contact,command:p.command,
    mark:p.facts.goals.some(g=>eq(g,e.to)),matched:e.matched,external:e.otherChanges,
    glyphExchanged:eq(dst,left)&&new Set(dst).size>1,src,dst,left,right,
    reversed:a.length===b.length&&sample.at(-1)?.n===p.n-1&&sample.at(-1).before===e.endFrame,
    before:p.startFrame,after:e.endFrame});
};
const hook=registerHooks({load(url,ctx,next){
  const result=next(url,ctx);
  if(url.endsWith('/iv05/ss11-native.mjs')){
    const needle="observe('acquire',effect);";
    assert.equal(String(result.source).split(needle).length,2);
    result.source=String(result.source).replace(needle,needle+' globalThis.inspectEndpoints(iv,effect,draft.before.frame,board.frame);');
  }
  return result;
}});
const consider=policy.consider;
policy.consider=function(p,pool,scene,h,o,rows,remaining){
  const n=this.observer.history.length+1;
  const prev=sample.at(-1);
  if(prev?.n===n-1){
    const actor=scene.active.ink;
    const guard=JSON.stringify([actor,prev.from.join(','),prev.command,
      this.observer.history.at(-1).offer.steps[this.observer.history.at(-1).index].tile??prev.expected?.join(',')]);
    ledger.push({after:prev.n,actors:scene.actors.length,transport:!!h.transport,
      learned:!!h.roles[actor]?.exchange,guard:h.guarded.includes(guard),
      trial:h.guarded.includes(this.observer.history.at(-1).offer.test),
      motionVisits:h.motion?.visits.length,proposed:p.kind,first:p.steps[0].action.action_ref,expected:p.steps[0].to});
    if(prev.distance>1&&prev.glyphExchanged&&h.guarded.includes(guard))
      side.push({n,guard,data:structuredClone({h,o,rows,remaining})});
  }
  return consider.call(this,p,pool,scene,h,o,rows,remaining);
};
const r=await laboratory(policy);
hook.deregister();
// The already loaded owner retains its call sites. Disable them on post-run copies.
globalThis.iv06={pool(){},consider(){}};
const {isolated}=await import('../iv05/ss11-native.mjs');
const probes=[];
for(const {n,guard,data} of side){
  const offer=async c=>{
    const p=(await isolated(structuredClone(c)))?.offer;
    return p&&[p.kind,p.steps.map(s=>s.action.action_ref)];
  };
  const unmodified=await offer(data),cut=structuredClone(data);
  cut.h.guarded=cut.h.guarded.filter(x=>x!==guard);
  const without=await offer(cut);
  probes.push({n,unmodified,without,same:eq(unmodified,without)});
}
const {history}=policy.observer;
for(const x of sample)x.mentions=history.filter(h=>h.evidence.includes(history[x.n-1].effect.after)).map(h=>h.n);
const report={mode,trace:r.trace,sample,ledger,probes};
writeFileSync(out+'/exchange-'+mode+'.json',JSON.stringify(report,null,1)+'\n');
console.log(mode,r.trace,sample.filter(x=>x.glyphExchanged).map(x=>x.n),probes.map(x=>[x.n,x.same]));
