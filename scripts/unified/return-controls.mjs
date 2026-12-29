// Exhaustive reachability on small, synthetic spaces only. Candidate goals
// are enumerated AFTER the probe. Neither selector sees any objective.
import {unit} from '../../src/gsa/factors/scene.mjs';
import {contacts} from '../../src/gsa/factors/contact-evidence.mjs';
import {indexWorld,transition,identify} from '../../src/gsa/factors/processes.mjs';
import {contactQuestion,probeReturns,reversibleContact,returnCounters} from '../../src/gsa/factors/motion-study.mjs';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
const menu=[1,2,3,4],names=Object.keys(contacts);
export const empty=(i,j)=>({turn:0,agents:[i],crates:[j],mirrors:[],bridges:[],threats:[]});
export function world(w,h,walls){
  const count=w*h;
  const cells=Array.from({length:count},(_,i)=>({p:[i%w,Math.floor(i/w)]}));
  const step=unit.map(([a,b])=>cells.map(({p:[x,y]},i)=>
    x+a<0||x+a>=w||y+b<0||y+b>=h?-1:i+w*b+a));
  const free=cells.map((_,i)=>i).filter(i=>!walls.includes(i));
  return indexWorld({w,h,count,cells,step,base:empty(...free.slice(0,2)),conditions:[],gates:[],reflectors:[],
    water:Array(count).fill(false),wall:cells.map((_,i)=>walls.includes(i))});
}
const cache=new WeakMap();
function reach(g,origin,k){
  if(!cache.has(g))cache.set(g,new Map());
  const code=k+'#'+identify(origin),reached=cache.get(g);
  if(reached.has(code))return reached.get(code);
  const all=[origin],seen=new Set([identify(origin)]),actor=new Set(),item=new Set();
  for(const state of all){
    actor.add(state.agents[0]);item.add(state.crates[0]);
    for(const d of menu){
      const next=transition(g,state,d,[contacts[k]]);
      if(next&&!seen.has(identify(next))){seen.add(identify(next));all.push(next)}
    }
  }
  const result={actor,item,seen};
  reached.set(code,result);return result;
}
function compare(g,s,d){
  let lost=0,worlds=0,reversible=0,relevant=0;
  for(const k of names){
    const a=reach(g,s,k),next=transition(g,s,d,[contacts[k]])??s,b=reach(g,next,k);
    let any=false;
    if(b.seen.has(identify(s)))reversible++;
    for(const [key,position]of [['actor',s.agents[0]],['item',s.crates[0]]]){
      for(const i of a[key]){
        if(i===position)continue;
        relevant++;if(!b[key].has(i)){lost++;any=true}
      }
    }
    worlds+=Number(any);
  }
  return {lost,worlds,reversible,relevant};
}

function* layout(w,h,pairs){
  yield [];
  if(!pairs){
    for(let i=0;i<w*h;i++)yield [i];
    return;
  }
  // A connected obstacle in both directions.
  for(let i=0;i<w*h;i++){
    if((i+1)%w)yield [i,i+1];
    if(i+w<w*h)yield [i,i+w];
  }
}
function replay(g,s,plan,law){
  let state=s,actions=0;
  for(let p=plan;p;){
    const step=transition(g,state,p.action,[contacts[law]])??state;
    const branches=p.branches.filter(t=>t.reading===identify(step));
    assert.equal(branches.length,1);
    const [b]=branches;
    assert.equal(b.credit,identify(step)===identify(s));
    state=step;p=b.next;actions++;
    assert(actions<=plan.worst);
    if(b.credit)assert(!p);else assert(p);
  }
  assert.equal(identify(state),identify(s));
  return actions;
}
export function trial(sizes,pairs=false){
  const counters=returnCounters(),t={layouts:0,considered:0,offered:0,reachable:0,lost:0,affected:0,
    roles:0,reversible:0,avoidable:0,admitted:0,revised:0,replayed:0,retained:0,atRisk:0,
    affectedAfter:0,byCost:{},firstChecked:0,firstLimited:0,unprovenReversible:0,six:{checked:0,limited:0,admitted:0}};
  for(const [w,h]of sizes)for(const walls of layout(w,h,pairs)){
    const g=world(w,h,walls);t.layouts++;
    for(let a=0;a<w*h;a++)for(let b=0;b<w*h;b++){
      if(a===b||g.wall[a]||g.wall[b])continue;
      const s=empty(a,b);t.considered++;
      const p=contactQuestion(g,s,menu,new Set(),names);
      const guarded=reversibleContact(g,s,menu,new Set(),names,8,counters);
      if(!p){assert(!guarded);continue}
      t.offered++;
      const r=compare(g,s,p.d);
      t.reachable+=r.relevant;t.lost+=r.lost;t.affected+=Number(r.lost>0);t.roles+=r.worlds;
      t.reversible+=Number(r.reversible===names.length);
      if(r.lost>0&&menu.some(d=>d!==p.d&&contactQuestion(g,s,[d],new Set(),names)&&!compare(g,s,d).lost))t.avoidable++;
      const small=probeReturns(g,s,p.d,menu,names,8);
      t.firstChecked+=small.tested;t.firstLimited+=Number(small.status==='limit');
      if(!small.plan&&r.reversible===names.length)t.unprovenReversible++;
      const large=probeReturns(g,s,p.d,menu,names,8,{maxCost:6,limit:20000});
      t.six.checked+=large.tested;t.six.limited+=Number(large.status==='limit');
      t.six.admitted+=Number(!!large.plan);
      if(!guarded)continue;
      t.admitted++;t.revised+=Number(guarded.d!==p.d);
      const v=guarded.d===p.d?r:compare(g,s,guarded.d);
      t.retained+=v.relevant;t.atRisk+=v.lost;t.affectedAfter+=Number(v.lost>0);
      const proof=guarded.d===p.d?small:probeReturns(g,s,guarded.d,menu,names,8);
      assert.equal(proof.status,'restorable');
      assert.equal(proof.cost,guarded.certificate.cost);
      t.byCost[proof.cost]=(t.byCost[proof.cost]??0)+1;
      const lengths=names.map(k=>replay(g,s,proof.plan,k));
      assert.equal(Math.max(...lengths),proof.cost);
      t.replayed+=lengths.length;
    }
  }
  assert.equal(t.admitted,counters.admissible);
  assert.equal(t.offered,counters.opportunities);
  assert.equal(t.offered,t.admitted+counters.abstained);
  assert.equal(t.atRisk,0);
  return {sizes,walls:pairs?'none or two adjacent':'none or one',...t,counters};
}
if(import.meta.main){
  const [mode,tag]=process.argv.slice(2);
  assert.match(tag,/^U\d+[a-z]+$/);
  const path='docs/unified/evidence/'+tag+'-returns.json';
  const data={scope:'Small synthetic grids. One movable participant and one item. All other positions tested independently as goals under six alternative laws. No step deadline in the reachability check.',
    reference:trial([[4,3],[3,4]]),extension:trial([[4,4],[5,3],[3,5]],true)};
  const text=JSON.stringify(data,null,2)+'\n';
  if(mode==='--save')writeFileSync(path,text,{flag:'wx'});
  else {assert.equal(mode,'--check');assert.equal(readFileSync(path,'utf8').replaceAll('\r\n','\n'),text)}
  for(const {offered,affected,admitted,atRisk}of [data.reference,data.extension])
    console.log({offered,affected,admitted,atRisk});
}
