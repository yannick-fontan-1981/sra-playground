// Frozen before execution in f0675295e. These are guided, prospective
// perturbations of known controls. The blind pilot has no access to them.
import assert from 'node:assert/strict';
import {read,save,digest} from './harness.mjs';
import {compileWorld,simulate,revise} from '../../src/gsa/possible-world.mjs';

const dir='docs/unified/distillation/';
const design=read(dir+'prospective.json');
const output=dir+'prospective-results.json';
const [a,b]=process.argv.slice(2);
const writing=!!(a&&b);
const records=writing?{}:read(output).records;
const misses=[];
let total=0,matched=0,positive=0,negative=0,cost=0,other=0;
for(const [code,{spec,contrast,probes}] of Object.entries(design.plans)){
  if(writing){
    assert.notEqual(a,b);
    const first=read(a+'/'+code+'.json'),second=read(b+'/'+code+'.json');
    assert.deepEqual(first,second);
    records[code]=first;
  }
  const record=records[code],d=read(dir+'cases/'+code+'.json');
  assert.equal(record.code,code);
  assert.equal(record.rows.length,probes.length);
  for(const [i,p] of probes.entries()){
    const t=record.rows[i],id=code+'/'+(i+1);
    assert(!d.probes.some(h=>h.level===p.level&&digest(h.edits)===digest(p.edits)),id+' duplicate intervention');
    assert(t.probe===i+1&&t.design===digest(p)&&t.reference.credit&&t.result!=='unavailable');
    const actions=p.path.split(' ');
    assert.equal(simulate(compileWorld(spec),actions).satisfied,p.predict);
    assert.equal(simulate(compileWorld(revise(spec,contrast)),actions).satisfied,p.rival);
    const result=t.changed.credit;
    assert.equal(t.result,p.predict===result?'agrees':'contradicts');
    other+=Number(result===p.rival);
    total++;cost+=t.changed.count;
    if(p.predict===result){
      matched++;
      if(result)positive++;else negative++;
    }else misses.push(id);
  }
}
const summary={games:Object.keys(records).length,total,matched,positive,negative,other,cost,misses};
const report={frozen:'f0675295e63a161b5f060a80486d4eac1b89feeb',design:digest(design),summary,records};
if(writing)save(output,report);
else assert.deepEqual(read(output),report);
console.log(summary);
