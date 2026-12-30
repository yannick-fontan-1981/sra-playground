// Native examiner for distinct, unplayed proposals. Every request is
// fixed from a prior recording, and all restores are verified against
// the reference from the first frame. Never imported by the player.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {read,digest,save} from './harness.mjs';
import {bench,signature} from './interventions.mjs';
import {admitted} from './observed-repertoire.mjs';
import {dispatcher} from '../hid/native.mjs';

function intervention(token){
  const [d,coords]=token.split('@');
  const action=Number(d);
  assert(Number.isInteger(action)&&action>=1&&action<=6);
  if(action!==6){assert(!coords);return {action}}
  const [x,y]=coords.split(',').map(Number);
  assert(Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0);
  return {action,point:{x,y}};
}
export function firstQuestions(){
  const report=read('docs/unified/evidence/U577b-criteria.json.gz');
  const requests=[];
  for(const {code,events} of report.members){
    let start=0;
    for(const {stage,actions,first} of events){
      for(const [arm,t] of Object.entries(first)){
        if(t.same)continue;
        requests.push({code,level:stage,index:start+t.at,arm,issued:t.issued});
      }
      start+=actions;
    }
  }
  return requests;
}

export async function compareNative(input,requests){
  const data=admitted(input);
  const origin=read('docs/unified/evidence/U573f-coverage.json.gz');
  const items=[],costs={},answers={},reference=[];
  for(const {code,hash} of origin.members){
    const row=data.rows.find(t=>t.code===code);
    assert.equal(row.hash,hash);
    const queue=requests.filter(t=>t.code===code);
    if(!queue.length)continue;
    const h=dispatcher(row.seed),b=bench(h,row);
    try{
      let s=await b.prefix(0);
      for(const [i,t] of row.steps.entries()){
        const at=queue.filter(q=>q.index===i);
        for(const [issued,tests] of Map.groupBy(at,q=>q.issued)){
          assert(tests.every(q=>q.level===t.level));
          const act=intervention(issued);
          assert(s.availableActionIds.includes(act.action));
          assert(act.action!==t.action||act.point?.x!==t.point?.x||act.point?.y!==t.point?.y);
          const before=signature(s);
          assert.equal(before,b.expected(i));
          const z=await b.call(act);
          const credit=z.levelsCompleted>s.levelsCompleted;
          const after=signature(z);
          const restored=await b.restore(i,z,credit,i===0||row.steps[i-1].level!==t.level);
          s=restored.state;
          assert.equal(signature(s),before);
          const arms=tests.map(q=>q.arm);
          items.push({code,level:t.level,index:i,arms,issued,before,after,credit,
            equivalent:after===t.after,restoration:restored.restoration});
          for(const k of arms){
            const sum=answers[k]??={tested:0,credit:0,equivalent:0,unchanged:0};
            sum.tested++;sum.credit+=Number(credit);
            sum.equivalent+=Number(after===t.after);sum.unchanged+=Number(before===after);
          }
        }
        s=await b.advance(i);
      }
      assert.equal(s.state,'WIN');
      reference.push({code,hash,steps:row.steps.length});
      for(const [k,v] of Object.entries(b.costs))costs[k]=(costs[k]??0)+v;
    }finally{h.close()}
  }
  assert.equal(items.reduce((n,t)=>n+t.arms.length,0),requests.length);
  return {scope:'development probes after public prefixes, not autonomous solutions',prior:origin.trajectory,
    requests:digest(requests),reference,costs,answers,items};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [input,file,source]=process.argv.slice(2);
  const report=await compareNative(input,source?read(source).requests:firstQuestions());
  save(file,report);
  console.log(report.items.length,report.costs,report.answers);
}
