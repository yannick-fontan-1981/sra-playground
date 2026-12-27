// First-frame test. The menu and unlabelled raster alone set all four
// forecasts. The second observer cannot use a prior action or motion cue.
// Every direction starts again at the public level-one opening.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {readFileSync,writeFileSync} from 'node:fs';
import {dispatcher} from '../hid/native.mjs';
import {project,projections} from '../hid/strategy-views.mjs';
import {baseline,digest,read,evidence,save,sum} from './harness.mjs';
import {visible,signature,send} from './interventions.mjs';
import {propose,testCenter} from './motion-centers.mjs';
import {grade} from './latent-lattices.mjs';
import {csv} from './progress-audit.mjs';

const directions=[1,2,3,4];
const relevant=start=>directions.every(d=>start.availableActionIds.includes(d));
const proposal=start=>relevant(start)?propose(start.frame):null;
export async function capture(){
  const batches=[];
  for(const {code,seed,opening}of baseline){
    const h=dispatcher(seed);
    try{
      const begin=async()=>{
        const s=await h.send({type:'load',code,level:1});
        assert.equal(signature(s),opening);
        assert.equal(s.state,'NOT_FINISHED');
        return visible(s);
      };
      const before=await begin(),claim=proposal(before);
      const branches=[];
      if(relevant(before))for(const action of directions){
        if(branches.length)await begin();
        const after=await send(h,{action});
        branches.push({action,observation:visible(after)});
      }
      batches.push({code,before,claim,branches});
      console.log(batches.length,code,branches.length,claim?.d??0);
    }finally{h.close()}
  }
  return batches;
}
async function trial(row,view){
  const {code,before,branches}=row;
  let asked=[];
  const raw={send:async req=>{
    if(req.type==='load')return before;
    assert.equal(req.type,'action');
    asked.push(req.actionId);
    return branches.find(r=>r.action===req.actionId).observation;
  }};
  const env=view==='native'?raw:project(raw,view);
  const start=await env.send({type:'load'});
  const claim=proposal(start);
  if(view==='native')assert.deepEqual(claim,row.claim);
  if(!claim)return {code,view,eligible:relevant(start),proposed:false};
  const {center:p,d,outline,predictions}=claim;
  const returns=[],responses=[];
  for(const action of directions){
    const observation=await env.send({type:'action',actionId:action});
    const credit=observation.levelsCompleted-start.levelsCompleted;
    const outcome=testCenter(claim,{action,observation},credit);
    responses.push(outcome);
    returns.push({action,credit,q:outcome.center??null});
  }
  assert.deepEqual(asked.slice().sort(),directions);
  const result=grade({basis:[[0,d],[d,0]]},{p,predictions,returns});
  assert.deepEqual(result.records,responses.map(t=>t.status));
  const conflicts=result.records.includes('otherMovement');
  const supported=!conflicts&&result.crossed;
  const same=responses.map(t=>t.status==='predicted'&&t.rim===true);
  const preserved=supported&&same.slice(0,2).some(Boolean)&&same.slice(2).some(Boolean);
  return {code,view,eligible:true,proposed:true,d,p,outline:!!outline,
    radius:outline?.radius,supported,conflicts,preserved,responses,...result};
}
function summary(rows){
  const list=key=>rows.filter(t=>t[key]).map(t=>t.code);
  const counts=rows.filter(t=>t.proposed).flatMap(t=>t.records);
  const outcomes=Object.fromEntries(Object.entries(Object.groupBy(counts,t=>t)).map(([k,v])=>[k,v.length]));
  return {eligible:list('eligible').length,proposed:list('proposed'),supported:list('supported'),
    conflicts:list('conflicts'),outline:list('outline'),preserved:list('preserved'),outcomes};
}
export async function analyse(batches){
  assert.deepEqual(batches.map(t=>t.code),baseline.map(t=>t.code));
  for(const [i,t]of batches.entries()){
    assert.equal(signature(t.before),baseline[i].opening);
    assert.deepEqual(t.branches.map(r=>r.action),relevant(t.before)?directions:[]);
  }
  const views=[];
  for(const view of ['native',...projections]){
    const rows=[];
    for(const t of batches)rows.push(await trial(t,view));
    views.push({view,summary:summary(rows),rows});
  }
  const rows=views[0].rows.map((t,i)=>{
    const variants=views.slice(1).map(v=>v.rows[i]);
    return {code:t.code,eligible:t.eligible,proposed:t.proposed,stride:t.d??0,
      exact:t.counts?.[0]??0,rival:t.counts?Math.max(...t.counts.slice(1)):0,
      supported:!!t.supported,conflicts:!!t.conflicts,radius:t.radius??0,preserved:!!t.preserved,
      transformed:variants.filter(v=>v.supported).length,rims:variants.filter(v=>v.preserved).length};
  });
  return {proof:digest(batches),gestures:sum(batches,r=>r.branches.length),views,rows};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [mode]=process.argv.slice(2);
  assert(['--write','--check','--replay'].includes(mode));
  const target=evidence+'U205c-first',file=target+'.json.gz';
  const responses=mode==='--check'?read(file):await capture();
  if(mode==='--replay')assert.equal(digest(responses),digest(read(file)));
  const result=await analyse(responses);
  if(mode==='--write'){
    save(file,responses);save(target+'.json',result);writeFileSync(target+'.csv',csv(result));
  }else{
    assert.equal(digest(result),digest(read(target+'.json')));
    assert.equal(csv(result),readFileSync(target+'.csv','utf8').replaceAll('\r\n','\n'));
  }
  console.log(result.gestures,result.views[0].summary);
  for(const t of result.views)console.log(t.view,t.summary.proposed.length,t.summary.supported.length,t.summary.preserved.length);
}
