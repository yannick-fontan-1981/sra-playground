import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {read,save,digest,sum} from './harness.mjs';
import {conditions,predictions,use} from './effect-selection.mjs';
import {analyze} from './effect-previews.mjs';
const file='docs/unified/evidence/U698b-previews.json.gz';
const keys=Object.keys(conditions);
function prepared(source){
  const {before,readings}=source;
  return predictions(before.command,readings.historical.pre,readings.full.pre);
}
function evaluate(source,{origin,index,hypothesis}){
  const {readings,after}=source;
  if(after.credit)return null;
  const old=origin==='fragment';
  const e=old?readings.historical.evaluation:readings.full.post.outcomes[index];
  const exact=old?e.exact:e.result,all=(old?e.exact:e.pixels)&&after.edits===e.hits;
  return {exact,all,hits:e.hits,pixels:hypothesis.changes.length};
}
const clear=units=>Object.values(units).forEach(t=>t.boundary());
function episode(row){
  const units=Object.fromEntries(keys.map(k=>[k,use(k)]));
  const events=[];
  for(const [i,item]of row.events.entries()){
    if(item.skipped){clear(units);continue}
    const offer=prepared(item),hash=digest(offer),start=i%keys.length;
    const order=keys.slice(start).concat(keys.slice(0,start));
    const trials={};
    for(const k of order){
      const t=performance.now();
      const selected=units[k].predict(offer);
      const time=performance.now()-t;
      trials[k]={...selected,time,seal:digest([hash,selected])};
    }
    assert.equal(hash,digest(offer));
    assert.equal(trials.direct.selected,trials.full.selected);
    assert.deepEqual(trials.direct.estimates,trials.full.estimates);
    const outcomes=offer.claims.map(c=>evaluate(item,c));
    for(const k of order){
      const t=performance.now();
      units[k].observe(outcomes.map(o=>o?.exact));
      const prior=trials[k];
      const duration=prior.time+performance.now()-t;
      const {time,seal,...proof}=prior;
      assert.equal(seal,digest([hash,proof]));
      const {selected,reason,branches}=proof;
      const scope=offer.claims[selected]?.origin;
      const r=proof.estimates?.find(c=>c.id===selected);
      trials[k]={selected,reason,branches,scope,seal,us:Math.round(1000*duration),
        ...(r&&{j:r.j,frequency:[r.good,r.n],reliability:r.reliability}),
        ...(k==='full'&&{estimates:proof.estimates})};
    }
    events.push({at:i+1,level:item.before.level,hash,credit:item.after.credit,
      trials,outcomes});
    if(item.after.credit)clear(units);
  }
  return {code:row.code,events};
}
const n=(a,f)=>a.filter(f).length;
function totals(events,k){
  let exact=0,wrong=0,none=0,whole=0,hits=0,pixels=0,confidence=0,loss=0;
  for(const r of events){
    const trial=r.trials[k];
    const f=r.outcomes[trial.selected];
    if(!f){none++;continue}
    if(f.exact)exact++;
    else wrong++;
    if(f.all)whole++;
    hits+=f.hits;pixels+=f.pixels;
    if(trial.reliability!=null){
      confidence+=trial.reliability;
      loss+=(trial.reliability-Number(f.exact))**2;
    }
  }
  return {exact,wrong,none,whole,hits,pixels,confidence,loss};
}
export function measure(data){
  const all=data.flatMap(t=>t.events);
  const events=all.filter(t=>!t.credit);
  assert.equal(events.length,2720);
  const levels=data.flatMap(t=>[...Map.groupBy(t.events.filter(e=>!e.credit),r=>r.level).values()]);
  assert.equal(levels.length,190);
  const games=data.map(t=>t.events.filter(e=>!e.credit));
  return Object.fromEntries(keys.map(k=>{
    const ms=all.map(t=>t.trials[k].us).sort((a,b)=>a-b);
    const timing=[.5,.95,1].map(p=>ms[Math.ceil(p*ms.length)-1]);
    const by=groups=>sum(groups,m=>totals(m,k).exact/m.length)/groups.length;
    const v=totals(events,k);
    assert(v.exact+v.wrong+v.none===2720);
    if(k==='historical')assert.equal(v.exact,1132);
    if(k==='current')assert.equal(v.exact,1311);
    const branch=all.map(t=>t.trials[k].branches);
    assert(branch.every(t=>t<=32));
    return [k,{...v,us:sum(ms),timing,peak:Math.max(...branch),calls:sum(branch),level:by(levels),game:by(games),
      object:n(events,t=>t.trials[k].scope==='object'),split:n(events,t=>t.trials[k].j>=0),
      selected:n(events,t=>t.trials[k].selected>=0)}];
  }));
}
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',windowsHide:true}).trim();

export function run(output){
  if(existsSync(output)||git('status','--porcelain'))throw Error('Use frozen code and a new destination');
  const prior=read(file);
  assert.deepEqual(analyze(prior.data),prior.summary);
  const source=git('rev-parse','HEAD'),input=digest(prior);
  const data=prior.data.map(episode);
  const summary=measure(data);
  assert.equal(git('rev-parse','HEAD'),source);
  save(output,{source,input,summary,data});
  return summary;
}

export function check(output){
  const {input,data,summary}=read(output),prior=read(file);
  assert.equal(input,digest(prior));
  assert.deepEqual(measure(data),summary);
  assert.deepEqual(data.map(r=>r.code),prior.data.map(t=>t.code));
  for(const [i,r]of data.entries()){
    const again=episode(prior.data[i]);
    for(const [j,s]of again.events.entries())
      for(const k of keys)s.trials[k].us=r.events[j].trials[k].us;
    // Compare the actual wire format. An absent scope has no JSON property.
    assert.deepEqual(r,JSON.parse(JSON.stringify(again)));
  }
  return summary;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [mode,output]=process.argv.slice(2);
  assert(['run','check'].includes(mode));
  const s=mode==='run'?run(output):check(output);
  for(const [k,r] of Object.entries(s))
    console.log(k,r.exact,r.wrong,r.none,r.whole,r.hits,r.pixels,r.split,r.us,r.timing.join('/'));
}
