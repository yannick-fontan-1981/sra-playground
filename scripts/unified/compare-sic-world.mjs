// Deliberately opened comparison. Run only in the offline evaluator.
// No controller is imported and no scene is served to a live student.
import {execFileSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {digest,read,save,game} from './harness.mjs';
import {inspect} from './panel.mjs';
import {replay} from './replay.mjs';

const expose=({frame,level,levelsCompleted,state,availableActionIds})=>({frame,level,levelsCompleted,state,availableActionIds});
const short=f=>digest(f).slice(0,16);
export function reference(code,revision){
  assert(/^[A-Z0-9]{4}$/.test(code)&&/^[0-9a-f]{40}$/.test(revision));
  const path='docs/diagnostics/gsr/receipts/'+code+'.json.gz';
  const file=execFileSync('git',['-c','maintenance.auto=false','-c','gc.auto=0','show',revision+':'+path],{maxBuffer:32*1024*1024});
  const t=JSON.parse(gunzipSync(file)),{packet:p}=t;
  assert.equal(t.schema,'gsr.development.v1');assert.equal(t.digest,digest(p));
  assert.equal(p.origin.sha256,digest(p.run));assert.equal(p.physicalOrigin.sha256,digest(p.physical));
  assert.equal(p.run.code,code);assert.equal(p.run.mode,'sic');assert.equal(p.run.parallelWorkers,1);
  assert.equal(p.run.reason,'target_levels_completed');assert(p.completeTarget);
  assert.equal(p.physical.start,1);assert.equal(p.physical.initialCompleted,0);
  assert.equal(p.physical.finish,game.get(code).levels);
  assert.equal(p.records.length,p.physical.issued);assert.equal(p.records.length,p.run.actions);
  for(const [i,r]of p.records.entries()){
    const t=p.physical.executedTickets[i];
    assert.equal(t.action,r.actionRef);assert.equal(t.level,r.level);
    assert.equal(t.decisionRevision,r.decisionRevision);
    assert.equal(t.actionIndex,r.index);assert.deepEqual(t.outcome,r.actual.outcome);
    assert.equal(t.outcomeCount,1);assert.equal(r.actual.outcomeCount,1);
    assert.equal(t.outcome.sic_plan,r.actual.planId);
  }
  return {origin:p.origin.sha,path,revision,digest:t.digest,levels:p.physical.levels,records:p.records};
}
export function student(root,code,suffix){
  const p='counted-factored'+suffix,folder=join(root,'native',p);
  const panel=read(join(folder,'panel.json.gz')),check=read(join(folder,'checked.json.gz'));
  assert.equal(panel.rows.length,1);assert.equal(panel.rows[0].code,code);
  assert.equal(panel.manifest.policy,p);assert.equal(panel.manifest.view,'native');
  const data=read(join(folder,code+'.json.gz')),row=inspect(data,panel.manifest);
  assert.deepEqual(row,panel.rows[0]);assert.equal(check.runs[0].hash,row.hash);
  assert.equal(check.executed,row.steps.length);
  return {row,receipt:data.receipt,source:panel.manifest.source};
}
export async function verifySic(study,row){
  const {records,...summary}=study,engine=dispatcher(row.seed),trace=[],readings=[],series={};
  let position=0;
  try{
    let b=await engine.send({type:'load',code:row.code,level:1});
    assert.equal(row.opening,digest(expose(b)));
    for(const {level,won,actions}of study.levels){
      assert(won);assert.equal(b.level,level);
      assert(actions<=game.get(row.code).budgets[level-1]);
      for(let i=0;i<actions;i++){
        const r=records[position++];
        assert.equal(b.levelsCompleted,level-1);assert.equal(b.state,'NOT_FINISHED');
        assert.equal(r.level,level);assert.equal(r.ref.slice(-16),short(b.frame));
        const d=Number(r.actionRef.slice(6));assert(b.availableActionIds.includes(d));
        const task={type:'action',actionId:d,...Object.keys(r.data).length&&{data:r.data}};
        const before=b;b=await engine.send(task);
        assert.equal(r.actual.outcome.observation_ref.slice(-16),short(b.frame));
        assert.equal(b.levelsCompleted,i===actions-1?level:level-1);
        series[r.family]=(series[r.family]??0)+1;
        const entry={level,action:d,...task.data&&{point:r.data},after:digest(expose(b)),
          changed:digest(before.frame)!==digest(b.frame)};
        trace.push(entry);
        readings.push({i:position,frame:before.frame,menu:before.availableActionIds,after:b.frame,
          credit:b.levelsCompleted>before.levelsCompleted,family:r.family,entry});
      }
    }
    assert.equal(position,records.length);assert.equal(b.levelsCompleted,row.levels);
    return {readings,summary:{...summary,series,actions:position,hash:digest(trace),state:b.state,completed:b.levelsCompleted}};
  }finally{engine.close()}
}
export async function compare(root,code,revision,suffix='choiceprior'){
  const {row,receipt,source}=student(root,code,suffix),observations=[];
  const check=await replay(row,(before,after)=>observations.push({frame:before.frame,after:after.frame}));
  const {readings,summary}=await verifySic(reference(code,revision),row);
  assert.equal(digest(observations[0].frame),digest(readings[0].frame));
  const relations={};
  const gsa=observations.map((pair,i)=>{
    const d=receipt.unified.decisions[i],q=d.modeling?.question;
    const relation=q?.relation??'restoration';relations[relation]=(relations[relation]??0)+1;
    return {...pair,entry:row.steps[i],relation};
  });
  const result={scope:'One exposed, historical teacher for development only. Public action receipts from a past SIC run replayed on the same native backend and seed as the isolated GSA student. No shared solver decisions.',code,opening:row.opening,seed:row.seed,sic:summary,
    gsa:{source,policy:row.policy,check,relations,reason:receipt.summary.reason,counts:row.steps.filter(t=>t.changed).length}};
  return {result,readings,gsa};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [root,code,revision,report,local,suffix]=process.argv.slice(2);
  const {result,readings,gsa}=await compare(root,code,revision,suffix);
  save(report,result);if(local)save(local,{readings,gsa});
  console.log(result.code,result.sic.actions,result.sic.completed,result.sic.series,result.gsa.relations);
}
