// Examiner only. Read the existing trace after commitment and reception.
// Count a change of an installed objective separately from a change to
// the number of possible assignments or to the question about one.
import assert from 'node:assert/strict';
import {isMainThread,Worker,workerData,parentPort} from 'node:worker_threads';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,read,save} from './harness.mjs';
import {options,contrast} from './converse-results.mjs';
import {main} from './correspondence-reserve.mjs';
import {episode} from './correspondence-episode.mjs';
import {decisions} from './correspondence-revisit.mjs';
import {detached} from './detached-model.mjs';

const archive='docs/unified/evidence/U829b-goals.json.gz';
const same=(x,y)=>digest([x])===digest([y]);
export function choice({proof}){
  const t=proof.attempts.find(x=>x.terms)?.terms,b=proof.project?.basis?.[0];
  if(!t?.trace)return null;
  return {focus:b?.focus??null,condition:b?.condition??null,unresolved:t.goal,
    edit:t.edits,return:t.return,witness:digest(t.trace)};
}
export function compareGoals(x,y,left,right){
  const baseline=contrast(x,y);
  assert.equal(x.detail.length,left.length);assert.equal(y.detail.length,right.length);
  const end=baseline.change?.at??Math.min(left.length,right.length);
  let objective,plan,visible=0;
  for(let i=0;i<end;i++){
    const u=left[i],v=right[i];
    if(!u&&!v)continue;
    visible++;
    const key=z=>z&&[z.focus,z.condition,z.unresolved];
    if(!objective&&!same(key(u),key(v)))objective={at:i+1,left:u,right:v};
    if(!plan&&!same(u,v))plan=i+1;
  }
  return {evidence:baseline.ask,restriction:baseline.restriction,op:baseline.change?.at??null,
    visible,objective:objective??null,plan:plan??null};
}
async function verify({plan,rows,keys}){
  const {createCommon,receipt}=await detached('term-inquiry');
  assert.equal(plan.detached,digest(receipt));
  const data=[];
  for(const {i,control,view,results}of rows){
    const projects={};
    for(const k of keys){
      const log=[];
      const observe=opts=>{
        const m=createCommon(opts);
        return {...m,trace(){const t=m.trace();log.push(structuredClone(choice(t)));return t}};
      };
      const run=episode({...plan.worlds[i].spec,control},view,observe,options.campaign.arms[k],{audit:true});
      assert.equal(decisions(run),decisions(results[k]));
      assert.deepEqual(JSON.parse(JSON.stringify(run.work)),results[k].work);
      projects[k]=log;
    }
    data.push({i,control,view,projects});
  }
  return data;
}
function inputs({plan,report,entries}){
  assert.equal(plan.source,options.source);assert.equal(plan.node,process.version);
  assert.deepEqual(plan.worlds,options.campaign.design(plan.seed));
  const keys=[...report.priced.keys,...report.paid.keys];
  const rows=entries.slice(0,40).flatMap(({index:i,outcomes})=>
    outcomes.filter(t=>main.includes(t.control)).flatMap(t=>t.cases.map(({view,results})=>
      ({i,control:t.control,view,results:Object.fromEntries(keys.map(k=>[k,results[k]]))}))));
  assert.equal(rows.length,400);
  return {plan,rows,keys};
}
function summarize(trial,config,outputs){
  const {plan,keys,rows}=config,arms={};
  assert.equal(rows.length,outputs.length);
  for(const kind of ['priced','paid'])for(const [label,ref]of Object.entries(trial.report[kind].switches)){
    const [x,y]=label.split('/');
    const samples=outputs.map(({projects,i,view,control},j)=>{
      const r=rows[j];assert.deepEqual([i,control,view],[r.i,r.control,r.view]);
      return {i,control,view,...compareGoals(r.results[x],r.results[y],projects[x],projects[y])};
    });
    const n=k=>samples.filter(r=>r[k]).length;
    assert.equal(n('evidence'),ref.questions);assert.equal(n('op'),ref.moves);
    assert.equal(n('restriction'),ref.restrictions);
    arms[label]={samples:samples.length,eligible:n('visible'),steps:samples.reduce((s,t)=>s+t.visible,0),
      plans:n('plan'),goals:n('objective'),moves:n('op'),concurrent:samples.filter(t=>t.objective?.at===t.op).length,
      examples:samples.filter(t=>t.plan||t.restriction)};
  }
  return {source:plan.source,report:digest(trial.report),episodes:rows.length*keys.length,
    trajectory:digest(outputs),arms};
}
async function run(write){
  const data=read(options.asset),config=inputs(data);
  const count=4;
  const pieces=await Promise.all(Array.from({length:count},(_,j)=>new Promise((resolve,reject)=>{
    const task={...config,rows:config.rows.filter((_,i)=>i%count===j)};
    const w=new Worker(new URL(import.meta.url),{workerData:task});
    let result;
    w.on('message',r=>{result=r});
    w.on('error',reject);
    w.on('exit',code=>{if(code||!result)reject(new Error('observer '+code));else resolve(result)});
  })));
  const rows=config.rows.map((_,i)=>pieces[i%count][Math.floor(i/count)]);
  const report=summarize(data,config,rows);
  if(write){assert(!existsSync(archive));save(archive,report)}
  assert.deepEqual(read(archive),JSON.parse(JSON.stringify(report)));
  console.log(report.episodes,digest(report));
}
if(!isMainThread&&workerData?.plan&&workerData?.rows)parentPort.postMessage(await verify(workerData));
else if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await run(process.argv[2]==='write');