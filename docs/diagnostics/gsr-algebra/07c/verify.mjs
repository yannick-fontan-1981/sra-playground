import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { reader } from './reader.mjs';
import { train, scores, protocol } from './score.mjs';

const [six,b,c,seven,previous,out,mode]=process.argv.slice(2);
const split=JSON.parse(readFileSync(new URL('../07b/protocol.json',import.meta.url)));
const folders={HDL2:six,HDL3:six,SS01:six,RLAI:six,RSRV:six,SS02:b,SS03:c,PORT:c,SS04:seven,SS05:previous,SS06:out};
const digest=s=>createHash('sha256').update(s).digest('hex');
const raw=readFileSync(join(previous,'model.json'),'utf8');
assert.equal(digest(raw),protocol.modelSHA256);
const model=JSON.parse(raw),lessons=[];
let select;
function replay(code,training) {
  const file=join(folders[code],code),cutoff=split.trainingThrough[code]??0;
  const run=JSON.parse(readFileSync(file));
  const lines=readFileSync(file+'.public','utf8').trim().split(/\r?\n/);
  assert.equal(run.code,code);
  assert.equal(run.actions,lines.length);
  assert.equal(run.authority,lines.length);
  const {stats,review}=scores(code);
  let source,active;
  const observer=reader(model,(contest,decision,outcome)=>{
    if(!active)return;
    const question={...contest,source};
    if(!training)review(question,decision,outcome);
    else if(outcome!==undefined)lessons.push({...question,outcome});
  },select);
  stats.actions=0;
  for(const [i,line] of lines.entries()) {
    const row=JSON.parse(line),level=row.before.level;
    if(i===0)assert.equal(level,1);
    if(training && level>cutoff)break;
    active=training || level>cutoff;
    if(active)stats.actions++;
    source=code+'/'+level+'/'+(i+1);
    const {id,actionRef,observationRef}=row;
    const step=observer.prepare({id,actionRef,observationRef},row.before);
    if(Object.hasOwn(row,'selection'))assert.deepEqual(step.issued.selection,row.selection,source);
    if(code==='SS06')assert.deepEqual(step.issued.decision,row.decision,source);
    step.end(row.after);
  }
  if(!training)console.log(JSON.stringify(stats));
}

for(const code of Object.keys(split.trainingThrough))replay(code,true);
const result=train(lessons);
model.exceptions=result.model;
const encoded=JSON.stringify(model), path=join(out,'model.json');
console.log(JSON.stringify({...result,sha256:digest(encoded)}));
if(mode==='--train')writeFileSync(path,encoded,{flag:'wx'});
else {
  assert.equal(digest(readFileSync(path,'utf8')),digest(encoded));
  if(mode==='--stability'){
    const {stable}=await import('./stability.mjs');
    select=stable(lessons,Object.keys(split.trainingThrough),protocol.limits);
  }
  for(const code of [...split.evaluation,'SS06'])replay(code,false);
}
