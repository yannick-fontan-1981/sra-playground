// One material path is a time-ordered sequence of distinct public outcomes.
// Equal coordinates are not required. A repeated scene after intervening
// change remains a real observation (e.g. reversible contact, lost progress).
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {read,save,digest,sum} from './harness.mjs';
import {capture,checkTrial} from './review-results.mjs';
import {validate,reviewed,trialsFile,comparisons} from './mechanism-tests.mjs';
import {folder,games,checkPair,hash} from './oracle-archive.mjs';
import {pending} from './contrast-depth.mjs';
import {seeds} from './public-lessons.mjs';

export const corrections=folder+'mechanism-revisions.json';
const stable=trace=>trace.frames.slice(trace.prior).map(t=>t[0]);
export const collapse=frames=>frames.filter((x,i)=>!i||x!==frames[i-1]);
export function contrast(trace){
  const base=stable(trace.base),other=stable(trace.other);
  const a=collapse(base),b=collapse(other);
  let common=0;
  while(common<Math.min(a.length,b.length)&&a[common]===b[common])common++;
  const positions=new Set(a);
  return {distinct:common<Math.max(a.length,b.length),common,stops:[base.length-a.length,other.length-b.length],
    novel:new Set(b.filter(v=>!positions.has(v))).size,
    recurring:b.filter((x,i)=>i&&x===b[0]).length,visible:[a.length,b.length]};
}
function obtain(plan,output,privateDir,imagesDir){
  const raw=read(join(output,plan+'.json'));
  raw.traces=raw.rows.map(({probe})=>read(join(privateDir,plan+'-'+probe+'.json.gz')));
  if(imagesDir)for(const [i,r] of raw.rows.entries())if(r.result==='contradicts'){
    raw.traces[i].images=read(join(imagesDir,plan+'-'+r.probe+'.gz')).map(a=>a.frames);
  }
  return raw;
}
export function score(design,records,notes){
  const totals=validate(design),inputs=[],cost=[],incorrect=new Set(),unanswered=new Set();
  assert.deepEqual(Object.keys(records).sort(),Object.keys(design.plans).sort());
  for(const [code,d]of Object.entries(design.plans)){
    const rec=records[code],paid=new Map();
    assert.equal(rec.code,code);
    assert.equal(rec.trace,games[code].traceSHA256);assert.equal(rec.seed,seeds.get(code));
    assert.equal(rec.rows.length,d.probes.length);assert.equal(rec.traces.length,d.probes.length);
    for(const [i,p]of d.probes.entries()){
      const r=rec.rows[i],raw=rec.traces[i],id=code+'/'+(i+1);
      const result=checkPair(r,p,i,id);
      assert.equal(result,r.result);
      const evidence=checkTrial(raw,r,p),detail=contrast(raw);
      const {reference:a,changed:b}=r;
      assert.deepEqual(a.offsets,b.offsets);
      const mark=d.corrections?.filter(t=>t.level<=p.level)??[];
      assert.deepEqual(a.offsets??[],mark.map(({after,...m})=>m));
      if(!paid.has(p.level)){cost.push(a.prior+a.count);paid.set(p.level,a)}
      assert.deepEqual(a,paid.get(p.level));
      cost.push(b.prior+b.count);
      if(result==='contradicts'){
        incorrect.add(id);
        if(notes||raw.images){
          assert.equal(raw.images.length,2);
          assert.deepEqual(raw.images.map(lst=>lst.map(hash)),[stable(raw.base),stable(raw.other)]);
        }
      }else assert(!raw.images);
      if(result==='unavailable')unanswered.add(id);
      inputs.push({id,code,review:p.review,level:p.level,kind:p.kind,
        result,credit:b.credit,delta:b.count-a.count,...evidence,...detail});
    }
  }
  if(notes){
    assert.deepEqual(Object.keys(notes).sort(),[...incorrect,...unanswered].sort());
    for(const note of Object.values(notes)){
      for(const key of ['observation','revision','test'])assert.equal(typeof note[key],'string');
      assert(Object.values(note).every(s=>s.length>=28));
    }
  }
  const reviews=pending(reviewed.rows).map(({code,review,law,strict})=>{
    const rows=inputs.filter(x=>x.code===code&&x.review===review);
    assert(rows.length&&['negative','positive'].includes(strict));
    const newSide=rows.filter(x=>x.result!=='unavailable'&&x.credit===(strict==='negative'));
    const added=newSide.filter(x=>x.distinct);
    const support=added.some(x=>x.novel)?'novel':added.length?'order':newSide.length?'same':'missing';
    return {code,review,law,strict,support,probes:rows.map(x=>x.id),witness:added.map(x=>x.id)};
  });
  const counts=Object.fromEntries(Object.entries(Object.groupBy(reviews,r=>r.support)).map(([k,a])=>[k,a.length]));
  const wins=inputs.filter(q=>q.credit);
  const report={...totals,gestures:sum(cost,x=>x),unavailable:unanswered.size,incorrect:incorrect.size,
    credits:wins.length,changed:wins.filter(t=>t.distinct).length,newImages:wins.filter(t=>t.novel).length,
    shorter:wins.filter(t=>t.delta<0).length,rejoined:wins.filter(t=>t.rejoin&&t.distinct).length,
    counts,unresolved:reviews.filter(t=>!t.witness.length).map(t=>t.code+'/'+t.review)};
  return {source:digest(design),...notes&&{revisions:digest(notes)},report,inputs,reviews,records};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode,output,dir,only,source]=process.argv.slice(2);
  const design=read(mode==='--reproduce'&&source?source:trialsFile);
  if(mode==='--reproduce'){
    const names=only?.split(',')??Object.keys(design.plans);
    let actions=0;
    for(const code of names){
      const cache=new Map();
      const probes=design.plans[code].probes;
      for(const [i,p]of probes.entries()){
        const raw=read(join(output,code+'-'+(i+1)+'.json.gz'));
        const key=digest(raw.base);
        if(!cache.has(key)){
          const [base,other]=await capture(code,raw);
          cache.set(key,base);actions+=raw.base.path.length+raw.other.path.length;
          save(join(dir,code+'-'+(i+1)+'.gz'),[base,other]);
        }else{
          // Capture validates two paths. Reuse a minimal prefix (load only)
          // in its first slot when the full control was already verified.
          const opening={frames:raw.base.frames.slice(0,1),path:[],prior:0};
          const [,other]=await capture(code,{base:opening,other:raw.other});
          actions+=raw.other.path.length;
          save(join(dir,code+'-'+(i+1)+'.gz'),[cache.get(key),other]);
        }
      }
      console.log(code,probes.length,actions);
    }
    process.exit(0);
  }
  const file=mode==='--check'?read(comparisons):undefined;
  assert(['--inspect','--write','--check'].includes(mode));
  const records=output?Object.fromEntries(Object.keys(design.plans).map(k=>[k,obtain(k,output,dir,only)])):file?.records;
  const v=score(design,records,mode==='--inspect'?undefined:read(corrections));
  if(file)assert.equal(digest(file),digest(v));
  else if(mode==='--write')save(comparisons,v);
  console.log(v.report);
}
