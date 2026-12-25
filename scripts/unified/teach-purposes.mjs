// Mine roles from traces of successful play. The learner sees no diagram,
// policy, title, action, level, order of visits or coordinates. A terminal
// contact is a weak label; it may itself be incidental to the success.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {evidence,read,save,digest} from './harness.mjs';
import {recordAt,mentors,decode} from './distill-records.mjs';
import {ranking} from './teach-relations.mjs';
import {scan,move,unit,at} from '../../src/gsa/factors/scene.mjs';
import {sites} from '../../src/gsa/factors/site-roles.mjs';
import {balanced,induce} from '../../src/gsa/factors/induction.mjs';
import {groundAfter,describePlaces,checkPurposes,attributes,purposes} from '../../src/gsa/factors/purposes.mjs';

const store=(dir,m)=>join(dir,'purposes',m.code+'.json.gz');
const location=evidence+'U72-purposes.json.gz';
const dict=()=>Object.fromEntries(purposes.map(k=>[k,[]]));
const picture=event=>scan(decode(event.frame,event.w));
function examples(area,scene,events,resolve){
  const features=describePlaces(area,scene);
  const used=new Set(),end=new Set(),pulse=new Set();
  for(const e of events){
    const x=resolve(e);
    if(!x||x.occupied)continue;
    if(e.credit)end.add(x);
    else used.add(x);
    if(e.d===5)pulse.add(x);
  }
  const samples={};
  for(const [role,chosen] of Object.entries({visit:used,finish:end,activate:pulse})){
    if(!chosen.size)continue;
    const yes=[],no=[],distinct={yes:[],no:[]};
    for(const [x,t] of features){
      if(x.occupied)continue;
      (chosen.has(x)?yes:no).push(t.mask);
      if(!t.terrain&&t.copies<=Math.sqrt(area.cells.length))
        distinct[chosen.has(x)?'yes':'no'].push(t.mask);
    }
    if(yes.length&&no.length)samples[role]={yes,no,...distinct.yes.length&&distinct.no.length&&{distinct}};
  }
  return samples;
}
export function collect(sequence){
  const frames=new Map();
  const image=e=>{if(!frames.has(e))frames.set(e,picture(e));return frames.get(e)};
  const records=[];
  if(sequence.some(e=>e.xy)){
    const view=image(sequence[0]);
    for(const area of sites(view)){
      const samples=examples(area,view,sequence,e=>e.xy&&area.hit(e.xy));
      records.push({observed:'address',samples});
    }
  }
  for(let i=0;i<sequence.length-1;i++){
    const e=sequence[i];
    if(!move(e.d))continue;
    const scene=image(sequence[i+1]),h=groundAfter(scene,image(e),e.d);
    if(!h)continue;
    const {actor,area,step}=h;
    // Label intermediate arrivals using the actual public position. For
    // the last action the old image disappears. Project a single stride
    // only when the same unambiguous moving component is still present.
    const resolve=(event,j)=>{
      if(!move(event.d)&&event.d!==5)return;
      const shift=event.credit&&move(event.d);
      const frame=move(event.d)&&!event.credit?sequence[j+1]:event;
      const carriers=frame&&image(frame).kinds.get(actor.kind);
      if(carriers?.length!==1)return;
      const p=carriers[0].p;
      return area.hit(shift?at(p,unit[event.d],step):p);
    };
    const tail=sequence.slice(i+1);
    const position=new Map(tail.map((t,k)=>[t,i+1+k]));
    const samples=examples(area,scene,tail,t=>resolve(t,position.get(t)));
    records.push({observed:'motion',samples});
    break;
  }
  return records;
}
export function abstract(events){
  let seq=[];
  const results=dict(),counts={levels:0,address:0,motion:0};
  for(const t of events){
    seq.push(t);
    if(!t.credit)continue;
    counts.levels++;
    const records=collect(seq);
    for(const {observed,samples} of records){
      counts[observed]++;
      for(const [k,v] of Object.entries(samples))results[k].push({...v,observed});
    }
    seq=[];
  }
  assert.equal(seq.length,0);
  return {counts,results};
}
function score(model,cases,subset=t=>t){
  const all=cases.map(subset).filter(Boolean).map(t=>ranking(model,t,attributes));
  if(!all.length)return;
  const mean=j=>all.reduce((s,x)=>s+x[j],0)/all.length;
  return {n:all.length,first:mean(0),chance:mean(1),auc:mean(2)};
}
export function fit(dir){
  const bank=read(evidence+'U28-bank.json.gz'),counts={},folds=[],data=new Map();
  for(const m of mentors){
    const row=read(store(dir,m));
    assert.equal(row.hash,m.hash);
    counts[m.code]=row.counts;
    const training=Object.fromEntries(purposes.map(k=>[k,balanced(row.results[k])]));
    data.set(m.code,{...row,training});
  }
  for(const {train,test} of bank.cohorts){
    const donors=train.filter(c=>data.has(c));
    assert(donors.every(c=>!test.includes(c)));
    const models=checkPurposes(Object.fromEntries(purposes.map(role=>{
      const examples=donors.map(c=>data.get(c).training[role]).filter(t=>t.length);
      return [role,induce(examples,{vocabulary:attributes})];
    })));
    const scores={};
    for(const c of test.filter(c=>data.has(c))){
      scores[c]={};
      for(const k of purposes){
        const cases=data.get(c).results[k];
        if(!cases.length)continue;
        scores[c][k]={
          all:score(models[k],cases),distinct:score(models[k],cases,t=>t.distinct),
          address:score(models[k],cases,t=>t.observed==='address'&&t),
          motion:score(models[k],cases,t=>t.observed==='motion'&&t)};
      }
    }
    folds.push({test,donors,models,hash:digest(models),scores});
  }
  return {mentors:digest(mentors),partition:digest(bank.identities),counts,folds};
}
let current;
export function purposesFor(code){
  current??=read(location);
  const matches=current.folds.filter(f=>f.test.includes(code));
  assert.equal(matches.length,1);
  const {models,donors,hash}=matches[0];
  assert(!donors.includes(code)&&digest(models)===hash);
  return checkPurposes(models);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,part='fit',total='1']=process.argv.slice(2);
  if(part==='fit'){
    const data=fit(dir);
    save(location,data);
    const all=data.folds.flatMap(f=>Object.values(f.scores));
    for(const role of purposes)for(const pool of ['all','distinct','address','motion']){
      const rows=all.map(x=>x[role]?.[pool]).filter(Boolean);
      if(rows.length)console.log(role,pool,rows.length,rows.reduce((s,x)=>s+x.n,0),
        ['first','chance','auc'].map(k=>(rows.reduce((s,r)=>s+r[k],0)/rows.length).toFixed(4)));
    }
  }else for(const [i,m] of mentors.entries()){
    if(i%Number(total)!==Number(part))continue;
    const trace=recordAt(dir,m);
    const data=abstract(trace.events);
    save(store(dir,m),{hash:m.hash,...data});
    console.log(m.code,data.counts,data.results.finish.length);
  }
}
