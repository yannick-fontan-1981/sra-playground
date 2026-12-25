// Compare the same interventions at a common opening. The full
// student earned each prefix. This diagnostic cannot add victories.
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {read,save,evidence,digest,sum} from './harness.mjs';
import {verify,worklist} from './conditional-trials.mjs';
import {designs,verify as verifyCrosses} from './cooperation-audit.mjs';

const order=designs.lessons.tests.rolesAndSites;
export function summarize(items){
  const totals=order.map((_,i)=>sum(items,t=>t.wins[i]));
  const [neither,a,b,both]=totals;
  const keys={},joint=[],veto=[],harm=[],help=[];
  for(const {code,at,wins} of items){
    const id=code+'/'+at,k=wins.join('');
    (keys[k]??=[]).push(id);
    if(k==='0001')joint.push(id);
    if(k==='1110')veto.push(id);
    if(wins[0]&&!wins[3])harm.push(id);
    if(!wins[0]&&wins[3])help.push(id);
  }
  return {n:items.length,totals,interaction:both-a-b+neither,joint,veto,harm,help,keys};
}
export function align(records,experiment){
  assert.equal(experiment.id,'lessons');
  verifyCrosses(experiment);
  const arms=order.map(key=>new Map(experiment.arms[key].rows.map(t=>[t.code,t])));
  const list=worklist();
  assert.equal(records.length,list.length);
  let total=0,prefix=0,milliseconds=0;
  const sources=new Map();
  const first=[...arms[3].values()].map(t=>({code:t.code,at:1,wins:arms.map(a=>Number(a.get(t.code).won>0))}));
  const later=records.map((record,i)=>{
    const {code,at,runs}=record;
    assert.deepEqual({code,at},list[i]);
    const wins=verify(record);
    for(const [k,{run,proof,inputs,modules,elapsed,fingerprint,at:level}] of runs.entries()){
      assert.equal(level,at);
      assert.equal(inputs,arms[k].get(code).memoryDigest);
      assert.equal(modules,arms[k].get(code).modules);
      assert.equal(proof.code,code);
      assert.equal(proof.view,'native');
      assert.equal(proof.state,run.state);
      assert.equal(proof.physical,digest(run.steps.map(t=>[t.action,t.point?.x,t.point?.y])));
      assert.deepEqual(proof.reached,run.cost.slice(0,run.won).map((_,j)=>sum(run.cost.slice(0,j+1),t=>t)));
      assert(Number.isFinite(elapsed)&&elapsed>=0);
      assert.match(fingerprint,/^[a-f0-9]{64}$/);
      if(!sources.has(modules))sources.set(modules,fingerprint);
      assert.equal(sources.get(modules),fingerprint);
      total+=proof.count;
      prefix+=proof.reached[at-2];
      milliseconds+=elapsed;
    }
    return {code,at,wins};
  });
  const conditional=summarize([...first,...later]);
  const fixed=conditional.totals[3];
  assert.equal(fixed,sum([...arms[3].values()],t=>t.won));
  // Interaction evaluated along separate runs can differ in sign and
  // size because the starting observations and memories have diverged.
  return {source:Object.fromEntries(sources),order,total,prefix,milliseconds,
    first:summarize(first),later:summarize(later),conditional,
    independent:experiment.factors.rolesAndSites.levels};
}
export function check(data,experiment){
  assert.equal(data.comparison,digest(experiment));
  assert.deepEqual(align(data.records,experiment),data.scores);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [dir,out=evidence+'U80-openings.json.gz',cross=evidence+'U80-crosses.json.gz']=process.argv.slice(2);
  const experiment=read(cross);
  let data;
  if(dir==='--show')data=read(out);
  else{
    const records=worklist().map(t=>read(join(dir,t.code+'-'+t.at+'.json.gz')));
    data={comparison:digest(experiment),records,scores:align(records,experiment)};
  }
  check(data,experiment);
  const {total,prefix,first,later,conditional,independent}=data.scores;
  console.log(total,prefix,independent);
  for(const {n,totals,interaction,joint,veto,harm,help} of [first,later,conditional])
    console.log({n,totals,interaction,joint,veto,harm,help});
  if(dir!=='--show')save(out,data);
}
