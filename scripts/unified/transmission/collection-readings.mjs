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
import {scales,occurrences} from '../../../src/gsa/knowledge/common/occurrence-collections.mjs';
import {session} from '../../../src/gsa/knowledge/common/service-session.mjs';

const path='docs/unified/evidence/';
const examine=fn=>session().call(c=>fn(generation(c,'examiner')));
// Geometry is shared with the receiver. Match every pair of literal
// masks by four rotations at common integer extent, without consulting
// its canonical key, chosen comparison or the teacher's identity.
function patch(s,t){
  const [l,u,r,b]=t.bbox;
  const rows=[];
  for(let y=u;y<=b;y++){
    const line=[];
    for(let x=l;x<=r;x++)line.push(Number(t.members.includes(s.label([x,y])?.i)));
    rows.push(line);
  }
  return {rows,ink:s.all[t.members[0]].color,at:t.bbox};
}
function equal(a,b){
  const h=a.length,p=b.length,w=a[0].length,q=b[0].length;
  if(w*p!==q*h)return false;
  for(let j=0;j<h*p;j++)for(let i=0;i<w*q;i++)
    if(a[Math.floor(j/p)][Math.floor(i/q)]!==b[Math.floor(j/h)][Math.floor(i/w)])return false;
  return true;
}
function changed(a,b){
  let view=b.rows;
  for(let d=0;d<4;d++){
    if(equal(a.rows,view)){
      const outcome=[];
      if(a.ink!==b.ink)outcome.push('colour');
      if(d)outcome.push('orientation');
      if(a.rows.length!==view.length)outcome.push('size');
      return outcome;
    }
    view=view[0].map((_,i)=>view.map(r=>r[i]).reverse());
  }
}
// Independent majority read. The new witness itself must be complete.
function gauge(frame,slots){
  const counts=slots.map(t=>{
    let n=0;
    for(let y=t.y;y<=t.s;y++)for(let x=t.x;x<=t.r;x++)
      n+=Number(frame[y][x]!==t.color);
    return n;
  });
  const active=counts.flatMap((k,i)=>2*k>slots[i].area?[i]:[]);
  return {counts,active};
}
async function inspectRun(r,questions,outer){
  let level,lines,prior;
  const steps=[];
  const proof=await replay(r,(a,b,i,s)=>{
    const scene=scan(a.frame);
    if(level!==s.level){
      lines=examine(g=>scales(scene,g));
      level=s.level;
      prior=null;
    }
    const items=examine(g=>occurrences(scene,lines,g,{outerWitness:outer}));
    // Check identification of nested ink against the containing
    // frame as two separate claims. No past choice determines a mask.
    const masks=items.map(t=>patch(scene,t));
    const matches=[];
    if(prior)for(const [from,prev]of prior.masks.entries())for(const [to,now]of masks.entries()){
      const delta=changed(prev,now);
      if(delta)matches.push({from,to,changed:delta});
    }
    const chosen=items.findIndex(t=>t.p[0]===s.point.x&&t.p[1]===s.point.y);
    assert(chosen>=0);
    if(prior){
      assert.equal(matches.length,1);
      assert.equal(matches[0].to,chosen);
    }else assert.equal(items.length,1);
    const before=gauge(a.frame,lines[0].list);
    const credit=b.levelsCompleted>a.levelsCompleted;
    const after=credit?null:gauge(b.frame,lines[0].list);
    const single=after?.active.filter(k=>!before.active.includes(k));
    if(after){
      assert.equal(after.active.length,before.active.length+1);
      assert.equal(single.length,1);
      assert.equal(after.counts[single[0]],lines[0].list[single[0]].area);
    }else assert.equal(before.active.length+1,lines[0].list.length);
    const row={at:i+1,level,before,after,credit,chosen,items:items.length,box:items[chosen].bbox,
      pairs:(prior?.masks.length??0)*items.length,matches,observable:s.after};
    if(questions){
      const p=questions[i].course;
      assert.equal(before.active.length,p.start);
      assert.equal(p.displayed,items.length);
      assert.deepEqual(p.scope,items[chosen].box);
      if(prior){
        row.sourceAddress=p.sources[0].at;
        row.agreement=String(p.sources[0].at)===String(prior.masks[matches[0].from].at);
        row.role=p.sources[0].selected===(prior.chosen===matches[0].from);
      }
    }else{
      const e=r.events[i],v=e.proof.acquisition.opportunity;
      assert.deepEqual(v.match.retained,matches);
      assert.equal(before.active.length,v.measured);
      assert.deepEqual(v.places,items.map(t=>t.p));
      if(after){
        const receipt=e.review.reads.find(t=>t.relation==='registration');
        assert.equal(receipt.advanced.index,single[0]);
      }
    }
    steps.push(row);
    prior={chosen,masks};
  });
  return {proof,steps};
}
export async function inspect(suffix='b'){
  const outer=suffix==='b';
  const batch=read(path+'U896'+suffix+'-cases.json.gz');
  const {seal,result:r}=batch.items.find(t=>t.arm==='combined'&&t.result.code==='MEMO');
  assert.equal(digest(r),seal);
  const {sources:[{questions}],result}=read(path+'U896a-collections.json.gz');
  const historical=verdict().refs.get('MEMO').r;
  assert.equal(historical.hash,result.reference.hash);
  assert.deepEqual(r.steps,historical.steps.map(({film,images,...same})=>same));
  const student=await inspectRun(r,null,outer),teacher=await inspectRun(historical,questions,outer);
  assert.deepEqual(student.proof,r.proof);
  const conflict=k=>teacher.steps.filter(t=>t[k]===false).map(t=>t.at);
  const mask=conflict('agreement'),role=conflict('role');
  assert.deepEqual(mask,outer?[2,3,4,5,6]:[]);
  assert.deepEqual(role,outer?[3,4,5,6]:[]);
  const pairs=student.steps.reduce((n,s)=>n+s.pairs,0);
  const steps=teacher.steps.map(({sourceAddress,agreement,role,...rest})=>rest);
  assert.deepEqual(steps,student.steps);
  return {seal,student,teacher,mask,role,pairs};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const suffix=process.argv.includes('--inside')?'d':'b';
  const file=path+'U896'+suffix+'-observations.json.gz';
  const answers=await inspect(suffix);
  if(process.argv.includes('--write')){assert(!existsSync(file));save(file,answers)}
  assert.deepEqual(answers,read(file));
  console.log(answers.seal,answers.pairs,answers.mask,answers.role);
}
