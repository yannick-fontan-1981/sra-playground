// Test anchoring before any move, including the unsolved worlds. The
// observer only receives the screen. Check command projections against
// the independent replays, separately from the score of a trajectory.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {project,projections} from '../hid/strategy-views.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {reference,inFrame,coordinates} from '../../src/gsa/factors/reference-frame.mjs';
import {digest,evidence,read,save,sum} from './harness.mjs';
import {checkReplication} from './transfer-progress.mjs';
import {verifyArm} from './transfer-score.mjs';

const packet=({frame,level,levelsCompleted,state,availableActionIds})=>
  ({frame,level,levelsCompleted,state,availableActionIds});

async function openings(rows){
  const starts=[];
  for(const {code,seed,opening}of rows){
    const raw=dispatcher(seed);
    try{
      const b=packet(await raw.send({type:'load',code,level:1}));
      assert.equal(digest(b),opening,code);
      starts.push(b);
    }finally{raw.close()}
  }
  return starts;
}
function partition(image){
  const labels=new Map();
  return image.map(row=>row.map(v=>{
    if(!labels.has(v))labels.set(v,labels.size);
    return labels.get(v);
  }));
}
function view(b,v){
  const o={available_action_refs:b.availableActionIds.map(i=>'ACTION'+i)};
  const local=inFrame({o,rows:b.frame},v);
  return digest([partition(local.rows),local.o.available_action_refs.slice().sort()]);
}

function verifyActions(row,b,ref){
  let used=0;
  for(const [i,t]of row.intents.entries()){
    if(!t.frame)continue;
    assert(ref,row.code);
    const {right,out,command,anchors}=t.frame;
    assert.deepEqual({right,out,evidence:anchors},ref);
    const s=row.steps[i];
    const m=coordinates(ref,b.frame[0].length,b.frame.length);
    const step=m.project({command}).command;
    const id=Number(step.action_ref.slice(6));
    assert.equal(id,s.action);
    if(id===6)assert.deepEqual(step.data,s.point);
    used++;
  }
  return used;
}

export async function audit(starts,history,control,arm){
  const count=checkReplication(history,control);
  const old=verifyArm(control);
  verifyArm(arm);
  assert.equal(starts.length,count);
  const rows=[];
  for(const [i,row]of arm.rows.entries()){
    const b=starts[i],code=row.code;
    assert.equal(digest(b),row.opening);
    const prior=old.get(code);
    assert.equal(prior.opening,row.opening);
    const ref=reference(scan(b.frame));
    const used=verifyActions(row,b,ref);
    const expected=ref&&view(b,ref),errors=[];
    for(const mode of projections){
      const screen=await project({send:async()=>b},mode).send({type:'load'});
      const projected=reference(scan(screen.frame));
      if(Boolean(ref)!==Boolean(projected)||projected&&expected!==view(screen,projected))errors.push(mode);
    }
    for(const scale of [2,3]){
      const surface=b.frame.flatMap(row=>Array(scale).fill(row.flatMap(x=>Array(scale).fill(x))));
      const predicted=reference(scan(surface));
      if(Boolean(ref)!==Boolean(predicted)||predicted&&
         (String(predicted.right)!==String(ref.right)||String(predicted.out)!==String(ref.out)))
        errors.push('scale'+scale);
    }
    rows.push({code,anchored:!!ref,used,errors,
      ...(ref&&{right:ref.right,out:ref.out,anchors:ref.evidence.length}),
      previous:prior.won,current:row.won,actions:[prior.steps.length,row.steps.length],
      different:prior.physical!==row.physical});
  }
  const codes=f=>rows.filter(f).map(v=>v.code);
  return {count,source:arm.manifest.source,archive:digest(starts),anchors:codes(v=>v.anchored),
    used:sum(rows,r=>r.used),changed:codes(v=>v.different),lost:codes(v=>v.previous>v.current),
    gained:codes(v=>v.previous<v.current),variants:count*projections.length,scaled:count*2,
    errors:sum(rows,v=>v.errors.length),rows};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode]=process.argv.slice(2);
  assert(['--write','--check','--replay'].includes(mode));
  const control=read(evidence+'U177p-control.json.gz').arms[0];
  const history=read(evidence+'U173p-results.json.gz').arms.at(-1);
  const arm=read(evidence+'U177p-results.json.gz').arms.at(-1);
  const f=evidence+'U177p-openings.json.gz',out=evidence+'U177p-anchors.json';
  const samples=mode==='--check'?read(f):await openings(arm.rows);
  const {rows,...report}=await audit(samples,history,control,arm);
  if(mode==='--write'){save(f,samples);save(out,{...report,rows})}
  else assert.equal(digest({...report,rows}),digest(read(out)));
  console.log(report);
}
