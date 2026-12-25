// Offline only. Read the same observations as the demonstration and
// evaluate other real commands from the same precondition. The displayed
// labels, positions and relations are never exported as a decision policy.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {mentors} from './distill-records.mjs';
import {readProbes,candidate} from './precedence-probes.mjs';
import {present} from './teach-permission.mjs';
import {read,save,evidence,digest,sum} from './harness.mjs';
import {apply} from '../../src/gsa/factors/cases.mjs';
import {suggest} from '../../src/gsa/factors/examples.mjs';
import {offer,remaining,restrictions,fits} from '../../src/gsa/factors/insets.mjs';
import {different} from '../../src/gsa/factors/interventions.mjs';
import {contains} from '../../src/gsa/factors/scene.mjs';
import {opKey} from '../../src/gsa/factors/effects.mjs';

const file=evidence+'U100-interpretations.json.gz';
const exact=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const plain=x=>JSON.parse(JSON.stringify(x));
export function verifyLabel(t){
  const {claim,examples,query,identifier}=t;
  assert.equal(apply(claim.program,query.fields),identifier);
  assert.equal(claim.dissent,0);
  assert.equal(claim.examples,examples.length);
  for(const a of examples)assert.equal(apply(claim.program,a.fields),a.label);
}
export function verifyProjection(t,previous){
  const {model,predicted,rows,goals,sites,allowed,values,masks,path,index,scope}=t;
  assert.deepEqual(rows.map(r=>apply(model.program,r.fields)),predicted);
  assert.deepEqual(restrictions(rows,predicted),goals);
  if(t.transferred)assert.deepEqual(model,previous);
  else{
    assert.deepEqual(rows.flatMap((r,i)=>r.label!==predicted[i]?[i]:[]),model.errors);
    const training=rows.filter(r=>r.reference.join()!==model.omit);
    assert.equal(training.length,model.training);
    for(const label of [true,false]){
      const matches=training.filter(r=>r.label===label);
      assert(new Set(matches.map(r=>r.reference.join())).size>=2);
    }
    assert(training.every(r=>apply(model.program,r.fields)===r.label));
  }
  assert(rows.every(r=>model.domain.includes(r.source)));
  assert.equal(allowed.length,sites.length);
  for(const [i,site]of sites.entries()){
    const goal=goals.find(r=>exact(r.bbox,site));
    assert.deepEqual(allowed[i],goal?t.domain.colors.filter(x=>fits(goal,x)):null);
  }
  assert.deepEqual(allowed.flatMap((v,i)=>v&&!v.includes(values[i])?[i]:[]),t.wrong);
  assert.equal(index,path[0]);
  assert.deepEqual(scope,masks[index]);
  if(!t.basis)return;
  assert.equal(new Set(path).size,path.length);
  // Simulate the whole proposal in a different way from the solver.
  const output=values.slice();
  assert.equal(t.domain.colors.length,2);
  for(const i of path)for(const j of masks[i]){
    assert(t.domain.colors.includes(output[j]));
    output[j]=t.domain.colors.find(x=>x!==output[j]);
  }
  assert(allowed.every((list,i)=>!list||list.includes(output[i])));
}
export function certified(t,before,after){
  const {program,direction,domain,included}=t.model;
  return {program,direction,domain,included,source:t.model.source??before,confirmed:after};
}
const counts=()=>({available:0,targets:0,labels:0,classified:0,maps:0,inherited:0,eligible:0,
  chosen:0,effect:0,verified:0,same:0,other:0,contrast:0,direct:0,multi:0,alternativeMulti:0});
export function statistics(record){
  const out=counts();
  out.available=record.count;
  for(const row of record.rows){
    const {projection:t,classification:w,results}=row;
    out.targets++;
    if(w){
      out.labels++;
      if(results[0].inside)out.classified++;
    }
    if(t){
      out.maps++;
      out.inherited+=+t.transferred;
      out.eligible+=+results[0].relevant;
      out.chosen+=+results[0].inside;
      for(const [i,r]of results.entries()){
        if(r.index<0||!r.observed)continue;
        const perfect=exact(t.masks[r.index],r.observed);
        const self=exact([r.index],r.observed),multi=r.observed.length>1;
        if(i===0){
          out.effect++;
          out.verified+=+perfect;
          out.same+=+self;
          out.multi+=+multi;
        }else{
          out.other++;
          out.contrast+=+perfect;
          out.direct+=+self;
          out.alternativeMulti+=+multi;
        }
      }
    }
  }
  return out;
}
export function collect(dir,m,scale=0){
  const sources=['precedence','repeat'].map(mode=>readProbes(dir,m,mode));
  const {events}=sources[0].source;
  const controls=sources.map(r=>new Map(r.rows.map(t=>[t.index,t])));
  const view=present(scale);
  let count=0;
  const rows=[],options={interpret:true},state={tried:new Map(),transmitted:{}};
  for(const [i,x]of events.entries()){
    if(!x.menu.includes(6))continue;
    count++;
    const s=view.parse(x.frame,x.w);
    state.origins??=new Map([...s.kinds].map(([k,g])=>[k,g.map(t=>t.p)]));
    const args=[s,x.menu,options,state,[]];
    suggest(...args);offer(...args);
    const programs=args.at(-1).sort((a,b)=>b.utility-a.utility);
    if(programs.length){
      const {classification,command,reconcile}=programs[0],t=reconcile?.proof;
      const seen=new Set(),results=[];
      const score=(j,credit,frame)=>{
        const c=view.control(events[j]),id=opKey(c);
        if(seen.has(id))return;
        seen.add(id);
        const index=t&&c.p?t.sites.findIndex(b=>contains(b,c.p)):-1;
        const inside=classification?!!c.p&&contains(classification.choice,c.p):index===t.index;
        const result={j,inside,credit,index};
        if(t){
          result.relevant=(t.basis?t.path:t.wrong).includes(index);
          if(!credit&&index>=0){
            const after=remaining(view.parse(frame,x.w),t.sites);
            if(after.every(a=>a!=null))result.observed=different(t.values,after);
          }
        }
        results.push(result);
      };
      score(i,x.credit,events[i+1]?.frame);
      for(const [k,control]of controls.entries()){
        const test=control.get(i);
        if(test)score(candidate(events,i,k?'repeat':'precedence'),test.credit,test.frame);
      }
      const previous=state.transmitted.association;
      rows.push(plain({i,command,classification,projection:t,results}));
      if(t){
        verifyProjection(t,previous);
        if(x.credit&&results[0].relevant)state.transmitted.association=certified(t,i,i+1);
      }
    }
    if(x.credit)state.origins=undefined;
  }
  return {count,rows,hash:m.hash,controls:sources.map(t=>t.proof),proof:digest(rows)};
}
function inspect(record,m){
  assert.equal(m.hash,record.hash);
  assert.equal(digest(record.rows),record.proof);
  let previous;
  for(const row of record.rows){
    const {classification:w,projection:t,i,results}=row;
    assert.equal(results[0].j,i);
    assert.notEqual(!!w,!!t);
    if(w)verifyLabel(w);
    if(t){
      verifyProjection(t,previous);
      if(results[0].credit&&results[0].relevant)previous=certified(t,i,i+1);
    }
  }
  return statistics(record);
}
export function aggregate(records){
  const by=mentors.map(m=>[m.code,inspect(records[m.code],m)]);
  return {total:Object.fromEntries(Object.keys(counts()).map(k=>[k,sum(by,([,v])=>v[k])])),
    cases:Object.fromEntries(by.filter(([,v])=>v.targets))};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,out=file]=process.argv.slice(2),show=dir==='--show';
  const views=show?read(out):[0,1,2].map(scale=>{
    const records=Object.fromEntries(mentors.map(m=>[m.code,collect(dir,m,scale)]));
    return {scale,records,summary:aggregate(records)};
  });
  assert.deepEqual(views.map(t=>t.scale),[0,1,2]);
  for(const t of views){
    assert.deepEqual(aggregate(t.records),t.summary);
    console.log(t.scale,Object.keys(t.summary.cases),t.summary.total);
  }
  if(!show)save(out,views);
}
