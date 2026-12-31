// Every diagnostic arm starts again from the native opening. Some of its
// commands are forced. No score here can be added to the development total.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {check,digest,read,save,game,sum} from './harness.mjs';
import {openCode} from './discovery-roster.mjs';
import {comparable,profiles} from './handover-probe.mjs';
import {file as rescueFile,validate as validateBasis} from './rescue-verdict.mjs';
import {divergence} from './reconstruction-verdict.mjs';

export const file='docs/unified/evidence/U731b-handover.json.gz';
const origin='690bb050d5e6c1ef895c31663c4361c90d9fc3e2';
const entry=x=>x.action===6?{type:'action',actionId:6,data:x.point}:
  Number.isInteger(x.action)?{type:'action',actionId:x.action}:{type:x.action};
function contrast(l,r){
  const d=divergence(l,r);
  if(!d)return {diff:null};
  assert.equal(l.count,r.count);
  const j=d.at-1;
  return {diff:d.at,within:d.at-l.count,prior:d.prior,
    left:entry(l.steps[j]),right:entry(r.steps[j]),loss:r.won-l.won};
}
export function validate(t){
  assert.equal(t.source,origin);assert.deepEqual(t.profiles,profiles);
  const f=read(rescueFile);validateBasis(f);
  const h=read('docs/unified/evidence/U722b-intact.json.gz').run.records;
  assert.equal(t.basis,digest(f));
  const allowed=f.items.map(({result:r})=>[r,h.find(x=>x.code===r.code)]).filter(([u,v])=>comparable(u,v));
  assert.equal(allowed.length,t.results.length);
  return t.results.map(({code,slot,matrix:m},i)=>{
    openCode(code);
    const [cold,prior]=allowed[i];
    assert.equal(code,cold.code);assert.deepEqual(slot,comparable(cold,prior));
    assert.deepEqual(Object.keys(m).sort(),Object.keys(profiles).sort());
    assert.equal(m.original.hash,prior.hash);
    assert.equal(m.cold.hash,cold.hash);
    const rows={};
    for(const [name,r]of Object.entries(m)){
      const p=profiles[name],base=p.path==='original'?prior:cold;
      assert.equal(r.code,code);check(r);
      assert.deepEqual(r.settings,p);
      assert.equal(r.offset,p.full?0:slot.won);
      assert.equal(r.count,p.path==='original'?slot.m:slot.n);
      assert.equal(r.learn,p.feed==='all'?slot.m:slot[p.feed]??0);
      assert.equal(r.proof.hash,r.hash);assert.equal(r.proof.count,r.steps.length);
      assert.equal(r.proof.won,r.won);
      assert.equal(r.additional,r.won-slot.won);assert.equal(r.suffix,r.steps.length-r.count);
      assert.equal(r.steps[r.count-1].after,slot.opening);
      assert.equal(r.notes.length,r.learn+r.suffix);
      for(let j=0;j<r.count;j++){
        assert.equal(r.steps[j].after,base.steps[j].after);
        assert.deepEqual(entry(r.steps[j]),entry(base.steps[j]));
      }
      for(const [j,x]of r.notes.entries()){
        const k=j<r.learn?j:j+r.count-r.learn;
        assert.equal(x.at,k+1);assert.deepEqual(x.request,entry(r.steps[k]));
      }
      assert.deepEqual(r.first,r.notes[r.learn]);
      assert.equal(r.first.left,game.get(code).budgets[slot.won]);
      rows[name]={learn:r.learn,first:r.first.request,additional:r.additional,suffix:r.suffix,
        hash:r.hash,confirmed:r.proof.reached.slice(slot.won),workerMs:Math.round(r.stats.time)};
    }
    const x=Object.values(m),a=m.forget,b=m.onlylaws,c=m.onlylandmarks,d=m.bothfacts;
    const joint={interaction:d.additional-b.additional-c.additional+a.additional,
      unique:Math.max(0,d.additional-Math.max(a.additional,b.additional,c.additional))};
    const contrasts={};
    for(const [l,r]of [['cold','level'],['cold','number'],['cold','revision'],['cold','both'],
      ['cold','onlylandmarks'],['onlylaws','bothfacts'],['onlylandmarks','bothfacts'],
      ['level','omitlandmarks'],['level','omitlaws'],['matched','level'],
      ['level','bothfacts'],['forget','cold']])contrasts[l+'/'+r]=contrast(m[l],m[r]);
    return {code,rows,contrasts,joint,checks:x.length,executed:sum(x,r=>r.steps.length),
      forced:sum(x,r=>r.count),learned:sum(x,r=>r.learn),tail:sum(x,r=>r.suffix),
      maxKiB:Math.max(...x.map(r=>r.stats.peakKiB)),
      workerCpuMs:Math.round(sum(x,r=>r.stats.cpu.user+r.stats.cpu.system)/1000),
      workerMs:Math.round(sum(x,r=>r.stats.time))};
  });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [output=file,raw]=process.argv.slice(2);
  if(raw)assert(!existsSync(output));
  const data=read(raw||output),stats=validate(data);
  if(raw)save(output,{...data,stats});
  assert.deepEqual(read(output).stats,stats);
  for(const t of stats){
    console.log(t.code,t.checks,t.executed,t.forced,t.learned,t.tail,t.joint);
    for(const [k,v]of Object.entries(t.contrasts))console.log(k,v.diff,v.within,v.loss);
  }
}
