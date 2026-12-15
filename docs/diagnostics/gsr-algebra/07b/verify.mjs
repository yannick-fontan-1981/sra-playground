import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { applyApplicability, learnApplicability } from '../../../../src/sic/algebra/applicability.ts';
import { reader } from './reader.mjs';

const [six,b,c,seven,out,mode]=process.argv.slice(2);
const protocol=JSON.parse(readFileSync(new URL('protocol.json',import.meta.url)));
const folders={HDL2:six,HDL3:six,SS01:six,RLAI:six,RSRV:six,SS02:b,SS03:c,PORT:c,SS04:seven,SS05:out};
const digest=s=>createHash('sha256').update(s).digest('hex');
const raw=readFileSync(join(seven,'model.json'),'utf8');
assert.equal(digest(raw),protocol.pointsSHA256);
const points=JSON.parse(raw), lessons=[];
const tally=()=>({right:0,wrong:0,abstain:0});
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
  const keys=new Set(applicability?.rules.flatMap(r=>r.when.map(([key])=>key)));
  const without=[...keys].map(key=>[key,{...applicability,rules:applicability.rules.map(r=>({
    ...r,when:r.when.filter(([k])=>k!==key),
  }))}]);
  stats.without=Object.fromEntries(without.map(([k])=>[k,tally()]));
  const references=new Map();
  let source,inScope;
  const observer=reader({points,applicability},({options,baseline,prediction,outcome})=>{
    if(!inScope)return;
    stats.questions++;
    if(outcome===undefined){stats.missing++;return;}
    if(!applicability){lessons.push({source,options,outcome});return;}
    const label=v=>v===undefined?'abstain':v===outcome?'right':'wrong';
    for(const [key,reduced] of without)
      stats.without[key][label(applyApplicability(reduced,options)?.value)]++;
    if(prediction) {
      const used=new Set(prediction.sources);
      assert.equal(applyApplicability(applicability,options.filter(o=>!used.has(o.source))),undefined);
    }
    const a=label(baseline), b=label(prediction?.value);
    stats.original[a]++;
    stats.selected[b]++;
    if(a===b)return;
    if(a==='wrong')stats.removedErrors.push(source);
    if(b==='wrong')stats.addedErrors.push(source);
    if(a==='right')stats.lost.push(source);
    if(b==='right'){
      stats.gained.push(source);
      stats.example??={source,witnesses:prediction.sources.map(id=>references.get(id)),
        terrain:options.filter(o=>prediction.sources.includes(o.source)).map(o=>o.facts.terrain),
        position:JSON.parse(prediction.value)};
    }
  });
  for(const [i,line] of lines.entries()){
    const row=JSON.parse(line), level=row.before.level;
    if(!i)assert.equal(level,1);
    if(!applicability && level>cutoff)break;
    inScope=!applicability || level>cutoff;
    if(inScope)stats.actions++;
    source=code+'/'+level+'/'+(i+1);
    const {id,actionRef,observationRef}=row;
    references.set(id,source);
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
