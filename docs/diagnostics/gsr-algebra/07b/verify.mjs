import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { learnApplicability } from '../../../../src/sic/algebra/applicability.ts';
import { reader } from './reader.mjs';

const [six,b,c,seven,out,mode]=process.argv.slice(2);
const protocol=JSON.parse(readFileSync(new URL('protocol.json',import.meta.url)));
const folders={HDL2:six,HDL3:six,SS01:six,RLAI:six,RSRV:six,SS02:b,SS03:c,PORT:c,SS04:seven,SS05:out};
const digest=s=>createHash('sha256').update(s).digest('hex');
const raw=readFileSync(join(seven,'model.json'),'utf8');
assert.equal(digest(raw),protocol.pointsSHA256);
const points=JSON.parse(raw), lessons=[];
export const tally=()=>({right:0,wrong:0,abstain:0});
function replay(code,applicability) {
  const cutoff=protocol.trainingThrough[code]??0;
  const file=join(folders[code],code);
  const run=JSON.parse(readFileSync(file));
  const lines=readFileSync(file+'.public','utf8').trim().split(/\r?\n/);
  assert.equal(run.code,code);
  assert.equal(run.actions,lines.length);
  assert.equal(run.authority,lines.length);
  assert.ok(run.levels>=cutoff);
  const stats={code,actions:0,questions:0,missing:0,original:tally(),selected:tally(),
    removedErrors:[],addedErrors:[],gained:[],lost:[]};
  let source,inScope;
  const observer=reader({points,applicability},({options,baseline,prediction,outcome})=>{
    if(!inScope)return;
    stats.questions++;
    if(outcome===undefined){stats.missing++;return;}
    if(!applicability){lessons.push({source,options,outcome});return;}
    const label=v=>v===undefined?'abstain':v===outcome?'right':'wrong';
    const a=label(baseline), b=label(prediction?.value);
    stats.original[a]++;
    stats.selected[b]++;
    if(a===b)return;
    if(a==='wrong')stats.removedErrors.push(source);
    if(b==='wrong')stats.addedErrors.push(source);
    if(a==='right')stats.lost.push(source);
    if(b==='right')stats.gained.push(source);
  });
  for(const [i,line] of lines.entries()){
    const row=JSON.parse(line), level=row.before.level;
    if(!i)assert.equal(level,1);
    if(!applicability && level>cutoff)break;
    inScope=!applicability || level>cutoff;
    if(inScope)stats.actions++;
    source=code+'/'+level+'/'+(i+1);
    const {id,actionRef,observationRef}=row;
    const step=observer.prepare({id,actionRef,observationRef},row.before);
    if(Object.hasOwn(row,'procedure'))assert.deepEqual(step.issued.procedure,row.procedure,source);
    if(code==='SS05')assert.deepEqual(step.issued.selection,row.selection,source);
    step.end(row.after);
  }
  if(applicability)console.log(JSON.stringify(stats));
}

for(const code of Object.keys(protocol.trainingThrough))replay(code);
const applicability=learnApplicability(lessons,protocol.limit);
assert.equal(applicability.status,'complete');
const encoded=JSON.stringify({points,applicability});
console.log(JSON.stringify({lessons:lessons.length,visited:applicability.visited,score:applicability.score,
  sha256:digest(encoded),rules:applicability.rules.map(({support,...rule})=>({...rule,hits:support.length}))}));
const path=join(out,'model.json');
if(mode==='--train')writeFileSync(path,encoded,{flag:'wx'});
else {
  assert.equal(readFileSync(path,'utf8'),encoded);
  for(const code of protocol.evaluation)replay(code,applicability);
}
