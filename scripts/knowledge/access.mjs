// Examiner only. Generated transition tables, no scripts of expected commands.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {instance,development} from '../unified/demand-scenes.mjs';
import {verify} from '../unified/demand-lab.mjs';
import {buildMotion} from '../../src/gsa/factors/participant-motion.mjs';
import {constructPlan} from '../../src/gsa/factors/construct-plan.mjs';
import {accessCatalog,accessForms,accessPlan} from '../../src/gsa/knowledge/access.mjs';

// Each lane is traversable only while a source is occupied or vacant.
// The input labels, actor order and site labels are permuted independently.
export function lanes(pattern,{extra=0,seed=1,cycle=false}={}){
  let z=seed;
  function shuffle(n){
    const a=Array.from({length:n},(_,i)=>i);
    for(let i=n-1;i>0;i--){
      z=(Math.imul(z,1664525)+1013904223)>>>0;
      const j=z%(i+1);
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  const n=1+pattern.length+extra,sites=shuffle(2*n),members=shuffle(n),modes=shuffle(n);
  const groups=[],places=[],steps=[],rules=[],actions=[1,2,3];
  for(let i=0;i<n;i++){
    const member=members[i],x=sites[2*i],y=sites[2*i+1];
    groups[modes[i]]=[member];
    places[member]=x;
    const [a,b]=shuffle(3);
    steps[member]=[];
    (steps[member][a+1]=[])[x]=y;
    (steps[member][b+1]=[])[y]=x;
    if(i<pattern.length){
      const fill=pattern[i]==='+';
      rules.push({op:'some',sources:[sites[2*i+(fill?3:2)]],targets:[{site:y,when:fill}]});
    }
  }
  if(cycle)rules.push({op:'some',sources:[sites[1]],targets:[{site:sites[2*pattern.length+1]}]});
  const domain=buildMotion({count:2*n,actions,steps,groups,selectable:modes,rules,
    goals:[{assignments:[[members[0],[sites[1]]]]}]});
  return {domain,state:{places,mode:modes[0]},remaining:1+3*pattern.length};
}

const minus=effect=>accessCatalog(accessForms.filter(x=>x.effect!==effect));
const arms={indexed:{},direct:{strategy:'direct'},scan:{strategy:'scan'},
  noVacancy:{catalog:minus('vacant')},noHolder:{catalog:minus('occupied')},
  shallow:{maxDepth:5},legacy:null,breadth:null};
export function trial({domain:d,state,remaining},arm,limit=32){
  const opts={remaining,limit,relations:250000};
  const initial=structuredClone(state);
  let shifts=0;
  const model={...d,shift:(s,op)=>{shifts++;return d.shift(s,op)}};
  const start=performance.now();
  const r=arms[arm]?accessPlan(model,state,{...opts,...arms[arm]}):
    constructPlan(model,state,{...opts,breadth:arm==='breadth'});
  const ms=performance.now()-start;
  const solved=verify(d,state,r.steps,remaining);
  assert.deepEqual(state,initial);
  assert(r.meter.expanded<=limit&&r.meter.work<=opts.relations);
  return {arm,solved,ms,shifts,expanded:r.meter.expanded,work:r.meter.work,
    status:r.status??r.log.finish,steps:r.steps?.map(t=>t.op),proof:r.log};
}
export function compare(scene,limit=32){
  const results=Object.fromEntries(Object.keys(arms).map(k=>[k,trial(scene,k,limit)]));
  for(const key of ['direct','scan'])assert.deepEqual(results[key].steps,results.indexed.steps);
  return results;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  for(const kind of [...development,'+','++','+-','-+','+-+','+-+-','+-+-+-']){
    const rows=[];
    for(const seed of [7,31,67,103]){
      const scene=development.includes(kind)?instance(kind):lanes(kind,{seed});
      rows.push(compare(scene));
      if(development.includes(kind))break;
    }
    const tally=key=>rows.filter(r=>r[key].solved).length;
    console.log(kind,rows.length,Object.keys(arms).map(k=>k+'='+tally(k)).join(' '),
      'first',rows[0].indexed.expanded,rows[0].legacy.status,rows[0].breadth.status);
  }
  const nested=lanes('+-+-+-');
  for(const limit of [32,64,128]){
    for(const arm of ['legacy','breadth','direct','indexed']){
      const {expanded,shifts,work,status}=trial(nested,arm,limit);
      console.log({limit,arm,status,expanded,shifts,work});
    }
  }
  for(const extra of [0,10,100,1000]){
    const scene=lanes('+-',{extra});
    const times={indexed:[],direct:[]};
    for(let i=0;i<41;i++){
      for(const arm of i%2?['indexed','direct']:['direct','indexed']){
        const r=trial(scene,arm);
        assert(r.solved);
        if(i)times[arm].push(r.ms);
      }
    }
    for(const [arm,ms] of Object.entries(times)){
      ms.sort((a,b)=>a-b);
      console.log('cost',extra,arm,{median:ms[19],p95:ms[37],max:ms.at(-1)});
    }
  }
}
