import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,evidence,digest,sum} from './harness.mjs';
import {mentors,decode} from './distill-records.mjs';
import {readProbes,candidate} from './precedence-probes.mjs';
import {command} from './restoration-probes.mjs';
import {episode,assimilate} from '../../src/gsa/factors/effects.mjs';
import {move,scan,key,displacements} from '../../src/gsa/factors/scene.mjs';
import {readings,predict,induce,checkTree} from '../../src/gsa/factors/induction.mjs';
import {ground} from '../../src/gsa/factors/relations.mjs';
import {field} from '../../src/gsa/factors/supports.mjs';
import {transition} from '../../src/gsa/factors/changes.mjs';
import {permission,conditions,proposed,truth,positionResponse,PassageEvidence,expected} from '../../src/gsa/factors/permission.mjs';

// A turned and recoloured copy uses the same public commands and
// outcomes. Its segmentation, matching and questions are recomputed.
export function present(scale=0){
  const d=x=>scale&&move(x)?[0,4,3,1,2][x]:x;
  const paint=c=>15-c;
  const rows=image=>{
    if(!scale)return image;
    return Array.from({length:image[0].length*scale},(_,v)=>
      Array.from({length:image.length*scale},(_,u)=>paint(
        image[image.length-1-Math.floor(u/scale)][Math.floor(v/scale)])));
  };
  const control=x=>scale?{d:d(x.d),...x.xy&&{p:[(x.h-1-x.xy[1])*scale,x.xy[0]*scale]}}:command(x);
  const parse=(frame,w)=>readings(scan(rows(decode(frame,w))),{});
  // For pairing offline only. Never used as a predictor or a lesson.
  const witness=(s,t)=>{
    const cells=new Set();
    for(const [u,v] of t.mask){
      const x=t.x+u,y=t.y+v;
      const p=scale?[Math.floor(y/scale),Math.floor((s.w-1-x)/scale)]:[x,y];
      cells.add(key(p));
    }
    return digest([...cells].sort());
  };
  return {d,control,parse,witness};
}
export function queries(s,world,options,view=present()){
  const {bodies}=ground(world,s);
  if(!bodies.length)return [];
  const support=field(s,bodies,{});
  const rows=[];
  for(const [i,r] of bodies.entries()){
    const p=r.t.p,actions=[];
    for(const {from,d,observed} of options){
      if(!move(d)||!observed)continue;
      const direction=view.d(d);
      const q=proposed(r,p,direction);
      const {pattern,permit}=permission(world,s,bodies,i,p,direction,q,support(i,q));
      const outcome=positionResponse(r.t,displacements(s,observed),q);
      actions.push({from,d,pattern,permit,outcome});
    }
    if(actions.length)rows.push({i,role:view.witness(s,r.t),actions});
  }
  return rows;
}
export function prepare(dir,m,scale=0){
  const view=present(scale),{parse}=view;
  const alternate=readProbes(dir,m),repeat=readProbes(dir,m,'repeat');
  const {events}=alternate.source;
  const controls=[alternate,repeat].map(t=>new Map(t.rows.map(r=>[r.index,r])));
  const records=[],counts={public:0,turns:0,contrasts:0};
  let world=episode(),current;
  for(const [i,x] of events.entries()){
    if(x.credit||!Number.isInteger(x.d)){world=episode();current=undefined;continue}
    const z=events[i+1];
    counts.public++;
    const choices=new Map();
    const s=current??parse(x.frame,x.w),n=parse(z.frame,z.w);
    choices.set(x.d,{from:'teacher',d:x.d,observed:n});
    for(const [idx,map] of controls.entries()){
      const r=map.get(i);
      if(!r||r.credit)continue;
      const mode=idx?'repeat':'precedence';
      const d=events[candidate(events,i,mode)].d;
      if(!move(d)||choices.has(d))continue;
      choices.set(d,{from:mode,d,observed:parse(r.frame,x.w)});
    }
    if([...choices.keys()].some(move)){
      counts.turns++;
      const predictions=queries(s,world,[...choices.values()],view);
      if(predictions.length){
        if(predictions.some(t=>t.actions.length>1))counts.contrasts++;
        records.push({i,episode:m.steps[i].level,predictions});
      }
    }
    // Only the demonstrated result is part of the public history.
    const c=view.control(x);
    assimilate(world,s,c,n,i,transition(s,c,n,i));
    current=n;
  }
  return {hash:m.hash,controls:[alternate.proof,repeat.proof],records,counts};
}
const decisive=x=>['stay','projected'].includes(x.outcome);
const filters={
  all:()=>true,
  teacher:x=>x.from==='teacher',
  alternative:x=>x.from!=='teacher'
};
const rank=b=>b===0?.5:Number(b>0);
function examples(record,take){
  const slots=new Map();
  let n=0;
  for(const r of record.records)for(const t of r.predictions)for(const x of t.actions){
    if(!decisive(x)||!take(x))continue;
    const v=slots.get(x.pattern)??{mask:x.pattern,pos:0,neg:0};
    v[x.outcome==='projected'?'pos':'neg']++;
    n++;
    slots.set(x.pattern,v);
  }
  // Equal total weight for each observed universe.
  return [...slots.values()].map(({mask,pos,neg})=>({mask,pos:2*pos/n,neg:2*neg/n})).sort((a,b)=>a.mask-b.mask);
}
export function assess(record,models){
  const results={};
  for(const [sample,take] of Object.entries(filters)){
    const studies=results[sample]={};
    for(const [name,model]of Object.entries(models)){
      const r=studies[name]={seen:0,untracked:0,other:0,stayed:0,moved:0,errors:0,original:0,
         repaired:0,broken:0,opened:0,closed:0,loss:0,comparisons:0,ranking:0,control:0};
      for(const d of record.records)for(const t of d.predictions){
        const offers=[];
        for(const x of t.actions.filter(take)){
          if(!decisive(x)){r[x.outcome]++;continue}
          const active=x.outcome==='projected';
          r[active?'moved':'stayed']++;
          r.seen++;
          const p=predict(model,x.pattern,undefined,conditions);
          const yes=p===.5?x.permit:p>.5;
          if(yes!==active)r.errors++;
          if(x.permit!==active)r.original++;
          if(x.permit!==yes){
            r[yes?'opened':'closed']++;
            r[active===yes?'repaired':'broken']++;
          }
          r.loss+=(p-Number(active))**2;
          offers.push({active,p,permitted:+x.permit});
        }
        for(const a of offers.filter(t=>t.active))for(const b of offers.filter(t=>!t.active)){
          r.comparisons++;
          r.ranking+=rank(a.p-b.p);
          r.control+=rank(a.permitted-b.permitted);
        }
      }
    }
  }
  return results;
}
export function fit(records,partition){
  const fitted={};
  for(const [code,r] of Object.entries(records)){
    fitted[code]=Object.fromEntries(Object.entries(filters).map(([k,take])=>[k,examples(r,take)]));
  }
  return partition.map(({test,donors})=>{
    assert(donors.every(c=>!test.includes(c)));
    const models={},scores={};
    for(const k of Object.keys(filters)){
      const votes=donors.map(c=>fitted[c][k]).filter(t=>t.length);
      models[k]=checkTree(induce(votes,{vocabulary:conditions}),conditions);
    }
    for(const c of test)if(records[c])scores[c]=assess(records[c],models);
    return {test,donors,models,scores,hash:digest(models)};
  });
}
export function summary(result){
  const games=result.folds.flatMap(t=>Object.values(t.scores));
  const totals={};
  for(const sample of Object.keys(filters)){
    const group=games.map(v=>v[sample]).filter(t=>t.all.seen);
    const count=group.reduce((v,t)=>v+t.all.seen,0);
    const pairs=sum(group,t=>t.all.comparisons);
    const report=totals[sample]={groups:group.length,count,other:sum(group,t=>t.all.other),
      unknown:sum(group,t=>t.all.untracked),pairs,errors:sum(group,t=>t.all.original),
      ordered:sum(group,t=>t.all.control)};
    for(const name of Object.keys(filters)){
      const rows=group.map(t=>t[name]);
      report[name]={errors:sum(rows,r=>r.errors),fixed:sum(rows,r=>r.repaired),broken:sum(rows,r=>r.broken),
        better:rows.filter(r=>r.errors<r.original).length,worse:rows.filter(r=>r.errors>r.original).length,
        ordered:sum(rows,r=>r.ranking),delta:sum(rows,r=>(r.original-r.errors)/r.seen)/group.length};
    }
  }
  return totals;
}
// At time i, read all predictions before incorporating any response.
// The chosen teacher command supplies local evidence. Its counterfactuals
// are evaluation targets only and never advance the learned history.
export function observe(record,models){
  const arms={model:new PassageEvidence(models.all),teacher:new PassageEvidence(models.teacher),
    alternative:new PassageEvidence(models.alternative),physical:new PassageEvidence(),
    complete:new PassageEvidence(models.all,{exactSupport:true})};
  const protocols={};
  for(const k of Object.keys(arms))protocols[k]={};
  let previous;
  for(const {episode,i,predictions} of record.records){
    if(episode!==previous){
      for(const m of Object.values(arms))m.counts.clear();
      previous=episode;
    }
    for(const [variant,memory]of Object.entries(arms)){
      const outputs=protocols[variant],pending=[];
      for(const t of predictions)for(const x of t.actions){
        const v=truth(x.outcome),f=memory.forecast(x);
        const id=i+'/'+t.role+'/'+x.d;
        assert(!outputs[id]);
        outputs[id]={...x,v,local:f.value,prior:f.prior,seen:f.yes+f.no,revised:expected(f,x.permit)};
        if(x.from==='teacher')pending.push({forecast:f,truth:v});
      }
      memory.resolveTogether(pending,i);
    }
  }
  return protocols;
}
function individual(all,view=filters.all){
  const items=Object.values(all).filter(x=>view(x)&&x.v!=null);
  const eligible=items.filter(x=>x.seen>0);
  const raw=x=>x.prior===.5?x.permit:x.prior>.5;
  return {n:items.length,revisited:eligible.length,original:items.filter(t=>t.permit!==t.v).length,
    prior:items.filter(t=>raw(t)!==t.v).length,local:items.filter(t=>t.revised!==t.v).length,
    supported:items.filter(t=>t.permit!==t.v&&t.revised===t.v).length,
    impaired:items.filter(t=>t.permit===t.v&&t.revised!==t.v).length,
    priorLoss:sum(items,t=>(t.prior-Number(t.v))**2),loss:sum(items,t=>(t.local-Number(t.v))**2)};
}
function compare(a,b){
  const common=Object.keys(a).filter(k=>b[k]);
  const invariant=t=>common.filter(k=>t(a[k],b[k])).length;
  const decidable=common.filter(k=>a[k].v!=null&&a[k].v===b[k].v);
  return {opening:Object.keys(a).length,variation:Object.keys(b).length,
    paired:common.length,stable:invariant((x,y)=>x.pattern===y.pattern),sameLabel:invariant((x,y)=>x.outcome===y.outcome),
    decisive:decidable.length,agree:decidable.filter(k=>a[k].revised===b[k].revised).length,
    original:decidable.filter(k=>a[k].revised!==a[k].v).length,changed:decidable.filter(k=>b[k].revised!==b[k].v).length};
}
export function measure(records,folds){
  const reports={};
  for(const f of folds)for(const code of f.test)if(records[0][code]){
    const [native,...variants]=records.map(r=>observe(r[code],f.models));
    const arms={};
    for(const [k,p] of Object.entries(native)){
      arms[k]=Object.fromEntries(Object.entries(filters).map(([name,take])=>[name,individual(p,take)]));
    }
    const paired=variants.map(v=>compare(native.model,v.model));
    reports[code]={arms,paired,proof:digest(native.model)};
  }
  return reports;
}
function collect(table){
  return Object.fromEntries(Object.keys(table[0]).map(k=>[k,sum(table,t=>t[k])]));
}
export function table(reports){
  const rows=Object.values(reports);
  const groups=rows.filter(t=>t.arms.model.all.n>0);
  const arms={};
  for(const name of ['model','teacher','alternative','physical','complete']){
    const data=groups.map(t=>t.arms[name]);
    const cases=data.map(t=>t.all);
    const r=collect(cases);
    assert.equal(r.original-r.local,r.supported-r.impaired);
    const gain=cases.filter(t=>t.original>t.local).length,loss=cases.filter(t=>t.original<t.local).length;
    const average=sum(cases,t=>(t.original-t.local)/t.n)/cases.length;
    const held=collect(data.map(t=>t.alternative));
    arms[name]={...r,gain,losses:loss,average,alternative:[held.n,held.original,held.prior,held.local]};
  }
  return {games:rows.length,applicable:groups.length,arms,
    paired:rows[0].paired.map((_,i)=>collect(rows.map(t=>t.paired[i])))};
}
const source=evidence+'U89-passages.json.gz';
const parent=()=>read(evidence+'U83-analogy.json.gz');
let archive;
export function mobilityFor(code,sourceName='all'){
  archive??=read(source);
  const choices=archive.folds.filter(t=>t.test.includes(code));
  assert.equal(choices.length,1);
  const [f]=choices;
  assert.equal(f.hash,digest(f.models));
  assert(!f.donors.includes(code));
  return checkTree(f.models[sourceName],conditions);
}
export function compile(images){
  const split=parent();
  const folds=fit(images[0],split.folds),reports=measure(images,folds);
  return {images,parent:digest(split),folds,reports,
    summary:table(reports),fixed:summary({folds})};
}
export function verify(results){
  assert.equal(results.images.length,3);
  for(const frames of results.images){
    assert.equal(Object.keys(frames).length,mentors.length);
    for(const m of mentors){
      const r=frames[m.code];
      assert.equal(m.hash,r.hash);
      assert.deepEqual(r.controls,results.images[0][m.code].controls);
      let last=-1;
      for(const {i,episode,predictions} of r.records){
        assert(i>last&&m.steps[i].level===episode);
        last=i;
        for(const {actions} of predictions){
          assert.equal(new Set(actions.map(t=>t.d)).size,actions.length);
          for(const x of actions){
            assert(move(x.d));
            assert(Number.isInteger(x.pattern)&&x.pattern>=0&&x.pattern<2**conditions.length);
            const delta={teacher:0,precedence:1,repeat:-1}[x.from];
            assert.equal(x.d,m.steps[i+delta].action);
            assert.equal(episode,m.steps[i+delta].level);
          }
        }
      }
    }
  }
  const {images,...again}=compile(results.images);
  for(const [key,value] of Object.entries(again))assert.deepEqual(value,results[key]);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,arg]=process.argv.slice(2);
  const show=dir==='--show';
  let result;
  if(show)result=read(arg??source);
  else{
    const views=[0,1,2].map(scale=>dir==='--assemble'?read(arg+scale+'.json.gz'):
      Object.fromEntries(mentors.map(m=>[m.code,prepare(dir,m,scale)])));
    result=compile(views);
  }
  verify(result);
  if(!show)save(source,result);
  console.dir(result.summary,{depth:6});
}
