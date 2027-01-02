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
import {locate} from '../../../src/gsa/knowledge/common/ordered-views.mjs';
import {session} from '../../../src/gsa/knowledge/common/service-session.mjs';

const path='docs/unified/evidence/';
const file=path+'U895b-observations.json.gz';
const examine=fn=>session().call(c=>fn(generation(c,'examiner')));
// Count the differences for every alignment in the public field.
// Only the geometry of the opening uses the student's perception.
// In particular the reverse occurrence index is not consulted.
function check(frame,{field:f,sample:b,slots}){
  const values=slots.map(([x,y])=>frame[y][x]);
  const selected=values.flatMap((v,i)=>values.filter(w=>w===v).length===1?[i]:[]);
  assert.equal(selected.length,1);
  const exact=[],diff=[];
  let pixels=0;
  for(let j=f.y;j<=f.y+f.h-b.h;j++)for(let i=f.x;i<=f.x+f.w-b.w;i++){
    let distance=0;
    for(let y=0;y<b.h;y++)for(let x=0;x<b.w;x++){
      distance+=Number(frame[j+y][i+x]!==frame[b.y+y][b.x+x]);pixels++;
    }
    if(!distance)exact.push([i+Math.floor((b.w-1)/2),j+Math.floor((b.h-1)/2)]);
    else diff.push(distance);
  }
  return {position:selected[0],exact,pixels,margin:Math.min(...diff),sites:exact.length+diff.length};
}
async function inspectRun(r,questions){
  let level,ref;
  const steps=[];
  const proof=await replay(r,(a,b,i,s)=>{
    const scene=scan(a.frame);
    if(level!==s.level){
      ref=examine(g=>locate(scene,g));
      assert(ref);
      level=s.level;
    }
    const before=check(a.frame,ref);
    const credit=b.levelsCompleted>a.levelsCompleted;
    const after=credit?null:check(b.frame,ref);
    const restored=!credit&&digest(b.frame)===digest(a.frame);
    const row={at:i+1,level,before,after,restored,credit};
    if(!credit){
      const f=ref.sample;
      for(let y=f.y;y<f.y+f.h;y++)for(let x=f.x;x<f.x+f.w;x++)
        assert.equal(a.frame[y][x],b.frame[y][x]);
    }
    if(credit)assert.deepEqual(before.exact,[[s.point.x,s.point.y]]);
    if(questions){
      const t=questions[i].course;
      if(t.mode==='observe'){
        assert(restored);
        assert.equal(s.images,questions[i+1].course.seen+1);
        row.images=s.images;
      }else if(t.mode==='recall'){
        assert.deepEqual(after.exact,[[r.steps[i+1].point.x,r.steps[i+1].point.y]]);
        assert.equal(after.position,t.identity.coordinates[0][0]);
      }else assert(credit);
    }else{
      const e=r.events[i],f=e.applied.forecasts.find(t=>t.expected?.comparison);
      const p=f.expected,q=e.review.reads.find(t=>t.relation==='registration');
      assert.equal(before.position,p.index);
      assert.deepEqual(before.exact,p.comparison.locations);
      assert.equal(p.finish,credit);
      row.examined=p.comparison.examined;
      if(after){
        assert.equal(after.position,q.observed);
        assert.equal(p.address,after.position);
        assert.deepEqual(ref.slots[p.address],[s.point.x,s.point.y]);
        assert(!restored&&q.shifted&&q.status==='confirmed');
      }
    }
    steps.push(row);
  });
  return {proof,steps};
}
export async function inspect(){
  const batch=read(path+'U895b-cases.json.gz');
  const {seal,result:r}=batch.items.find(t=>t.arm==='combined'&&t.result.code==='REWI');
  assert.equal(digest(r),seal);
  const {sources:[{questions}],result}=read(path+'U895a-views.json.gz');
  const historical=verdict().refs.get('REWI').r;
  assert.equal(historical.hash,result.reference.hash);
  const student=await inspectRun(r),teacher=await inspectRun(historical,questions);
  assert.deepEqual(student.proof,r.proof);
  assert.equal(student.steps.filter(t=>t.restored).length,0);
  assert.equal(teacher.steps.filter(t=>t.restored).length,6);
  const terminal=v=>v.steps.filter(t=>t.credit).map(t=>[t.before.position,t.before.exact]);
  assert.deepEqual(terminal(student),terminal(teacher));
  const sum=f=>student.steps.reduce((n,s)=>n+f(s),0);
  const sites=sum(t=>t.before.sites),pixels=sum(t=>t.before.pixels),examined=sum(t=>t.examined);
  const close=student.steps.filter(t=>t.before.margin===1).map(t=>t.at);
  return {seal,student,teacher,sites,pixels,examined,close};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const answers=await inspect();
  if(process.argv.includes('--write')){assert(!existsSync(file));save(file,answers)}
  assert.deepEqual(answers,read(file));
  console.log(answers.seal,answers.sites,answers.pixels,answers.examined,answers.close);
}
