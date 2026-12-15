import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { same } from '../../../../src/sic/access-terrain.ts';
import { learnPoints } from '../../../../src/sic/algebra/point-procedures.ts';
import { costs, reader } from './reader.mjs';

const [six,second,third,fresh]=process.argv.slice(2);
const protocol=JSON.parse(readFileSync(new URL('protocol.json',import.meta.url)));
const training=[],seen=new Set();
function replay(folder,code,model) {
  const file=join(folder,code);
  const run=JSON.parse(readFileSync(file));
  const rows=readFileSync(file+'.public','utf8').trim().split(/\r?\n/).map(s=>JSON.parse(s));
  assert.equal(run.code,code);
  assert.equal(rows.length,run.authority);
  assert.equal(rows.length,run.actions);
  assert.equal(rows[0].before.level,1);
  const cost=costs();
  const stats={eligible:0,missing:0,known:0,abstain:0,hits:0,wrong:0,moving:0,beyondCopy:0,extra:0,regressions:0};
  const reference={hits:0,wrong:0,abstain:0};
  const errors=[];
  let source,witness,gain;
  const observer=reader(model,cost,({inputs,output,procedure,baseline})=>{
    stats.eligible++;
    if(!output){stats.missing++;return;}
    const key=JSON.stringify(inputs);
    if(!model){
      seen.add(key);
      training.push({source,inputs,output});
      return;
    }
    if(seen.has(key)){stats.known++;return;}
    const old=baseline && same([baseline.x,baseline.y],output);
    reference[!baseline?'abstain':old?'hits':'wrong']++;
    if(!procedure){stats.abstain++;return;}
    if(same(procedure,output)){
      stats.hits++;
      if(!same(output,inputs[2]))stats.moving++;
      if(!inputs.some(p=>same(p,output))){
        stats.beyondCopy++;
        witness??={source,inputs,output};
      }
      if(!old){
        stats.extra++;
        gain??={source,inputs,output,baseline:baseline??null};
      }
    } else {
      stats.wrong++;
      errors.push({source,procedure,output,baseline:baseline??null});
      if(old)stats.regressions++;
    }
  });
  for(const [i,row] of rows.entries()){
    source=code+'/'+row.before.level+'/'+(i+1);
    const step=observer.prepare({id:row.id,observationRef:row.observationRef,actionRef:row.actionRef},row.before);
    if(folder===fresh)assert.deepEqual(step.issued.procedure,row.procedure,source);
    const actual={...step.issued,...step.end(row.after)};
    if(folder===fresh || row.permanent)for(const key of ['predicted','status','actual','reason','lookups','jump','link'])
      assert.deepStrictEqual(actual[key],row[key],source+' '+key);
  }
  console.log(JSON.stringify({code,actions:run.actions,levels:run.levels,...cost,...stats,
    ...(model && stats.eligible ? {reference,witness,gain,errors} : {})}));
}
for(const code of protocol.training) replay(six,code);
const model=learnPoints(training,protocol.trees);
assert.equal(model.status,'complete');
const encoded=JSON.stringify(model);
console.log(JSON.stringify({training:training.length,visited:model.visited,errors:model.errors,
  operations:model.operations,ties:model.ties,trees:model.best.map(b=>b.tree),exceptions:model.best.map(b=>b.exceptions),
  sha256:createHash('sha256').update(encoded).digest('hex')}));
if(!second) {
  if(process.env.GSR_PROCEDURE_MODEL)writeFileSync(process.env.GSR_PROCEDURE_MODEL,encoded,{flag:'wx'});
} else {
  assert.equal(readFileSync(join(fresh,'model.json'),'utf8'),encoded);
  const folders={SS02:second,SS03:third,PORT:third,SS04:fresh,RLAI:six,RSRV:six};
  for(const code of [...protocol.transfer,...protocol.controls.filter(c=>c!=='PRSM')])replay(folders[code],code,model);
}
