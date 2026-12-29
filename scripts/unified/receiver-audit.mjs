// Find the distant candidate before seeing the successful input.
// A final approach is only an examiner label. The object can move,
// the reference frame can change and a credit may have a different cause.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,evidence,save,digest,matchSet} from './harness.mjs';
import {approved} from './semantic-choice-audit.mjs';
import {episodes} from './site-hypotheses-audit.mjs';
import {successes} from './admitted-games.mjs';
import {decode} from './distill-records.mjs';
import {scan,move,unit,at,key} from '../../src/gsa/factors/scene.mjs';
import {Passage} from '../../src/gsa/factors/passage.mjs';
import {receiverScores} from '../../src/gsa/factors/receiver-map.mjs';

const image=t=>scan(decode(t.frame,t.w));
const indicators=['chance','finish','mark','context','best','transferred','agreement','strength'];
function inspect(list,profile,rules,prior,extract){
  if(!profile.origins.length)return;
  const sensor=new Passage();
  const position=profile.origins[0].position;
  let a=image(list[0]);
  for(let i=0;i<position;i++){
    const event=list[i],n=image(list[i+1]);
    sensor.observe(a,n,event.d,sensor.read(a));
    a=n;
  }
  const v=sensor.read(a);assert(v);
  const {map}=receiverScores(v,sensor,list[position].menu,rules,prior);
  const record=extract?.(v,sensor,map);
  const result={cases:map.size};
  const last=list.at(-1);
  if(list.length===position+1||!move(last.d))return result;
  const end=sensor.read(image(last));
  if(!end)return result;
  const location=at(end.actor.p,unit[last.d]);
  const entry=map.get(key(location));
  if(!entry)return result;
  const visible=end.m.at(location);
  result.remote=entry.distance>1;
  result.stable=visible?.code===entry.t.code;
  result.span=list.length-position;
  if(record)result.observation=record(key(location));
  result.ranks={};
  const values=[...map.values()];
  for(const strategy of indicators){
    const score=t=>strategy==='chance'?1:t[strategy];
    const value=score(entry);
    result.ranks[strategy]=[values.filter(t=>score(t)>value+1e-8).length,values.filter(t=>Math.abs(score(t)-value)<1e-8).length];
  }
  return result;
}
export function aggregate(items){
  const counts={};
  for(const k of indicators){
    const tally={first:0,tied:0,top3:0,expected:0};
    for(const t of items){
      const [above,ties]=t.ranks[k];
      assert(ties>0);
      if(!above){tally.first+=+(ties===1);tally.tied++;tally.expected+=1/ties}
      tally.top3+=Math.max(0,Math.min(1,(3-above)/ties));
    }
    for(const v of ['expected','top3'])tally[v]=Math.round(tally[v]*1000)/1000;
    counts[k]=tally;
  }
  return {n:items.length,counts};
}
function model(packet,code){
  const [found,...rest]=packet.folds.filter(f=>f.test.includes(code));
  assert(found&&!rest.length&&!found.donors.includes(code));
  assert.equal(found.hash,digest(found.models));return found.models;
}
export function measure(data,extract){
  matchSet(data.map(t=>t.source),successes);
  const archive=read(evidence+'U396a-passages.json.gz'),priors=read(evidence+'U396b-rules.json.gz');
  const historical=read(evidence+'U234a-priors.json.gz');
  assert.equal(archive.proof,priors.inputs);
  const rows=data.map(({source,trace})=>{
    const {code}=source;
    const records=archive.rows.find(t=>t.code===code).episodes;
    const sequences=[...episodes(source,trace)];
    const rules=model(priors,code),old=model(historical,code);
    assert.equal(records.length,sequences.length);
    return {code,items:sequences.map((list,i)=>inspect(list,records[i],rules,old.finish,extract)).filter(Boolean)};
  });
  const placed=rows.flatMap(t=>t.items);
  const judged=placed.filter(t=>t.ranks);
  assert.equal(placed.length,archive.summary.usable);
  return {scope:'First usable motion reading, held-out donors. Rank the location beyond the moving part immediately before a future credited action. This is a positional proxy. It may be unrelated to the true goal. No assumption about accessible paths.',
    source:archive.proof,placed:placed.length,all:aggregate(judged),
    remote:aggregate(judged.filter(t=>t.remote)),stable:aggregate(judged.filter(t=>t.remote&&t.stable)),rows};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const r=measure(approved());save(process.argv[2],r);
  for(const k of ['all','remote','stable'])console.log(k,r[k].n,indicators.map(x=>r[k].counts[x].expected).join(' '));
}
