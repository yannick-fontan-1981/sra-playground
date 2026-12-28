// Study choices and answers on admitted examples only. Derive every
// experiment from the opening and the public hypothesis at that point.
// No later gesture, screen or budget of a winning trace is used to plan.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,digest,evidence,matchSet,sum} from './harness.mjs';
import {successes} from './success-contrasts.mjs';
import {inspect} from './panel.mjs';
import {runPath} from './branch-tests.mjs';
import {signature,visible} from './interventions.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {fieldTrial} from '../../src/gsa/factors/field-study.mjs';
import {interpret} from '../../src/gsa/factors/field-roles.mjs';
import {digitize} from '../../src/gsa/factors/cell-field.mjs';

const file=evidence+'U229b-contrasts.json.gz';
const studies=['AS66','GRAV'];
assert(studies.every(c=>successes.includes(c)));
function questions(frame,menu,hypothesis){
  const g=interpret(scan(frame));
  assert(g);
  const units=g.start.objects.length;
  const rivals=[
    ...units>1?[{together:true},{vacancy:'initial'},{vacancy:'joint'}]:[],
    {settle:!hypothesis.settle},{wrap:!hypothesis.wrap},{retain:!hypothesis.retain},
    ...menu.includes(5)?[{release:!hypothesis.release}]:[],
    ...g.start.hazards.some(h=>h.dx||h.dy)?[{autonomous:!hypothesis.autonomous}]:[],
    ...g.paint.size?[{transmit:!hypothesis.transmit}]:[]
  ];
  const requests=[];
  for(const revision of rivals){
    const name=revision.vacancy??Object.keys(revision)[0];
    if(revision.vacancy==='joint'&&(!hypothesis.wrap||units<Math.min(g.w,g.h))){
      // All displacements use the same unit direction. A cycle would
      // need at least one completely occupied line and a periodic edge.
      requests.push({name,revision,status:'no-cycle'});continue;
    }
    const trial=fieldTrial(g,g.start,hypothesis,revision,menu,{remaining:5,limit:400});
    requests.push({name,revision,...trial});
  }
  return {g,requests};
}
const asks=requests=>[...new Map(requests.filter(t=>t.commands).map(t=>[t.commands.join(),t.commands])).values()];
async function examine(dir,code){
  const root=join(dir,'native','counted-factoredresidualtests');
  const raw=read(join(root,code+'.json.gz')),row=inspect(raw,read(join(root,'panel.json.gz')).manifest);
  const decisions=raw.receipt.unified.decisions;
  const results=await runPath(row,decisions,async({state,opening,issue,branch})=>{
    if(!opening)return;
    assert.equal(issue.inference.law,'field');
    assert(!issue.referenceFrame);
    const start=visible(state),tests=[];
    const {requests}=questions(start.frame,start.availableActionIds,issue.inference.hypothesis);
    for(const commands of asks(requests)){
      const planned=commands.map(action=>({action}));
      tests.push(await branch(planned,visible,(_,i,o)=>o.state==='GAME_OVER'||
        planned[i]&&!o.availableActionIds.includes(planned[i].action)));
    }
    return {start,tests,requests};
  });
  console.log(code,results.costs);
  return {code,row,decisions,results};
}
function compare(branch,trial,g){
  let divergence=false;
  const n=trial.commands.length;
  for(const [j,t]of branch.history.entries()){
    const reading=t.credited?null:digitize(t.effect.frame,g)?.values;
    if(t.effect.state==='GAME_OVER')return 'unsafe';
    if(reading===undefined)return 'unreadable';
    const observed=JSON.stringify([t.credited,reading]);
    const [left,right]=trial.expected[j].map(t=>JSON.stringify(t));
    const terminal=j+1===n;
    assert.equal(left!==right,terminal);
    if(observed!==left&&observed!==right)divergence=true;
    if(terminal)return divergence?'neither':observed===left?'original':'rival';
  }
  return divergence?'neither':'interrupted';
}
export function evaluate(data=read(file)){
  matchSet(data,studies);
  const rows=[];
  let branches=0,gestures=0;
  for(const {code,row,decisions,results}of data){
    assert.equal(row.code,code);
    assert.equal(digest(decisions),row.audit);
    assert.equal(row.audit,results.audit);
    assert.equal(digest(row.steps),row.hash);
    assert.equal(row.finished,true);
    assert.deepEqual(results.cases.map(t=>t.i),row.steps.flatMap(({level},i)=>
      i===0||row.steps[i-1].level!==level?[i]:[]));
    let played=0;
    for(const {i,start,base,tests,requests}of results.cases){
      assert.equal(signature(start),base);
      assert.equal(base,i?row.steps[i-1].after:row.opening);
      const law=decisions[i].modeling.question.inference.hypothesis;
      const {g,requests:forecast}=questions(start.frame,start.availableActionIds,law);
      assert.deepEqual(requests,forecast);
      const plans=asks(requests),level=row.steps[i].level;
      assert.equal(plans.length,tests.length);
      for(const [k,{history,restored}]of tests.entries()){
        assert.equal(restored,base);
        assert(history.length>0&&history.length<=plans[k].length);
        played+=history.length;
        branches++;
        let current=start,stopped=false;
        for(const [j,t]of history.entries()){
          assert(!stopped);
          assert.equal(t.before,signature(current));
          assert.equal(t.after,signature(t.effect));
          assert.equal(t.cmd.action,plans[k][j]);
          assert(current.availableActionIds.includes(t.cmd.action));
          assert.equal(t.credited,t.effect.levelsCompleted>=level);
          current=t.effect;stopped=t.credited||current.state==='GAME_OVER';
        }
      }
      for(const t of requests){
        const j=t.commands?plans.findIndex(p=>p.join()===t.commands.join()):-1;
        const result=j<0?t.status:compare(tests[j],t,g);
        rows.push({code,level,name:t.name,steps:t.commands?.length,expanded:t.expanded??0,result});
      }
    }
    gestures+=played;
    const costs=results.costs;
    assert.equal(costs.paid,played+row.steps.length+costs.attempted+costs.repeated);
  }
  const group=items=>Object.fromEntries(Object.entries(Object.groupBy(items,t=>t.result)).map(([k,v])=>[k,v.length]));
  const counts=Object.fromEntries(Object.entries(Object.groupBy(rows,t=>t.name)).map(([k,v])=>[k,group(v)]));
  const costs=Object.fromEntries(Object.keys(data[0].results.costs).map(k=>[k,sum(data,t=>t.results.costs[k])]));
  return {branches,gestures,counts,costs,expanded:sum(rows,t=>t.expanded)};
}
if(import.meta.main){
  if(process.argv[2]==='--run'){
    const data=[];
    for(const code of studies)data.push(await examine(process.argv[3],code));
    evaluate(data);save(file,data);
  }
  console.log(evaluate());
}
