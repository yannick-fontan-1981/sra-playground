// Examiner. Rebuild measurements from the committed public commands,
// without supplying the projection, controller or teacher to any learner.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,read,save} from '../harness.mjs';
import {verdict} from '../historical-verdict.mjs';
import {replay} from '../replay.mjs';
import {scan} from '../../../src/gsa/factors/scene.mjs';
import {generation} from '../../../src/gsa/knowledge/common/generation.mjs';
import {reference,gaugesAt} from '../../../src/gsa/knowledge/common/gauged-fields.mjs';
import {session} from '../../../src/gsa/knowledge/common/service-session.mjs';

const path='docs/unified/evidence/';
const file=path+'U893b-observations.json.gz';
const examine=fn=>session().call(c=>fn(generation(c,'examiner')));
const at=(s,ref)=>examine(g=>gaugesAt(s,ref,g));
function recount(frame,points){
  return points.map(([x,y,t])=>Number(frame[y][x]===t)).reduce((a,b)=>a+b,0);
}
function spot(v,ref,frame){
  const {center:[x,y]}=ref.sites.find(s=>s.i===v.body);
  assert.equal(frame[y][x],v.tone);
  assert.equal(recount(frame,ref.clock),v.left);
  assert.equal(recount(frame,ref.reserve),v.stock);
  return {center:[x,y],site:v.body,time:v.left,reserve:v.stock,mode:v.tone};
}

async function inspectRun(r,questions){
  let level,ref,opening;
  const steps=[];
  const proof=await replay(r,(a,b,i,s)=>{
    const scene=scan(a.frame);
    if(level!==s.level){
      ref=examine(g=>reference(scene,g));
      level=s.level;
      opening=digest(a.frame);
    }
    const before=spot(at(scene,ref),ref,a.frame);
    const credit=b.levelsCompleted>a.levelsCompleted;
    const after=credit?null:spot(at(scan(b.frame),ref),ref,b.frame);
    const restored=!credit&&digest(b.frame)===opening;
    const row={at:i+1,level,before,after,restored,credit};
    if(questions){
      const p=questions[i]?.inference;
      if(!p){assert.equal(s.action,'undo');assert(restored)}
      else{
        assert.deepEqual([before.time,before.reserve,before.mode],[p.remaining,p.reserve,p.mode]);
        assert.equal(p.route[0],s.action);
        if(after)assert.equal(before.time-after.time,1);
      }
    }else{
      const e=r.events[i],f=e.applied.forecasts.find(t=>t.expected?.law?.duration);
      const p=f.expected,a=e.proof.acquisition,q=e.review.reads.find(t=>t.relation==='registration');
      assert.deepEqual([p.now,p.reserve,p.counter],[before.site,before.reserve,before.time-1]);
      assert.equal(p.completion,credit);
      assert.equal(a.signals.tone,before.mode);
      if(after){
        assert.deepEqual([after.time,after.reserve,after.site,restored],
          [q.remaining,q.stock,q.position,q.restart]);
        assert.equal(q.same,after.mode===before.mode);
        const dx=after.center[0]-before.center[0],dy=after.center[1]-before.center[1];
        row.travel=(Math.abs(dx)+Math.abs(dy))/ref.scale;
        row.checks={position:after.site===p.expected,clock:after.time===p.counter,stock:after.reserve===p.reserve};
        if(q.measurable)assert(q.range>=row.travel&&q.held&&q.same);
      }
    }
    steps.push(row);
  });
  return {proof,steps};
}
export async function inspect(){
  const batch=read(path+'U893b-cases.json.gz');
  const {seal,result:r}=batch.items.find(t=>t.arm==='combined'&&t.result.code==='FITE');
  assert.equal(digest(r),seal);
  const {sources:[{questions}],result}=read(path+'U893a-durations.json.gz');
  const historical=verdict().refs.get('FITE').r;
  assert.equal(historical.hash,result.reference.hash);
  const student=await inspectRun(r),teacher=await inspectRun(historical,questions);
  assert.deepEqual(student.proof,r.proof);
  assert.equal(student.steps.filter(t=>t.restored).length,1);
  assert.equal(teacher.steps.filter(t=>t.restored).length,2);
  const measured=student.steps.filter(t=>t.after);
  const correct=key=>measured.filter(t=>t.checks[key]).length;
  const joint=measured.filter(t=>Object.values(t.checks).every(Boolean)).length;
  return {seal,student,teacher,n:measured.length,joint,
    position:correct('position'),clock:correct('clock'),stock:correct('stock')};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const answers=await inspect();
  if(process.argv.includes('--write')){assert(!existsSync(file));save(file,answers)}
  assert.deepEqual(answers,read(file));
  console.log(answers.seal,answers.n,answers.position,answers.clock,answers.stock,answers.joint);
}
