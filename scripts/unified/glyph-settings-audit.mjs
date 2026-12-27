// Retrospective, explicitly external counterfactuals, never imported by the pilot.
import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {digest,read,evidence,save} from './harness.mjs';
import {chart} from './glyph-settings-chart.mjs';
import {readFileSync,writeFileSync} from 'node:fs';

const [mode]=process.argv.slice(2);
assert(['--write','--check'].includes(mode));
const k='RSWP',record=read(evidence+'U179p-results.json.gz').arms.at(-1).rows.find(t=>t.code===k);
const {arms}=read(evidence+'U191r-results.json.gz');
assert.equal(new Set(arms.map(a=>a.manifest.policy)).size,4);
for(const {rows} of arms){
  const [row]=rows;
  assert.equal(rows.length,1);
  assert.equal(row.code,k);
  assert.equal(row.seed,record.seed);
  assert.equal(row.opening,record.opening);
  assert.equal(row.won,0);
  assert.equal(row.hash,record.hash);
  assert.equal(row.physical,record.physical);
  assert.deepEqual(row.steps,record.steps);
}
const ca=read('docs/unified/distillation/cases/'+k+'.json');
const parts=ca.probes[0].control.filter(Array.isArray)
  .concat(ca.probes[0].edits[0].filter(Array.isArray)).sort((a,b)=>a[1]-b[1]);
const trial=record.steps.slice(0,2).map(t=>[t.point.x,t.point.y]);
const snapshot=({frame,level,levelsCompleted,state,availableActionIds})=>
  ({frame,level,levelsCompleted,state,availableActionIds});
const issue=c=>Array.isArray(c)?{type:'action',actionId:6,data:{x:c[0],y:c[1]}}:{type:'action',actionId:c};
const delta=(s,t)=>t.flatMap((row,y)=>row.flatMap((v,x)=>s[y][x]===v?[]:[[x,y,s[y][x],v]]));
const cases=[],engine=dispatcher(record.seed);
try{
  for(let mask=0;mask<10;mask++){
    let b=await engine.send({type:'load',code:k,level:1});
    assert.equal(digest(snapshot(b)),record.opening);
    const initial=snapshot(b),control=mask===8?trial:mask===9?trial.concat([parts[0],parts[2]]):
      parts.filter((_,i)=>(mask>>i)&1);
    const actions=[];
    for(const command of control.concat([5])){
      const next=await engine.send(issue(command)),after=snapshot(next);
      const changes=delta(b.frame,next.frame);
      actions.push({command,after,changes,frames:next.frames?.length,hash:digest(after)});
      b=next;
    }
    cases.push({mask,initial,actions});
  }
}finally{engine.close()}
assert.equal(parts.length,3);
assert.deepEqual(cases.filter(c=>c.actions.at(-1).after.levelsCompleted).map(c=>c.mask),[5,9]);
assert.deepEqual(cases[8].actions.slice(0,2).map(c=>c.hash),record.steps.slice(0,2).map(c=>c.after));
const floor=c=>cases[c].actions.at(-1).after.frame.map(row=>row.slice(0,36));
assert.deepEqual(floor(0),floor(8));
assert.deepEqual(floor(5),floor(9));
const [a,b]=cases[5].actions;
assert.deepEqual([a,b].map(t=>t.changes.length),[32,32]);
assert.deepEqual(cases[8].actions.slice(0,2).map(t=>t.changes.length),[16,16]);
const file=evidence+'U191r-interventions.json.gz',fig=evidence+'U191r-reading.svg',svg=chart(cases);
if(mode==='--write'){
  save(file,cases);
  writeFileSync(fig,svg);
}else{
  assert.equal(digest(cases),digest(read(file)));
  assert.equal(readFileSync(fig,'utf8').replaceAll('\r\n','\n'),svg);
}
console.log(cases.map(t=>t.actions.at(-1).after.levelsCompleted).join(' '));
