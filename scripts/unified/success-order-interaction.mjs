// Full factorial control of re-registration and effects that are
// individually useful only after a subsequent operation.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,evidence,digest,check} from './harness.mjs';
import {inspect} from './panel.mjs';
import {interaction} from './factored-results.mjs';

const base=evidence+'U213p-',order=['observationlinkindirectorder','indirectorder','observationlink','']
  .map(t=>'counted-factoredallchannels'+(t?'without'+t:''));
function pack(root){
  return order.map(policy=>{
    const dir=join(root,'native',policy);
    const {manifest,rows}=read(join(dir,'panel.json.gz'));
    const {runs}=read(join(dir,'checked.json.gz'));
    assert.equal(rows.length,1);
    const actual=read(join(dir,'LS19.json.gz'));
    assert.deepEqual(inspect(actual,manifest),rows[0]);
    return {manifest,rows,runs,memory:actual.receipt.memoryDigest};
  });
}
export function orderEffect(data=read(base+'contrast.json.gz')){
  const first=data[0];
  assert(first.memory&&first.manifest.source);
  assert.deepEqual(data.map(a=>a.manifest.policy),order);
  for(const a of data){
    const [t]=a.rows;
    assert.equal(a.memory,first.memory);
    assert.equal(a.manifest.source,first.manifest.source);
    check(t);
    assert.equal(a.runs[0].hash,t.hash);
    assert.equal(a.runs[0].count,t.steps.length);
    assert.equal(a.runs[0].won,t.won);
  }
  return {source:first.manifest.source,chain:digest(data),cpuUs:data.map(t=>t.rows[0].cpuUs),
    ...interaction(...data)};
}
if(import.meta.main){
  const [op,root]=process.argv.slice(2),write=op==='--write';
  const data=write?pack(root):read(base+'contrast.json.gz');
  const result=orderEffect(data);
  if(write){
    save(base+'contrast.json.gz',data);save(base+'contrast.json',result);
  }else assert.deepEqual(result,read(base+'contrast.json'));
  console.log(result.source,result.perGame.map(x=>[x.code,x.actions,x.interaction]));
}
