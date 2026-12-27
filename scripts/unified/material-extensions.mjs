// Append the two preregistered waves to the frozen audit. Neither a
// shortened prefix nor a repeated public packet supplies a second path.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {writeFileSync,readFileSync} from 'node:fs';
import {evidence,read,save,digest,check} from './harness.mjs';
import {folder,hash,checkPair,games,variant} from './oracle-archive.mjs';
import {checkTrial} from './review-results.mjs';
import {substantial} from './contrast-depth.mjs';
import {qualify} from './material-evidence.mjs';
import {seeds} from './public-lessons.mjs';

const path=evidence+'U176e-branches';
const original=read(evidence+'U176c-material.json.gz');
const designs={d:read(folder+'material-branch.json'),e:read(folder+'material-followup.json')};
const notes=read(folder+'material-revisions.json');
const pilot=read(evidence+'U173p-results.json.gz').arms.at(-1);
const id=(a,b)=>a+'/'+b;
const visible=t=>t.frames.slice(t.prior).map(q=>q[0]);
const count=(a,f)=>a.filter(f).length;
const status=a=>a.some(t=>t.credit)?a.every(t=>t.credit)?'positive':'mixed':a.length?'negative':'none';
function capture(dir){
  const stages={};
  for(const [w,d]of Object.entries(designs)){
    const logs=stages[w]={};
    for(const k of Object.keys(d.plans)){
      const r=logs[k]=read(join(dir,'cx176'+w,k+'.json'));
      r.traces=r.rows.map(t=>{
        const key=k+'-'+t.probe;
        const data=read(join(dir,'cx176'+w+'-private',key+'.json.gz'));
        const films=read(join(dir,'branches176'+w,key+'.gz'));
        for(const [i,z]of [data.base,data.other].entries()){
          assert.deepEqual(films[i].steps,z.path.slice(z.prior));
          assert.deepEqual(films[i].frames.map(hash),visible(z));
        }
        data.images=films.map(q=>q.frames);
        return data;
      });
    }
  }
  return stages;
}
export function summarize(probes){
  return original.summary.map(({code,review,law})=>{
    const a=probes.filter(t=>t.code===code&&t.review===review&&(substantial(t)||t.kind==='feedback'));
    const branches=a.filter(t=>t.material);
    return {code,review,law,visible:status(a.filter(t=>t.distinct)),material:status(branches),
      novel:status(branches.filter(t=>t.novel)),witnesses:branches.map(t=>[t.wave,t.probe,+t.credit].join('/')).join(' ')};
  });
}
export function evaluate(stages){
  assert.equal(designs.d.source,digest(original.summary));
  assert.equal(designs.e.source,digest(designs.d));
  const probes=original.probes.slice(),seen=new Set(),incorrect=[],series=[];
  let wave=6;
  let summary=summarize(probes);
  for(const [i,t]of summary.entries())for(const k of ['visible','material','novel','witnesses'])
    assert.equal(t[k],original.summary[i][k]);
  for(const [w,d]of Object.entries(designs)){
    const pending=summary.filter(t=>t.material!=='mixed');
    const asked=new Set(),rows=[];
    let cost=0;
    assert.deepEqual(Object.keys(d.plans),Object.keys(stages[w]));
    for(const [code,plan]of Object.entries(d.plans)){
      const rec=stages[w][code],paid=new Set();
      assert.equal(rec.trace,games[code].traceSHA256);
      assert.equal(rec.seed,seeds.get(code));assert.equal(rec.code,code);
      assert.equal(rec.rows.length,plan.probes.length);
      assert.equal(rec.traces.length,plan.probes.length);
      const source=read(folder+'cases/'+code+'.json');
      for(const [i,p]of plan.probes.entries()){
        const name=w+'/'+id(code,i+1),row=rec.rows[i],raw=rec.traces[i];
        const {level,review}=p;
        assert(source.reviews[review-1].levels.includes(level));
        assert(pending.some(t=>t.code===code&&t.review===review));
        assert(substantial(p)&&typeof p.why==='string'&&p.why.length>32);
        const key=code+'/'+p.changed;
        assert(!seen.has(key));seen.add(key);
        asked.add(id(code,review));
        const verdict=checkPair(row,p,i,name);
        assert.equal(verdict,row.result);
        assert.notEqual(verdict,'unavailable');
        const delta=checkTrial(raw,row,p);
        const {base,other,images}=raw;
        assert.deepEqual(images.map(t=>t.map(hash)),[visible(base),visible(other)]);
        if(!paid.has(base.trajectory)){cost+=base.path.length;paid.add(base.trajectory)}
        cost+=other.path.length;
        if(p.control)assert.deepEqual(base.path.slice(base.prior),p.control);
        const proposed=variant(base.path.slice(base.prior),p.edits);
        if(p.autonomous){
          const r=check(pilot.rows.find(q=>q.code===code));
          assert.equal(r.hash,p.autonomous);assert.equal(r.seed,rec.seed);assert(r.won>=level);
          assert.deepEqual(r.steps.filter(v=>v.level===level).map(v=>v.action===6?[v.point.x,v.point.y]:v.action),proposed);
        }
        if(verdict==='contradicts'){
          incorrect.push(name);
          for(const k of ['observation','revision','test'])assert(notes[name][k].length>=40);
        }
        const q=qualify(visible(base),visible(other),other.credit);
        const t={code,review,level,wave,probe:i+1,credit:other.credit,kind:p.kind,verdict,
          basis:p.autonomous?'pilot':p.from??'proposal',...delta,...q};
        probes.push(t);rows.push(t);
      }
    }
    summary=summarize(probes);
    const gaps=summary.filter(t=>t.material!=='mixed').map(t=>id(t.code,t.review));
    series.push({w,source:digest(d),cost,cases:asked.size,games:Object.keys(d.plans).length,
      n:rows.length,correct:count(rows,t=>t.verdict==='agrees'),credits:count(rows,t=>t.credit),
      prior:count(rows,t=>t.basis!=='proposal'),newCorrect:count(rows,t=>t.basis==='proposal'&&t.verdict==='agrees'),
      distinct:count(rows,t=>t.distinct),material:count(rows,t=>t.material),
      novel:count(rows,t=>t.novel),gaps});
    wave++;
  }
  assert.deepEqual(incorrect.sort(),Object.keys(notes).sort());
  const mixed=k=>count(summary,t=>t[k]==='mixed');
  const report={n:probes.length,reviews:summary.length,visible:mixed('visible'),material:mixed('material'),novel:mixed('novel'),series};
  return {source:digest(original),revisions:digest(notes),stages,report,summary,probes:probes.slice(original.probes.length)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode,dir]=process.argv.slice(2);
  assert(['--write','--check'].includes(mode));
  const kept=mode==='--check'?read(path+'.json.gz'):undefined;
  const r=evaluate(dir?capture(dir):kept.stages);
  const keys=Object.keys(r.summary[0]);
  const csv=[keys.join(','),...r.summary.map(t=>keys.map(k=>t[k]).join(','))].join('\n')+'\n';
  if(kept){
    assert.equal(digest(kept),digest(r));
    assert.equal(csv,readFileSync(path+'.csv','utf8').replaceAll('\r\n','\n'));
  }else{
    save(path+'.json.gz',r);writeFileSync(path+'.csv',csv);
  }
  console.log(r.report,r.report.series.at(-1).gaps);
}
