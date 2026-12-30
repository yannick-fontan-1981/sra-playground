// Hold the subject fixed across operation types. A command-dependent
// address can be a direct point or a projected participant. Always emit
// the questions before observing answers. Only a real step feeds memory.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,evidence,matchSet} from './harness.mjs';
import {approved} from './semantic-choice-audit.mjs';
import {successes} from './admitted-games.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {interior,quality} from '../../src/gsa/factors/response-learning.mjs';
import {Encounters,response} from '../../src/gsa/factors/encounters.mjs';
import {decode} from './distill-records.mjs';

import {RelationsOfAction} from '../../src/gsa/factors/approach-fields.mjs';

function study({trace,audit,source},reference,extra){
  const relations=extra?new RelationsOfAction():undefined;
  const groups=[];
  let sensor=new Encounters(),s,seen,series,episode=-1,position=0;
  for(const [i,event]of trace.events.entries()){
    if(typeof event.d==='string'){
      s=undefined;sensor.reset();relations?.reset();continue;
    }
    if(!s){
      s=scan(decode(event.frame,event.w));
      series=[];groups.push(series);seen=new Set();
      episode++;position=0;
    }
    seen.add(interior(s.rows));
    const {before,after,forks}=audit.rows[i];
    const commands=[{d:event.d,...event.xy&&{p:event.xy}},
      ...forks.map(({command:{action:d,point}})=>({d,...point&&{p:[point.x,point.y]}}))];
    const readings=commands.map(c=>sensor.propose(s,c));
    const descriptions=relations&&readings.map((r,j)=>r&&relations.describe(s,commands[j],r,sensor.window));
    const next=trace.events[i+1],n=!event.credit&&next?scan(decode(next.frame,next.w)):undefined;
    const outcomes=[{result:after,rows:n?.rows},...forks.map(({result,frame})=>({result,rows:decode(frame,event.w)}))];
    const matched=reference.episodes[episode][position++];
    assert.equal(matched.length,commands.length);
    const choices=[];
    let fact,realValue;
    for(const [j,r]of readings.entries()){
      const q=outcomes[j],credit=q.result.won>before.won,defeat=q.result.state==='GAME_OVER';
      const value=quality(seen,q.rows,credit,defeat);
      assert(Number.isInteger(value));
      assert.equal(matched[j].value,value);
      if(j===0)realValue=value;
      if(!r)continue;
      const {input,site,local,context}=r;
      const observed=credit||defeat?{}:response(s,r,q.rows);
      if(j===0)fact=observed;
      choices.push({input,site,local,context,real:j===0,credit,defeat,novel:value>0,observed,...descriptions?.[j]});
    }
    if(choices.length)series.push(choices);
    relations?.observe(s,commands[0],readings[0],sensor.window,n,realValue>0);
    sensor.learn(s,after.state==='GAME_OVER'?undefined:n,commands[0],readings[0],fact);
    s=n;
  }
  assert.equal(groups.length,reference.episodes.length);
  return {code:source.code,episodes:groups};
}
export function collect(data,extra=false){
  matchSet(data.map(t=>t.source),successes);
  const previous=read(evidence+'U350a-observations.json.gz');
  matchSet(previous,successes);
  const rows=data.map(group=>{
    const ref=previous.find(t=>t.code===group.source.code);
    assert.equal(ref.hash,group.source.hash);assert.equal(ref.proof,group.audit.proof);
    return study(group,ref,extra);
  });
  const totals={};
  for(const input of ['address','approach','activate','any']){
    const entries=t=>t.episodes.flat().map(q=>q.filter(r=>input==='any'||input===r.input)).filter(a=>a.length);
    const positions=rows.flatMap(entries),choices=positions.flat();
    const contrast=k=>positions.filter(q=>q.some(t=>t[k])&&q.some(t=>!t[k])).length;
    totals[input]={worlds:rows.filter(t=>entries(t).length).length,positions:positions.length,choices:choices.length,
      measured:choices.filter(t=>t.real).length,positive:choices.filter(t=>t.credit).length,
      credits:contrast('credit'),novel:contrast('novel'),danger:contrast('defeat'),
      mixed:positions.filter(q=>new Set(q.map(t=>t.input)).size>1).length};
  }
  return {scope:'Historical admitted controls only. The encounter schema contains no action number, site, coordinate, palette or game key in the feature masks. Channel and actual intervention are kept by the evaluator for comparisons and updating. Alternative answers never enter local memory.',
    rows,totals,proof:digest(rows)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const t=collect(approved());save(process.argv[2],t);console.log(JSON.stringify(t.totals));
}
