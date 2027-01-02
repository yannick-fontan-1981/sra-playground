// Independent post-run examination of both trajectories. No feedback
// or calibration is sent to the isolated student.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,read,save} from '../harness.mjs';
import {verdict} from '../historical-verdict.mjs';
import {replay} from '../replay.mjs';
import {scan,contains} from '../../../src/gsa/factors/scene.mjs';
import {generation} from '../../../src/gsa/knowledge/common/generation.mjs';
import {collections,locate} from '../../../src/gsa/knowledge/common/scoped-references.mjs';
import {session} from '../../../src/gsa/knowledge/common/service-session.mjs';

const path='docs/unified/evidence/';
const file=path+'U891b-observations.json.gz';
const examine=fn=>session().call(c=>fn(generation(c,'examiner')));
const marks=(a,b)=>a.flatMap((r,y)=>Array.from(r).flatMap((v,x)=>b[y][x]===v?[]:[[x,y,v,b[y][x]]]));
function checkBox([x,y,u,v],before,after,points,id){
  assert(x<u&&y<v);
  assert.deepEqual(points.flatMap((p,i)=>contains([x,y,u,v],p)?[i]:[]),[id]);
  const colors=new Set();
  let changed=0,n=0;
  for(let a=x;a<=u;a++)for(let b=y;b<=v;b++){
    if(a!==x&&a!==u&&b!==y&&b!==v)continue;
    colors.add(after[b][a]);
    if(before[b][a]!==after[b][a])changed++;
    n++;
  }
  assert.equal(colors.size,1);
  assert(changed>0);
  return {n,changed};
}

async function teacher(){
  const {sources:[{questions}],result}=read(path+'U891a-addresses.json.gz');
  const row=verdict().refs.get('DICO').r;
  assert.equal(row.hash,result.reference.hash);
  const cases=[],classes=new Map();
  let level,root;
  const proof=await replay(row,(a,b,i,s)=>{
    const scene=scan(a.frame);
    if(s.level!==level){
      level=s.level;
      root=examine(g=>collections(scene,a.availableActionIds,g));
    }
    const r=questions[i].inference;
    const parts=examine(g=>locate(scene,root,g));
    assert.deepEqual(parts,r.partition);
    const j=parts.findIndex(t=>digest(t)===digest(r.query));
    assert(j>=0);
    const channel=r.phase==='refine'?root.outlined:root.filled;
    assert.deepEqual(channel[j],[s.point.x,s.point.y]);
    const at=i+1,p={at,level,operation:r.phase,population:root.points.length,scope:r.query.length};
    if(r.phase==='intervene'&&a.levelsCompleted===b.levelsCompleted){
      const delta=marks(a.frame,b.frame);
      assert.equal(delta.length,4);
      assert(root.points.every(([x,y])=>a.frame[y][x]===b.frame[y][x]));
      const key=digest(delta);
      const keep=questions[at].inference.candidates;
      const inside=keep.every(n=>r.query.includes(n));
      assert(inside||keep.every(n=>!r.query.includes(n)));
      if(!classes.has(key))classes.set(key,{key,inside:[],outside:[]});
      classes.get(key)[inside?'inside':'outside'].push(at);
      p.delta=key;
    }
    cases.push(p);
  });
  const conflicting=[...classes.values()].filter(t=>t.inside.length&&t.outside.length);
  const errors=conflicting.reduce((n,t)=>n+Math.min(t.inside.length,t.outside.length),0);
  assert.equal(errors,6);
  return {proof,cases,conflicting,errors};
}

export async function inspect(){
  const batch=read(path+'U891b-cases.json.gz');
  const {seal,result:r}=batch.items.find(t=>t.arm==='combined'&&t.result.code==='DICO');
  assert.equal(digest(r),seal);
  let level,root;
  const reports=[];
  const proof=await replay(r,(a,b,i,s)=>{
    if(s.level!==level){
      level=s.level;
      root=examine(g=>collections(scan(a.frame),a.availableActionIds,g));
    }
    const event=r.events[i];
    const q=event.review.reads.find(t=>t.relation==='registration');
    const p=event.applied.forecasts.find(t=>t.expected?.action)?.expected;
    const item={at:i+1,level,operation:p.action,delivery:q.revision??null,
      credit:b.levelsCompleted>a.levelsCompleted};
    if(!item.credit){
      const delta=marks(a.frame,b.frame);
      item.changed=delta.length;
      assert.equal(q.moved.length,0);
      assert(root.points.every(([x,y])=>a.frame[y][x]===b.frame[y][x]));
      if(q.frame){
        assert(p.envelope&&p.subset.length===1);
        assert.deepEqual(root.points[p.subset[0]],[s.point.x,s.point.y]);
        item.contour=checkBox(q.frame.box,a.frame,b.frame,root.points,p.subset[0]);
      }
      if(p.action==='restrict'){
        const next=examine(g=>locate(scan(b.frame),root,g));
        assert.deepEqual(new Set(next.flat()),new Set(p.subset));
      }
    }
    reports.push(item);
  });
  assert.deepEqual(proof,r.proof);
  assert.equal(reports.filter(t=>t.contour).length,10);
  return {seal,proof,reports,teacher:await teacher()};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const answers=await inspect();
  if(process.argv.includes('--write')){assert(!existsSync(file));save(file,answers)}
  assert.deepEqual(answers,read(file));
  console.log(answers.seal,answers.proof.won,answers.reports.length,
    answers.teacher.cases.length,answers.teacher.conflicting.length,answers.teacher.errors);
}
