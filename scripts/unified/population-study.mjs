// Offline tests only. The observational and generated goals are inferred
// without access to labels, demonstration actions or teacher outcomes.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {evidence,read,save,digest,selected,matchSet} from './harness.mjs';
import {project,projections} from '../hid/strategy-views.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {ContactStudy} from '../../src/gsa/factors/contact-study.mjs';
import {boardHypotheses} from '../../src/gsa/factors/phase-board.mjs';
import {crossings,sign} from '../../src/gsa/factors/line-contact.mjs';
import {matchesPopulation} from '../../src/gsa/factors/framed-counts.mjs';
const trial=configuration('factoredcontracts').crossingStudy;
const omitted=configuration('factoredcontractswithoutframedcounts').crossingStudy;
const pixel=grid=>grid.match(/.{64}/g).map(r=>[...r].map(c=>parseInt(c,16)));
const asList=m=>Array.from(m.values(),t=>t[0]);
const compare=(bodies,law)=>{
  const list=asList(bodies);
  return {exact:matchesPopulation(law.population,list),uniform:list.every(t=>t===list[0]),
    old:law.goal==null?list.length===1:list.every(t=>t===law.goal)};
};
function next(bodies,law,m){
  const actor=bodies.get(m.origin);
  const result=new Map(bodies);
  result.delete(m.origin);result.delete(m.victim);
  result.set(m.end,law.paint?.k===m.end?[law.paint.ink,actor[1]]:actor);
  return result;
}
// No selection cost is inferred here. Explore possible populations at
// completed displacements, making every eligible selection available.
export function explore(field,limit=20000){
  const {law}=field,seen=new Map([[sign(field.bodies),field.bodies]]);
  const monochrome=new Set();
  let disagreements=0,accepted=0,cut=false;
  for(const bodies of seen.values()){
    const {old,exact,uniform}=compare(bodies,law);
    if(old!==exact)disagreements++;
    if(exact)accepted++;
    if(uniform)monochrome.add(JSON.stringify([bodies.size,bodies.values().next().value[0]]));
    if(exact||old)continue;
    for(const q of bodies.keys())for(const m of crossings(field,law,bodies,q)){
      const n=next(bodies,law,m),id=sign(n);
      if(seen.has(id))continue;
      if(seen.size>=limit){cut=true;continue}
      seen.set(id,n);
    }
  }
  return {reachable:seen.size,accepted,disagreements,cut,monochrome:[...monochrome].map(x=>JSON.parse(x))};
}
function simulate(field,actions){
  const {law,cells}=field;
  const id=new Map(Array.from(cells,([q,t])=>[t.p.join(),q]));
  let bodies=field.bodies,focus;
  for(const [type,x,y] of actions){
    assert.equal(type,6);
    const click=id.get([x,y].join());assert(click);
    if(bodies.has(click)){focus=focus===click?undefined:click;continue;}
    const step=[...crossings(field,law,bodies,focus)].find(m=>m.click===click);
    assert(step);
    bodies=next(bodies,law,step);focus=step.end;
  }
  const {exact,old}=compare(bodies,law);
  return {predicted:asList(bodies).sort((a,b)=>a-b),accept:exact,prior:old};
}
function experiments(archive,panels){
  const {design,results,proof}=archive;
  assert.equal(proof,digest([design,results]));
  const {grids}=panels.find(t=>t.code===design.code);
  return results.map(({level,outcomes},i)=>{
    const [field]=boardHypotheses(scan(pixel(grids[level-1])),trial);
    const probes=design.plans[i].trials.map(({name,actions},k)=>{
      const r=outcomes[k];
      assert.equal(r.name,name);
      assert.equal(r.results.length,actions.length);
      const forecast=simulate(field,actions);
      return {...forecast,name,actions:actions.length,observed:r.credit,state:r.results.at(-1).state};
    });
    return {level,target:field.law.population,probes};
  });
}
function report(s){
  const m=new ContactStudy(trial).propose(s,[6],256);
  const n=new ContactStudy(omitted).propose(s,[6],256);
  return {target:m?.proof.population??null,colour:n?.proof.objective??null,
    cost:[n?.proof.remaining??null,m?.proof.remaining??null],
    states:[n?.proof.nodes??null,m?.proof.nodes??null],
    same:JSON.stringify(n?.proof.path)===JSON.stringify(m?.proof.path)};
}
export async function measure(){
  const panels=read(evidence+'U198b-frames.json.gz');
  matchSet(panels,selected.all);
  const candidates=[],fields=[],activated=[];
  let openings=0;
  for(const {code,grids}of panels){
    for(const [i,raw]of grids.entries()){
      openings++;
      const frame=pixel(raw),s=scan(frame),spaces=boardHypotheses(s,trial);
      if(!spaces.length)continue;
      candidates.push({code,level:i+1,count:spaces.length});
      for(const f of spaces)if(f.law.population){
        fields.push({code,level:i+1,target:f.law.population,...explore(f)});
      }
      if(!spaces.some(f=>f.law.population))continue;
      const row={code,level:i+1,views:[{view:'native',...report(s)}]};
      for(const view of projections){
        const p=project({send:async()=>({frame,availableActionIds:[6]})},view);
        const b=await p.send({type:'reset'});
        row.views.push({view,...report(scan(b.frame))});
      }
      activated.push(row);
    }
  }
  const cases=experiments(read('docs/unified/distillation/hid/DAME-contracts.json.gz'),panels);
  const records=activated.flatMap(a=>a.views);
  const tests=cases.flatMap(t=>t.probes);
  return {input:digest(panels),scope:'public opening, forced click menu, comparison of candidate plans only',
    worlds:panels.length,openings,candidates,fields,activated,cases,
    totals:{inferred:fields.length,worlds:new Set(fields.map(t=>t.code)).size,
      plans:records.length,targets:records.filter(t=>t.target).length,
      changed:records.filter(t=>!t.same).length,tests:tests.length,
      correct:tests.filter(t=>t.observed===t.accept).length,
      priorCorrect:tests.filter(t=>t.observed===t.prior).length}};
}
if(import.meta.main||process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const path=evidence+'U209a-contracts.json',report=await measure();
  const mode=process.argv[2];assert(['--write','--check'].includes(mode));
  if(mode==='--write')save(path,report);
  else assert.deepEqual(read(path),report);
  console.log(report.openings,report.totals);
}
