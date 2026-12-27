// A third action beyond every two-step branch. Freeze all three outcomes
// before the fork. An additional, explicitly conditional forecast can use
// the first transition to establish a previously invisible rate.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,evidence,digest,game} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {continuations} from './field-continuations.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {Allowance} from '../../src/gsa/factors/allowance.mjs';
import {series,windowOf} from '../../src/gsa/factors/forecast-series.mjs';
import {projectMotion,complete} from '../../src/gsa/factors/motion-field.mjs';
import {digitize} from '../../src/gsa/factors/cell-field.mjs';
import {FieldStudy,predictedSurface} from '../../src/gsa/factors/field-study.mjs';

const planFile=evidence+'U175c-fields.json.gz',facts=evidence+'U175c-tests.json.gz';
const witnesses=()=>read(evidence+'U173b-withdrawals.json.gz').arms[0].rows;
const prior=()=>read(continuations).records;
function trajectory(g,program,actions,time,lateCredit=false){
  const {state,law}=program;
  const steps=series(state,actions,{opening:g.start,time,lateCredit,
    advance:(s,d)=>projectMotion(g,s,d,law),complete:t=>complete(g,t)});
  return steps.map(({credit,state})=>credit?'credit':digest(predictedSurface(g,state)));
}

async function prepare(r,old){
  const h=dispatcher(r.seed),b=bench(h,r),learner=new FieldStudy(),meter=new Allowance(),rows=[];
  try{
    let view=await b.prefix(0),start=true,left;
    for(const [i,k]of r.steps.entries()){
      if(start){learner.boundary();meter.clear();left=game.get(r.code).budgets[k.level-1]}
      const s=scan(view.frame),menu=view.availableActionIds;
      const trial=learner.propose(s,menu,left);
      assert.equal(trial.command.d,k.action);
      const {g,focus}=learner,time=windowOf(meter);
      const row={i,level:k.level,before:signature(view),time:time??null,branches:[]};
      for(const [j,branch]of old.rows[i].branches.entries()){
        const physical=trajectory(g,focus,branch.actions);
        assert.deepEqual(physical,branch.forecast.map(x=>x.expected));
        const timed=trajectory(g,focus,branch.actions,time);
        const outcomes=branch.evidence.map(t=>t.actual);
        const extensions=[];
        if(outcomes.length===2&&outcomes.at(-1)!=='credit'){
          for(const action of menu.filter(d=>d>=1&&d<=5)){
            const choices=branch.actions.concat(action);
            extensions.push({action,physical:trajectory(g,focus,choices),
              timed:trajectory(g,focus,choices,time),late:trajectory(g,focus,choices,time,true)});
          }
        }
        row.branches.push({j,physical,timed,outcomes,extensions});
      }
      rows.push(row);
      view=await b.advance(i);left--;
      const credit=start=view.levelsCompleted>=k.level;
      const next=credit?undefined:scan(view.frame);
      if(next)meter.observe(s,next);
      learner.observe(s,next,trial.command,credit,trial);
    }
    return {code:r.code,source:r.hash,baseline:digest(old),rows};
  }finally{h.close()}
}

function actual(view,g,level){
  if(view.levelsCompleted>=level)return 'credit';
  if(view.state!=='NOT_FINISHED')return 'loss';
  const surface=digitize(view.frame,g);
  return surface?digest(surface.values):'unreadable';
}
async function execute(r,old,design){
  assert.equal(r.hash,design.source);
  assert.equal(digest(old),design.baseline);
  const h=dispatcher(r.seed),b=bench(h,r),learner=new FieldStudy(),rows=[];
  try{
    let view=await b.prefix(0),start=true,left;
    for(const [i,k]of r.steps.entries()){
      if(start){learner.boundary();left=game.get(r.code).budgets[k.level-1]}
      const plan=design.rows[i],s=scan(view.frame),menu=view.availableActionIds;
      assert.equal(signature(view),plan.before);
      const trial=learner.propose(s,menu,left);
      assert.equal(trial.command.d,k.action);
      const branches=[];
      for(const t of plan.branches){
        if(!t.extensions.length)continue;
        const branch=old.rows[i].branches[t.j];
        const {actions,evidence:proof}=branch;
        const {g,focus}=learner;
        let updated=plan.time,mid;
        async function pair(){
          for(const [j,action]of actions.entries()){
            view=await b.call({action});
            const {signature:after,film}=proof[j];
            assert.equal(signature(view),after);assert.equal(digest(view.frames),film);
            if(j===0)mid=view;
          }
        }
        await pair();
        // This forecast only revises the rate when it was unavailable.
        // Its sole new information is the public image after action one.
        if(!updated){
          const meter=new Allowance();
          meter.observe(s,scan(mid.frame));
          const time=windowOf(meter);
          if(time)updated={...time,remaining:time.remaining+1};
        }
        const predictions=t.extensions.map(e=>trajectory(g,focus,actions.concat(e.action),updated));
        const targets=[];
        let backAtOrigin=false;
        for(const [j,e]of t.extensions.entries()){
          assert.equal(signature(view),proof[1].signature);
          assert(view.availableActionIds.includes(e.action));
          view=await b.call({action:e.action});
          targets.push({action:e.action,revised:predictions[j],actual:actual(view,g,k.level),
            after:signature(view),film:digest(view.frames)});
          let restored=false;
          if(view.levelsCompleted<k.level&&view.canUndo){
            b.costs.attempted++;
            view=await b.call({action:'undo'});
            if(signature(view)===proof[1].signature){restored=true;b.costs.undo++}
          }
          if(!restored){
            b.costs.rebuild++;view=await b.prefix(i);
            if(j===t.extensions.length-1){backAtOrigin=true;break}
            await pair();
          }
        }
        if(!backAtOrigin){
          if(view.canUndo){
            b.costs.attempted++;
            view=await b.call({action:'undo'});
            if(signature(view)===proof[0].signature){
              b.costs.undo++;
              view=(await b.restore(i,view,false,start)).state;
              backAtOrigin=true;
            }
          }
          if(!backAtOrigin){
            b.costs.rebuild++;view=await b.prefix(i);
          }
        }
        assert.equal(signature(view),plan.before);
        branches.push({j:t.j,updated,committed:digest(predictions),targets});
      }
      rows.push({i,branches});
      view=await b.advance(i);left--;
      const credit=start=view.levelsCompleted>=k.level;
      learner.observe(s,credit?undefined:scan(view.frame),trial.command,credit,trial);
    }
    assert.equal(view.state,'WIN');
    return {code:r.code,commitment:digest(design),rows,costs:b.costs};
  }finally{h.close()}
}
const equal=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
export function assess(design,record){
  const triples=[],pairs=[];
  assert.equal(record.commitment,digest(design));
  assert.equal(record.rows.length,design.rows.length);
  for(const [i,r]of record.rows.entries()){
    const plan=design.rows[i];
    assert.equal(plan.i,i);assert.equal(r.i,i);
    pairs.push(...plan.branches);
    assert.deepEqual(r.branches.map(b=>b.j),plan.branches.filter(t=>t.extensions.length).map(t=>t.j));
    for(const b of r.branches){
      const s=plan.branches[b.j];
      assert.equal(b.committed,digest(b.targets.map(t=>t.revised)));
      assert.deepEqual(s.extensions.map(t=>t.action),b.targets.map(t=>t.action));
      for(const [j,target]of b.targets.entries()){
        const t=s.extensions[j],outcomes=s.outcomes.concat(target.actual);
        if(plan.time||!b.updated)assert.deepEqual(target.revised,t.timed);
        triples.push({...t,revised:target.revised,outcomes});
      }
    }
  }
  const count=(rows,k)=>rows.filter(t=>equal(t[k],t.outcomes)).length;
  const due=triples.filter(t=>!equal(t.late,t.timed));
  return {code:design.code,pairs:pairs.length,before:count(pairs,'physical'),after:count(pairs,'timed'),
    triples:triples.length,physical:count(triples,'physical'),timed:count(triples,'timed'),
    revised:count(triples,'revised'),lastOpportunity:due.length,priority:count(due,'timed'),
    reversed:count(due,'late'),credit:triples.filter(t=>t.outcomes.at(-1)==='credit').length,
    proposed:triples.filter(t=>t.revised.at(-1)==='credit').length,
    correctlyProposed:count(triples.filter(t=>t.outcomes.at(-1)==='credit'),'revised'),
    actions:record.costs};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const mode=process.argv[2],base=witnesses(),old=prior();
  if(mode==='--design'||mode==='--verify'){
    const plans=[];
    for(const row of base)plans.push(await prepare(row,old.find(t=>t.code===row.code)));
    if(mode==='--design')save(planFile,plans);
    else assert.deepEqual(read(planFile),plans);
    console.log(digest(plans),plans.map(t=>t.rows.flatMap(x=>x.branches).reduce((s,v)=>s+v.extensions.length,0)));
  }else{
    assert(['--run','--check','--replay'].includes(mode));
    const plans=read(planFile),data=[];
    for(const [j,plan]of plans.entries()){
      const r=base.find(t=>t.code===plan.code),v=old.find(t=>t.code===r.code);
      const result=mode==='--check'?read(facts)[j]:await execute(r,v,plan);
      console.log(assess(plan,result));data.push(result);
    }
    if(mode==='--run')save(facts,data);
    else assert.equal(digest(data),digest(read(facts)));
  }
}
