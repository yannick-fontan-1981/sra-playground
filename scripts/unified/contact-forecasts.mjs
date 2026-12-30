// Examine only the fixed, successful public stream. No next image
// enters the contact description or the selection of prior records.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from './harness.mjs';
import {subset} from './condition-admissions.mjs';
import {readSample,separate} from './role-availability.mjs';
import {bodyStream} from './bearer-comparison.mjs';
import {ContactHistory,consequenceNames,inferSideEffect} from '../../src/gsa/factors/contact-history.mjs';

export function observe(ex){
  const actions=[];
  let memory,prior;
  bodyStream(ex,({m,marks,d,i,serial})=>{
    if(prior?.serial!==serial)memory=new ContactHistory();
    if(prior?.at!==i)memory.interrupt();
    const plan=memory.question(m,marks,d);
    const request={serial,at:i+1,...plan&&{view:plan.view}};
    prior=request;
    return q=>{
      const r=memory.receive(q);
      if(r){
        assert.equal(r.view,request.view);
        request.facts=r.facts;
      }
      actions.push(request);
    };
  });
  return actions;
}
export function collect(folder){
  const pre=read('docs/unified/evidence/U615c-bearer.json.gz');
  const rows=[];
  for(const code of subset('development')){
    const sample=readSample(folder,code);
    const track=pre.rows.find(r=>r.code===code);
    assert.equal(sample.digest,track.source);
    const episodes=separate(sample.examples).map(observe);
    for(const [i,a]of episodes.entries()){
      const b=track.records[i];
      assert.equal(a.length,b.length);
      for(const [j,q]of a.entries()){
        assert.equal(b[j].at,q.at);assert.equal(!!b[j].entries[4],!!q.view);
      }
    }
    rows.push({code,source:sample.digest,episodes});
  }
  return {scope:'Development. Local descriptions before public commands. No role for the environment in fitting.',
    rows,hash:digest(JSON.parse(JSON.stringify(rows)))};
}
const choices={
  recent:[['time']],destination:[['local']],spatial:[['local','context']],
  single:[['local','context','time'],1],mixed:[['local','context','time']]
};
const init=()=>({events:0,positive:0,sparse:0,uniform:0,unexplained:0,limited:0,fit:0,read:0,
  hits:0,yes:0,trueYes:0,corrected:0,damaged:0,last:0,majority:0,composed:0,composedHits:0,work:0,worst:0});
export function grade(rows,options=choices){
  const data={};
  for(const name of consequenceNames){
    const totals=data[name]={};
    for(const [key,[fields,width]]of Object.entries(options)){
      const t=totals[key]=init();
      for(const {episodes}of rows)for(const sample of episodes){
        let serial,past=[];
        for(const action of sample){
          if(action.serial!==serial){past=[];serial=action.serial}
          if(!action.view||!action.facts)continue;
          const {rule,answer}=inferSideEffect(past,name,fields,width);
          const forecast=answer(action.view);
          const expected=action.facts[name];
          t.events++;if(expected)t.positive++;
          t[rule.status]++;
          t.work+=rule.attempts;t.worst=Math.max(t.worst,rule.attempts);
          if(forecast!=null){
            t.read++;
            if(forecast)t.yes++;
            const hit=forecast===expected;
            if(hit)t.hits++;
            if(hit&&forecast)t.trueYes++;
            if(rule.last===expected)t.last++;
            if(rule.majority===expected)t.majority++;
            if(rule.last!==forecast)t[hit?'corrected':'damaged']++;
            if(rule.width>1){t.composed++;if(hit)t.composedHits++}
          }
          past.push({ref:action.at,view:action.view,facts:action.facts});
        }
      }
      assert.equal(t.events,t.sparse+t.uniform+t.unexplained+t.limited+t.fit);
      assert.equal(t.hits-t.last,t.corrected-t.damaged);
      assert(t.read<=t.fit);
    }
  }
  return data;
}
export function contrasts(rows){
  return rows.map(row=>{
    const summary=grade([row],{mixed:choices.mixed});
    const metrics={};
    for(const name of consequenceNames){
      const {read,hits,last,majority,events,yes,trueYes}=summary[name].mixed;
      metrics[name]={events,read,hits,last,majority,yes,trueYes};
    }
    return {code:row.code,source:row.source,metrics};
  });
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [op,source,target]=process.argv.slice(2);
  assert(['observe','grade'].includes(op));
  if(op==='observe'){
    const data=collect(source);
    if(target)save(target,data);
    console.log(data.rows.length,data.hash);
  }else{
    const input=read(source);
    assert.equal(input.hash,digest(input.rows));
    const results=grade(input.rows);
    if(target)save(target,{input:input.hash,results,byWorld:contrasts(input.rows)});
    for(const [name,items]of Object.entries(results)){
      for(const [key,t]of Object.entries(items))
        console.log(name,key,t.events,t.positive,t.read,t.hits,t.last,t.majority,t.yes,t.trueYes,t.composed,t.composedHits,t.work);
    }
  }
}
