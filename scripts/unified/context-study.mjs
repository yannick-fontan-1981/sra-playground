// A single online prefix, two probes. The alternate action never goes
// into the learner's history. No field is selected by its future.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {digest,evidence,read,save} from './harness.mjs';
import {mentors,recordAt,decode} from './distill-records.mjs';
import {independent} from './independent-probes.mjs';
import {verify} from './teach-transport.mjs';
import {opKey} from '../../src/gsa/factors/effects.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {Alternatives} from '../../src/gsa/factors/contexts.mjs';
import {geometry,cells,readSites,study,same,preferred,displace} from '../../src/gsa/factors/permutation.mjs';

export const methods=['fixed','tracked','periodic','combined','separate'];
const treatments=[{noContexts:true},{noTracking:true},{},{noAliases:true}];
export function experiment(s,prior){
  const fields=cells(s).map(g=>({g,geo:geometry(g.points),table:new Map(),
    histories:treatments.map(opts=>new Alternatives(opts))}));
  const count=fields.length;
  function ask(scene,c){
    const name=opKey(c),queries=[];
    for(const [id,{g,geo,histories,table}]of fields.entries()){
      const before=readSites(g,scene);
      if(!before)continue;
      const old=preferred(table.get(name)?.models??[],prior);
      // As in the pilot, decline a tie between different images.
      const image=old.length?displace(before,old[0].p):undefined;
      const fixed=old.every(t=>same(image,displace(before,t.p)))?image:undefined;
      const choices=histories.map(h=>h.transform(geo,name,before,prior));
      const answers=[fixed,...choices.map(t=>t?displace(before,t.result.p):fixed)];
      if(!answers.some(Boolean))continue;
      const methods=choices.map(t=>t?.period??t?.result.because[0]??null);
      queries.push({id,name,before,answers,methods});
    }
    return queries;
  }
  function reveal(queries,next){
    return queries.map(({id,...q})=>{
      const after=next&&readSites(fields[id].g,next);
      const status=!next?'terminal':!after?'lost':same(q.before,after)?'still':'moved';
      return {id,...q,status,after};
    });
  }
  function observe(s,c,next){
    const name=opKey(c);
    for(const {g,geo,table,histories} of fields){
      const before=readSites(g,s),after=readSites(g,next);
      if(before&&after)study(table,name,geo,before,after);
      for(const a of histories)a.tick(name,before,after);
    }
  }
  function restore(kind){
    for(const {histories} of fields)for(const a of histories)a.restore(kind);
  }
  return {count,ask,reveal,observe,restore};
}
const frame=x=>scan(decode(x.frame,x.w));
function record(folder,m,fold,proof){
  const {events,proof:hash}=recordAt(folder,m),v=independent(folder,m);
  assert.deepEqual([v.proof],proof.controls);
  assert(!fold.donors.includes(m.code));
  const alt=new Map(v.rows.map(x=>[x.index,x]));
  const rows=[];
  let count=0,stages=0,task,s;
  for(const [i,x]of events.entries()){
    if(!task){
      s=frame(x);
      task=experiment(s,fold.models.transport);
      count+=task.count;stages++;
    }
    const other=alt.get(i),dir=other?.ticket.action;
    const action=typeof x.d==='number'?{d:x.d,p:x.xy}:undefined;
    const cmd=dir&&{d:dir.action,p:dir.point&&[dir.point.x,dir.point.y]};
    if(cmd&&action)assert.notEqual(opKey(cmd),opKey(action));
    const primary=action?task.ask(s,action):[];
    const secondary=cmd?task.ask(s,cmd):[];
    const next=x.credit?undefined:frame(events[i+1]);
    const append=(branch,queries,n)=>{
      for(const r of task.reveal(queries,n))rows.push({i,branch,...r});
    };
    append('actual',primary,next);
    if(secondary.length)append('alternate',secondary,other.frame&&frame({...other,w:x.w}));
    if(!next){task=undefined;continue}
    if(action)task.observe(s,action,next);
    else task.restore(x.d);
    s=next;
  }
  assert.equal(stages,m.levels);
  return {code:m.code,hash,alternate:v.proof,learner:fold.hash,count,stages,trials:v.rows.length,rows};
}
export function compare(rows){
  const linked=rows.filter(t=>t.status!=='terminal');
  const outcome=(x,i)=>!x.answers[i]?null:!!x.after&&same(x.answers[i],x.after);
  const by=methods.map((method,i)=>{
    const seen=linked.map(t=>({a:outcome(t,0),b:outcome(t,i)}));
    const paired=seen.filter(t=>t.a!=null&&t.b!=null);
    return {method,issued:seen.filter(t=>t.b!=null).length,correct:seen.filter(t=>t.b).length,
      paired:paired.length,gains:paired.filter(t=>!t.a&&t.b).length,losses:paired.filter(t=>t.a&&!t.b).length};
  });
  return {issued:rows.length,terminal:rows.length-linked.length,lost:linked.filter(t=>!t.after).length,by};
}
export function summary(data){
  const out={};
  for(const k of ['actual','alternate']){
    const items=data.flatMap(r=>r.rows).filter(r=>r.branch===k);
    out[k]={all:compare(items),still:compare(items.filter(t=>t.status==='still')),
      moved:compare(items.filter(t=>t.status==='moved')),
      each:Object.fromEntries(data.flatMap(r=>{
        const a=r.rows.filter(t=>t.branch===k);
        return a.length?[[r.code,compare(a)]]:[];
      }))};
  }
  return out;
}
export function survey(folder){
  const folds=read(evidence+'U109-selection.json.gz').folds;
  const training=read(evidence+'U109-estimates.json.gz');
  verify(training);
  assert.deepEqual(folds,training.folds);
  const controls=read(evidence+'U104-independent.json.gz').records;
  const records=mentors.map(m=>{
    const group=folds.filter(f=>f.test.includes(m.code));
    assert.equal(group.length,1);
    return record(folder,m,group[0],controls[m.code]);
  });
  return {methods,records,hash:digest(records),summary:summary(records)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [folder,path]=process.argv.slice(2);
  const report=folder==='--show'?read(path):survey(folder);
  assert.equal(report.hash,digest(report.records));
  assert.deepEqual(report.summary,summary(report.records));
  const total=k=>report.records.reduce((n,t)=>n+t[k],0);
  console.log(report.hash,total('count'),total('stages'),total('trials'));
  for(const [k,v]of Object.entries(report.summary))console.log(k,v.all);
  if(folder!=='--show')save(path,report);
}
