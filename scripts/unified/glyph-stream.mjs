// Keep the action stream, level thresholds, gauge values and all
// post-action credits native. Only the sign regions change palette.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {inspect} from './panel.mjs';
import {trial,physical,summary,compact} from './glyph-compact.mjs';
import {archive} from './glyph-variations.mjs';
import {assay} from './glyph-bindings.mjs';
import {LinkedReserves} from '../../src/gsa/factors/glyph-linking.mjs';
import {dye,table} from './glyph-dyes.mjs';
import {observations} from './glyph-forks.mjs';
import {decode} from './distill-records.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {decant} from '../../src/gsa/factors/meters.mjs';
import {read,save,digest,evidence,sum} from './harness.mjs';

function treatments(joined=false){
  const a=read(observations),p=a.states[a.rows[0].before];
  const keys=table({frame:decode(p.visible,p.width),availableActionIds:p.menu});
  if(joined)return [true,false].flatMap(units=>keys.flatMap(key=>[true,false].map(links=>{
    const denied=(units?'':'wordbreaksunitcue')+(links?'':'rolelinks');
    const policy='counted-factoredaddress'+(denied?'without'+denied:'');
    return {movie:false,key,links,policy,units,joined:true};
  })));
  return [true,false].flatMap(movie=>keys.flatMap(key=>[true,false].map(links=>{
    const policy='counted-factoredaddress'+(links?'':'withoutrolelinks');
    return {movie,key,links,policy};
  })));
}
function display({key,movie,joined}){
  const lens=dye(key);
  if(joined)return {kind:'relabeled-words',render:packet=>lens.render(compact(packet))};
  if(!movie)return lens;
  const cache=new WeakMap();
  function remap(frame,prior){
    assert(prior);
    if(!cache.has(prior))cache.set(prior,decant(scan(prior.frame),prior.availableActionIds,true));
    const g=cache.get(prior);
    if(!g)return frame;
    return lens.pixels(frame,g);
  }
  return {...lens,movie:remap};
}
function inspectRun(t,definition){
  const {movie,key,links,policy}=definition;
  const base=summary(t,definition.joined?'relabeled-words':'separate-labels'),r=t.packet.receipt;
  assert.equal(policy,base.policy);
  assert.equal(base.view,'native');
  assert.equal(t.start,0);
  assert.equal(t.record.length,r.steps.length+1);
  const tests=[],antecedents=[];
  for(const [i,d]of r.unified.decisions.entries()){
    const q=d.modeling?.question?.inference;
    const result=d.modelReceipt?.inference?.binding;
    if(q?.correspondence?.options){
      const {options}=q.correspondence;
      assert(links);
      antecedents.push({at:i+1,count:options.scenarios.length,different:options.outcomes,
        common:options.common.map(({i,form,kept,effect})=>({i,form,kept,effect})),
        checked:result?.checked});
    }
    if(result){
      const learned=result.links;
      assert(links);
      const m=new Map(learned);
      const valid=learned&&key.labels.every((k,j)=>m.get(k)===key.actual[j]);
      if(learned)assert(valid);
      tests.push({at:i+1,before:result.before,after:result.after,valid,learned});
    }
  }
  const frames=t.record.flatMap(t=>t.movie??[]);
  const measured=frames.filter(t=>t.raw!==t.seen).length;
  if(!movie)assert.equal(frames.length,0);
  else assert.equal(frames.length,sum(r.steps,t=>t.images??0));
  if(!definition.joined&&key.kind==='ordinary')assert.equal(base.changed+measured,0);
  else if(r.steps.length)assert(base.changed>0);
  return {...base,key,movie,links,units:definition.units,tests,antecedents,actions:r.steps.map(s=>s.action),
    images:frames.length,mapped:measured,wrong:t.proof.forecasts.filter(t=>t.matches===false).length};
}
export function interaction(rows,complete){
  const byKey=Object.groupBy(rows,t=>t.key.kind+'-'+t.key.index);
  const perKey=Object.values(byKey).map(list=>{
    const order=[[false,false],[true,false],[false,true],[true,true]];
    const arms=order.map(([units,links])=>list.find(t=>t.units===units&&t.links===links));
    assert.equal(list.length,4);
    assert(arms.every(Boolean));
    const levels=arms.map(t=>t.levels),finished=levels.map(n=>Number(n===complete));
    const cross=([c,a,b,both])=>both-a-b+c;
    return {palette:arms[0].key,levels,steps:arms.map(t=>t.steps),forecasts:arms.map(t=>t.forecasts),
      correct:arms.map(t=>t.correct),errors:arms.map(t=>t.wrong),
      interaction:{levels:cross(levels),finished:cross(finished)},
      necessary:!!(finished[3]&&!finished[0]&&!finished[1]&&!finished[2])};
  });
  const totals=Object.fromEntries(['levels','steps','forecasts','correct','errors'].map(k=>
    [k,[0,1,2,3].map(i=>sum(perKey,t=>t[k][i]))]));
  return {perKey,totals,interaction:{levels:sum(perKey,t=>t.interaction.levels),
    finished:sum(perKey,t=>t.interaction.finished)},necessary:perKey.filter(t=>t.necessary).length};
}
export function bench(){
  const a=archive(),plans=treatments(true);
  const rows=plans.map(t=>{
    const lens=display(t);
    const result=assay(a,t.key,{stableOnly:true,grammar:t.units,unitCue:t.units},116,
      t.links?o=>new LinkedReserves(o):undefined,lens);
    return {...result,...t};
  });
  return {source:digest(a.rows),rows,summary:interaction(rows,a.levels)};
}

export function assess(arms,joined=false){
  const design=treatments(joined);
  assert.equal(arms.length,design.length);
  const {source,node,fingerprint,code,memoryDigest}=arms[0].packet.receipt;
  const rows=arms.map((t,i)=>{
    for(const [k,v]of Object.entries({source,node,fingerprint,code,memoryDigest}))assert.equal(t.packet.receipt[k],v);
    return inspectRun(t,design[i]);
  });
  const pairs=[];
  for(let i=0;i<rows.length;i+=2){
    const [post,pre]=rows.slice(i,i+2);
    assert.equal(arms[i].record[0].seen,arms[i+1].record[0].seen);
    const horizon=Math.min(post.steps,pre.steps);
    let prefix=0;
    while(prefix<horizon&&post.actions[prefix]===pre.actions[prefix])prefix++;
    assert.deepEqual(arms[i].record.slice(0,prefix+1),arms[i+1].record.slice(0,prefix+1));
    pairs.push({pair:i/2,prefix,levels:post.levels-pre.levels,steps:post.steps-pre.steps,
      forecasts:post.correct-pre.correct,errors:post.wrong-pre.wrong});
  }
  const groups=[true,false].flatMap(factor=>[false,true].map(links=>{
    const batch=rows.filter(t=>t.links===links&&(joined?t.units:t.movie)===factor);
    const [first]=batch;
    const {movie,units}=first;
    const complete=arms[0].packet.receipt.levels;
    const fields=['levels','steps','forecasts','correct','wrong','images','mapped','cpuUs'];
    const check=batch.flatMap(t=>t.antecedents.flatMap(q=>q.checked?.common??[]));
    return {movie,units,links,n:batch.length,finished:batch.filter(t=>t.levels===complete).length,
      ...Object.fromEntries(fields.map(k=>[k,sum(batch,t=>t[k])])),
      identified:batch.filter(t=>t.tests.some(q=>q.valid)).length,
      both:check.filter(t=>t.effect&&t.retained).length};
  }));
  if(joined)for(let i=0;i<arms.length/2;i++)
    assert.equal(arms[i].record[0].seen,arms[i+arms.length/2].record[0].seen);
  return {source,node,fingerprint,code,memoryDigest,digest:digest(arms),rows,pairs,groups,
    ...joined&&{coupling:interaction(rows,arms[0].packet.receipt.levels)}};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode,dir,code,from='0',stride='1',limit='999']=process.argv.slice(2).filter(t=>t!=='--joined');
  const joined=process.argv.includes('--joined');
  assert(['--run','--pack','--check','--replay','--bench','--verify'].includes(mode));
  const tag=joined?'U191c':'U191b';
  const file=evidence+tag+'-trials.json.gz',out=evidence+tag+'-observations.json.gz';
  const path=i=>join(dir,'run-'+i+'.json.gz');
  const design=treatments(joined);
  if(mode==='--bench'||mode==='--verify'){
    const target=evidence+'U191c-coupling.json.gz',value=bench();
    if(mode==='--bench')save(target,value);
    else assert.equal(digest(read(target)),digest(value));
    const {totals,interaction,necessary}=value.summary;
    console.log(totals,interaction,necessary);
  }else if(mode==='--run'){
    assert(Number.isSafeInteger(+from)&&+from>=0&&Number.isSafeInteger(+stride)&&+stride>0);
    for(let i=+from;i<Math.min(+limit,design.length);i+=+stride){
      const def=design[i],lens=display(def);
      const result=await trial(code,def.policy,0,'native',lens);
      const r=inspectRun(result,def);
      save(path(i),result);
      console.log(i,r.key.kind,r.key.index,r.movie,r.links,r.levels,r.steps,r.forecasts,r.correct,
        r.wrong,r.tests.find(t=>t.valid)?.at,r.images,r.mapped);
    }
  }else{
    const arms=mode==='--pack'?design.map((_,i)=>read(path(i))):read(file);
    const report=assess(arms,joined);
    if(mode==='--pack'){save(file,arms);save(out,report)}
    else{
      assert.equal(digest(report),digest(read(out)));
      if(mode==='--replay')for(const [i,t]of arms.entries()){
        const {record,start,proof,packet}=t;
        assert.deepEqual(await physical(inspect(packet),record,start,packet.receipt.unified.decisions,display(design[i])),proof);
      }
    }
    for(const g of report.groups)console.log(JSON.stringify(g));
    if(joined)console.log(report.coupling.interaction,report.coupling.necessary);
  }
}
