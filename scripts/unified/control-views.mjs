// The projection map is available to the examiner only. Its inverse
// is never used to help the pilot choose an input on the next trial.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {cohort,physical,comparison} from './teacher-views.mjs';
import {notes,directions} from './success-control.mjs';
import {digest,save} from './harness.mjs';
import {move} from '../../src/gsa/factors/scene.mjs';

const tally=()=>Object.fromEntries(('games completed won levels steps motion contacts undo reset '+
  'tests restored restores assigned errors tentative mistaken ordinary contrary eligible calibrated '+
  'early late unnamed available resolved changed initial badFirst direct corrections phases lateResolved '+
  'afterReset afterResetError').split(' ').map(k=>[k,0]));
function insert(s,t){
  for(const k of Object.keys(t))s[k]+=t[k];
}
export function reading(row,acts,decisions){
  const log=new Map(notes(decisions).map(t=>[t.i,t]));
  const t=tally();
  Object.assign(t,{games:1,completed:+row.finished,won:row.won,levels:row.levels,steps:row.steps.length});
  let seen=false,calibrated=false,early=true,afterReset=false;
  for(const [i,step]of row.steps.entries()){
    const {action}=step,info=log.get(i),d=decisions[i],q=d?.modeling?.question;
    if(action==='reset'||action==='undo'){
      t[action]++;
      if(info?.result?.restart||info?.result?.undo){
        assert.equal(action,info.result.undo?'undo':'reset');
        t.restores++;
        if(info.result.exact)t.restored++;
        if(action==='reset'&&info.result.exact)afterReset=true;
      }
      continue;
    }
    if(action===6)t.contacts++;
    if(!move(action)){assert(!info?.test&&!info?.intent);continue}
    t.motion++;
    if(!info){t.unnamed++;continue}
    const external=directions(info);
    assert.equal(action,external(info.test??info.pressed));
    if(info.test){assert.equal(info.test,info.result.pressed);t.tests++;continue}
    // A controller named in the emission's own basis already includes
    // a remap. Do not test it as though it had promised a direction.
    if(q?.meaning?.input){t.direct++;continue}
    const target=external(info.intent),actual=acts[i][0],wrong=target!==actual;
    if(!seen){t.initial++;t.badFirst+=+wrong;seen=true}
    t.eligible++;
    t.changed+=+(info.intent!==info.pressed);
    if(info.named){
      if(!calibrated){t.calibrated++;calibrated=true}
      early=false;
      if(info.provisional){t.tentative++;t.mistaken+=+wrong}
      else{t.assigned++;t.errors+=+wrong}
      if(!wrong)t.resolved++;
    }else{
      t.ordinary++;t.contrary+=+wrong;
      if(wrong)t[early?'early':'late']++;
    }
    if(afterReset){t.afterReset++;t.afterResetError+=+wrong}
    if(target!==action&&target===actual)t.corrections++;
    if(!wrong)t.available++;
    if(!early&&!wrong)t.lateResolved++;
    if(i===0||row.steps[i-1].level!==step.level)t.phases++;
  }
  assert.equal(t.eligible,t.assigned+t.tentative+t.ordinary);
  assert.equal(t.available+t.errors+t.mistaken+t.contrary,t.eligible);
  assert.equal(t.tests+t.direct+t.eligible+t.unnamed,t.motion);
  return t;
}
export async function audit(root,policy,view,controls){
  assert(/^keys[abcd]{4}$/.test(view));
  const a=cohort(root,view,policy),groups={},total=tally();
  const signatures=[];
  for(const row of a.rows){
    const projection=await physical(row);
    assert.equal(digest(projection),a.checks.get(row.code).physical);
    const ds=a.decisions(row);
    const r=reading(row,projection,ds);
    const key=!r.motion?'noDirection':!r.eligible?'outside':r.calibrated?'advised':'unassigned';
    insert(groups[key]??=tally(),r);insert(total,r);
    signatures.push([row.opening,row.hash,row.won]);
  }
  let control;
  if(controls){
    const b=cohort(controls.root,view,controls.policy);
    control={manifest:b.manifest,receipt:b.receipt,delta:comparison(b.rows,a.rows)};
  }
  return {manifest:a.manifest,summary:a.summary,receipt:a.receipt,
    signatures:digest(signatures.sort()),total,groups,...control&&{control}};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [root,policy,view,out,anchor,original]=process.argv.slice(2);
  const r=await audit(root,policy,view,anchor&&{root:anchor,policy:original});
  if(out)save(out,r);
  console.log(JSON.stringify({total:r.total,delta:r.control?.delta}));
}
