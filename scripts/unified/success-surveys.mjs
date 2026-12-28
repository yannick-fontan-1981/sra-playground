// Evidence and reversibility on a public multi-subject task. Test only
// a previously successful episode. The answers in these forks come from a
// complete run. These are interventions, never autonomous solutions.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {dispatcher} from '../hid/native.mjs';
import {scan,unit} from '../../src/gsa/factors/scene.mjs';
import {sameEncoding as same} from '../../src/gsa/factors/collections.mjs';
import {account} from '../../src/gsa/factors/observation-cost.mjs';
import {displays} from '../../src/gsa/factors/partial-figures.mjs';
import {candidates} from '../../src/gsa/factors/glyph-sight.mjs';
import {bench,signature} from './interventions.mjs';
import {read,save,digest,evidence} from './harness.mjs';
import {inspect} from './panel.mjs';

const file=evidence+'U211v-';
const ask=(t,id)=>t.decisions[id].modeling.question.inference;
const native=data=>data.find(t=>t.row.code==='GRIL'&&t.row.view==='native'&&!t.row.policy.includes('without'));
const groups=r=>Object.values(Object.groupBy(r.steps.map((_,i)=>i),i=>r.steps[i].level));
const click=([x,y])=>({action:6,point:{x,y}});
const display=s=>{
  const a=displays(scan(s.frame));assert.equal(a.length,1);return a[0];
};
const natural=g=>[...new Set(candidates(g).map(t=>t.id))];
async function capture(t){
  const r=t.row,host=dispatcher(r.seed),b=bench(host,r);
  const results=[];
  try{
    for(const ids of groups(r)){
      const start=ids[0],opening=await b.prefix(start),level=opening.levelsCompleted;
      const credit=s=>s.levelsCompleted>level;
      const reference=ids.map(j=>r.steps[j]);
      const {answers,keys,controls}=ask(t,ids.at(-1)).contract;
      const measurements=[];
      const responds=ids.filter(j=>ask(t,j).phase==='identify');
      assert.equal(responds.length,answers.length);
      const programs=async plan=>{
        let s=await b.prefix(start),cost=0;
        for(const step of plan){
          s=await b.call(step);cost++;
          if(credit(s))break;
        }
        return {cost,won:credit(s),end:signature(s)};
      };
      const edited=[];
      for(const [k,j]of ids.entries()){
        const q=ask(t,j);
        if(q.phase!=='reveal')continue;
        const without=await programs(reference.toSpliced(k,1));
        const from=await b.prefix(j),scene=display(from);
        const current=await b.advance(j);
        const back=from.availableActionIds.find(d=>unit[d]&&unit[d].every((v,i)=>v===-unit[r.steps[j].action][i]));
        assert(back);
        const moved=display(current);
        const restored=await b.call({action:back}),again=display(restored);
        const repeated=await b.call(r.steps[j]);
        const readings=[scene,moved,again,display(repeated)].map(g=>({allow:natural(g),scene:g.board}));
        const report=account(q.offers.map((_,k)=>k),readings);
        const reset=await b.call({action:'reset'});
        const resetSame=signature(reset)===signature(opening);
        let known=resetSame?reset:await b.prefix(start),cost=0;
        for(const a of reference)if(a.action===6){
          known=await b.call(a);cost++;if(credit(known))break;
        }
        edited.push({j,without,back,returned:same(again.board,scene.board),full:signature(restored)===signature(from),
          resetSame,readings:readings.map(t=>({allow:t.allow,scene:digest(t.scene)})),report,
          direct:{cost,won:credit(known)}});
      }
      for(const [k,j]of responds.entries()){
        const intro=ids.slice(0,j-start).filter(v=>r.steps[v].action===6).map(v=>r.steps[v]);
        const tail=ids.slice(j-start+1).filter(v=>r.steps[v].action===6).map(v=>r.steps[v]);
        const entry=await b.prefix(j);
        const choices=display(entry).choices;
        const bound=click(choices[answers[k]].p);
        assert.deepEqual(bound.point,r.steps[j].point);
        const replaced=[];
        for(const {value}of controls[k].outcomes){
          const wrong=click(choices[value].p);
          const disputed=await programs([...intro,wrong,...tail]);
          const corrected=await programs([...intro,wrong,bound,...tail]);
          replaced.push({value,disputed,corrected});
        }
        measurements.push({k,j,without:await programs([...intro,...tail]),replaced});
      }
      let s=await b.prefix(start),commands=0;
      for(const [k,key]of keys.map((key,k)=>[k,key]).reverse()){
        const g=display(s);
        if(g.ink!==key){
          s=await b.call(click(g.tabs.find(t=>t.color===key).p));commands++;
        }
        const target=display(s);
        assert.equal(target.ink,key);
        s=await b.call(click(target.choices[answers[k]].p));commands++;
        if(credit(s))break;
      }
      const reverse={commands,won:credit(s)};
      const focus=ids.flatMap((id,k)=>ask(t,id).phase==='focus'?[k]:[]);
      const switchTests=[];
      for(const at of focus){
        const remaining=reference.filter((a,j)=>a.action===6&&at!==j);
        switchTests.push(await programs(remaining));
      }
      results.push({edited,measurements,reverse,switchTests});
      console.log(level+1,b.costs.paid);
    }
    return {source:r.hash,costs:b.costs,results};
  }finally{host.close()}
}

function branch(dir,view,cut){
  const policy='counted-factoredinquiries'+(cut?'without'+cut:'');
  const base=join(dir,view,policy);
  const {manifest}=read(join(base,'panel.json.gz'));
  const packet=read(join(base,'GRIL.json.gz'));
  const row=inspect(packet,manifest);
  const {runs}=read(join(base,'checked.json.gz'));
  return {row,proof:runs.find(t=>t.code===row.code),memory:packet.receipt.memoryDigest,
    decisions:packet.receipt.unified.decisions};
}
if(import.meta.main&&process.argv[2]==='--capture'){
  const t=branch(process.argv[3],'native');
  const a=await capture(t);
  save(file+'restorations.json.gz',a);console.log(a.costs);
}

export function inspectSurveys(data,arms,measure){
  const t=native(data),r=t.row;
  assert.equal(r.hash,measure.source);
  const summary={withdrawn:0,success:0,restored:0,full:0,useful:0,repeated:0,resets:0,known:0,
    reversed:0,omitted:0,unfocused:0,rejected:0,repaired:0,late:0,controls:measure.costs.paid};
  const armsSummary=[];
  for(const view of ['native','transpose','combined']){
    const all=data.concat(arms).filter(v=>v.row.code===r.code&&v.row.view===view);
    assert.equal(all.length,4);
    const arm={view};
    for(const {row,decisions,proof,memory}of all){
      const name=row.policy.split('without')[1]??'both';
      assert.equal(memory,all[0].memory);assert.equal(row.source,r.source);
      assert.equal(row.opening,all[0].row.opening);
      assert.equal(digest(decisions),row.audit);assert.equal(row.hash,digest(row.steps));
      assert.equal(proof.hash,row.hash);assert.equal(proof.count,row.steps.length);
      assert.equal(row.won,row.levels);assert.equal(proof.won,row.won);
      const trials=decisions.map(t=>t.modeling.question.inference);
      const restored=trials.filter(t=>t.evidence?.hidden.length),trees=trials.filter(t=>t.survey?.within);
      arm[name]={actions:row.steps.length,moves:trials.filter(t=>t.phase==='reveal').length,
        depth:restored.length,trees:trees.length,hash:row.hash};
    }
    assert.equal(arm.both.hash,arm.querytree.hash);
    assert.equal(arm.depthstudy.hash,arm.inquiryproof.hash);
    assert(arm.both.depth&&arm.both.trees&&!arm.querytree.trees&&!arm.depthstudy.depth);
    armsSummary.push(arm);
  }
  assert.equal(measure.results.length,r.levels);
  for(const [i,ids]of groups(r).entries()){
    const a=measure.results[i],opening=ids[0]?r.steps[ids[0]-1].after:r.opening;
    const {contract:p}=ask(t,ids.at(-1));
    assert(p.ready&&p.withoutEvidence.every(n=>n>1));
    assert.equal(a.measurements.length,p.controls.length);assert.equal(p.probes,a.edited.length);
    assert.equal(a.switchTests.length,p.keys.length-1);
    summary.unfocused+=a.switchTests.filter(t=>!t.won).length;
    summary.reversed+=Number(a.reverse.won);
    for(const [j,m]of a.measurements.entries()){
      const control=p.controls[j];
      assert.equal(control.remaining,1);
      assert.equal(control.measured>1,true);
      assert.equal(m.replaced.length,control.outcomes.length);
      assert(!m.without.won);summary.omitted++;
      for(const [k,u]of m.replaced.entries()){
        const trial=control.outcomes[k];
        assert.equal(u.value,trial.value);
        assert.deepEqual(trial.corrected,p.answers);
        assert(!u.disputed.won&&u.disputed.end===opening);
        summary.rejected++;
        const last=j===p.keys.length-1;
        assert.equal(u.corrected.won,!last);
        if(last)summary.late++;else summary.repaired++;
      }
    }
    for(const m of a.edited){
      const q=ask(t,m.j);
      assert.equal(q.phase,'reveal');
      assert.deepEqual(account(q.offers.map((_,k)=>k),m.readings),m.report);
      summary.withdrawn++;summary.success+=Number(m.without.won);
      summary.restored+=Number(m.returned);summary.full+=Number(m.full);
      summary.useful+=Number(m.report.cycles[0]?.excluded>0);
      summary.repeated+=Number(m.report.cycles[1]?.excluded>0);
      summary.resets+=Number(m.resetSame);summary.known+=Number(m.direct.won);
      assert.equal(m.direct.cost,2*p.keys.length-1);
    }
  }
  return {summary,arms:armsSummary,source:r.hash,measurement:digest(measure)};
}
export function observations(){
  return inspectSurveys(...['paired','factorial','restorations'].map(n=>read(file+n+'.json.gz')));
}
if(import.meta.main&&process.argv[2]!=='--capture'){
  const [op,dir]=process.argv.slice(2);
  if(op==='--write'){
    const a=['native','transpose','combined'].flatMap(view=>['querytree','depthstudy'].map(cut=>branch(dir,view,cut)));
    save(file+'factorial.json.gz',a);
  }else assert.equal(op,'--check');
  const result=observations();
  if(op==='--write')save(file+'surveys.json',result);else assert.deepEqual(result,read(file+'surveys.json'));
  console.log(result.summary);
}
