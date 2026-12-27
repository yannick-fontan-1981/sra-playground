// Targeted follow-up to authored tests, independent of the offline ranking
// challenge. Never substitute a favourable pair from the larger panel.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {read,evidence,digest} from './harness.mjs';
import {teaching,command,variant,folder,loadTape} from './oracle-archive.mjs';

export const challenge=folder+'challenges.json';
const data=read(evidence+'U169-contrasts.json.gz');
const plans=read(evidence+'U172-design.json.gz').plans;
const others=[read(folder+'contrasts.json'),read(evidence+'U170-design.json.gz'),{plans}];
const want=code=>data.summary[code].score.flatMap((v,i)=>v.credit===0||v.credit===v.n?[i+1]:[]);
const equal=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
export function category(a,b){
  assert(!equal(a,b));
  if(a.length!==b.length)return a.length<b.length?'longer':'shorter';
  const paired=a.map((v,i)=>[v,b[i]]).filter(([u,v])=>!equal(u,v));
  if(paired.every(([u,v])=>Array.isArray(u)&&Array.isArray(v)&&u.every((x,i)=>Math.abs(x-v[i])<=3)))
    return 'aim';
  const signature=q=>q.map(v=>JSON.stringify(v)).sort();
  if(equal(signature(a),signature(b)))return 'reorder';
  return 'substitute';
}
export function validate(d,cache){
  const codes=Object.keys(data.summary).filter(c=>want(c).length).sort();
  assert.equal(d.protocol,'declared-review');
  assert.equal(d.previous,digest(data.summary));
  assert.deepEqual(Object.keys(d.plans),codes);
  const totals={games:codes.length,reviews:0,tested:0,tests:0,levels:0,approval:0,kinds:{}};
  for(const [code,plan]of Object.entries(d.plans)){
    const target=want(code),old=plans[code],lesson=teaching(code);
    assert.deepEqual(plan.corrections,old.corrections);
    assert.deepEqual(plan.repairs,old.repairs);
    assert.equal(plan.dossier,digest(lesson));
    const {probes}=plan;
    const seen=new Set();
    let reference;
    if(cache){
      const tape=loadTape(cache,code),paths=new Map();
      reference=level=>{
        if(paths.has(level))return paths.get(level);
        const original=tape[level-1];
        const result=original.won?original.steps.map(command):plan.repairs.find(p=>p.level===level).control;
        paths.set(level,result);return result;
      };
      for(const p of [lesson,...others.map(d=>d.plans[code])].flatMap(t=>t?.probes??[])){
        const {level}=p;
        seen.add(digest([level,variant(p.control??reference(level),p.edits)]));
      }
    }
    assert.deepEqual([...new Set(probes.map(p=>p.review))].sort((a,b)=>a-b),target);
    totals.reviews+=target.length;
    totals.levels+=new Set(probes.map(p=>p.level)).size;
    for(const p of probes){
      const {review,level,edits,predict,why,kind}=p;
      assert(lesson.reviews[review-1].levels.includes(level));
      assert.equal(typeof predict,'boolean');assert(why.length>=38);
      assert(['aim','longer','shorter','reorder','substitute'].includes(kind));
      if(cache){
        const path=reference(level),b=variant(path,edits);
        if(p.control)assert.deepEqual(p.control,path);
        const at=edits[0][0]-1;
        assert(!equal(path[at],b[at])&&at<path.length,code+' prefix');
        assert.equal(category(path,b),kind);
        assert.equal(digest([level,b]),p.changed);
      }
      assert(!seen.has(p.changed),code+' duplicate');seen.add(p.changed);
      totals.tests++;totals.approval+=+predict;
      totals.kinds[kind]=(totals.kinds[kind]??0)+1;
    }
    for(const j of target){
      const offers=probes.filter(t=>t.review===j);
      assert(offers.some(t=>t.predict===(data.summary[code].score[j-1].credit===0)));
      if(offers.some(t=>t.kind!=='aim'))totals.tested++;
    }
  }
  return totals;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const d=read(challenge);
  console.log(digest(d),validate(d,process.argv[2]));
}
