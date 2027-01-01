// Examiner, never imported by a player. Compare the stable public
// reception at a fixed command with an instructor revision recorded
// separately. The hook takes the two exposed endpoints only. It never
// requests intervening images or executes a new decision.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {digest,read,save,sum} from '../harness.mjs';
import {replay} from '../replay.mjs';
import {verdict} from '../historical-verdict.mjs';
import {openCode} from '../discovery-roster.mjs';
import {path,inspect} from './inquiry-faculty.mjs';

export const target='docs/unified/evidence/U869a-reception.json.gz';
function change(a,b){
  const d=[];
  for(const [y,row]of a.entries())for(const [x,v]of row.entries()){
    if(v!==b[y][x])d.push([x,y,v,b[y][x]]);
  }
  return d;
}
function direction(q,n){
  const inside=q.candidates.filter(i=>q.query.includes(i));
  const outside=q.candidates.filter(i=>!q.query.includes(i));
  const same=s=>JSON.stringify(n.candidates)===JSON.stringify(s);
  if(!inside.length||!outside.length||same(inside)===same(outside))return;
  return same(inside)?'included':'excluded';
}
export function conflicts(rows,feature){
  const labels=['included','excluded'];
  const map=new Map();
  for(const t of rows){
    const token=digest(feature(t));
    if(!map.has(token))map.set(token,{token,included:[],excluded:[]});
    map.get(token)[t.revision].push(t.at);
  }
  const pairs=[...map.values()].filter(v=>labels.every(k=>v[k].length));
  return {classes:map.size,ambiguous:pairs.length,
    failures:sum(pairs,p=>Math.min(p.included.length,p.excluded.length)),
    affected:sum(pairs,p=>p.included.length+p.excluded.length),pairs};
}
export async function audit(){
  const {sources}=read(path),faculty=inspect(sources);
  const code='DICO';
  openCode(code);
  const h=faculty.find(t=>t.code===code),r=verdict().refs.get(code).r;
  const questions=sources.find(t=>t.code===code).questions;
  assert.equal(r.hash,h.h.hash);
  const tests=[],select=[],end=[];
  const same=(x,y)=>digest(x)===digest(y);
  const proof=await replay(r,(a,b,j,action)=>{
    const q=questions[j].inference,at=j+1;
    if(b.levelsCompleted>a.levelsCompleted){
      end.push({at,terminal:q.terminal,attempt:q.attempt});return;
    }
    const n=questions[j+1].inference;
    const delta=change(a.frame,b.frame);
    if(q.phase==='refine'){
      select.push({at,before:q.partition.flat().length,after:n.partition.flat().length,
        sameBelief:same(n.candidates,q.candidates),affected:delta.length});return;
    }
    const revision=direction(q,n);
    assert(revision);
    const spots=q.scope.members.map(s=>s.split(',').map(Number));
    assert.equal(spots.length,q.query.length);
    const seen=spots.filter(([x,y])=>a.frame[y][x]!==b.frame[y][x]).length;
    const address=[action.action,action.point?.x,action.point?.y];
    tests.push({at,revision,seen,address,delta,affected:delta.length,
      response:b.availableActionIds,menu:same(a.availableActionIds,b.availableActionIds),
      stable:same(q.partition,n.partition),before:q.candidates.length,after:n.candidates.length});
  });
  assert.equal(proof.hash,r.hash);assert.equal(proof.count,questions.length);
  assert.equal(tests.length+select.length+end.length,proof.count);
  const matches=tests.filter(t=>t.revision==='included').length;
  const exact=conflicts(tests,t=>[t.address,t.response,t.delta]);
  const local=conflicts(tests,t=>[t.address,t.response,t.seen,t.stable,t.menu]);
  const shape=conflicts(tests,t=>[t.address,t.response,t.delta.map(([, ,a,b])=>[a,b])]);
  return {code,instructor:h.h,student:h.k,tests,select,end,matches,exact,local,shape};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const result=await audit();
  if(process.argv.includes('--write')){assert(!existsSync(target));save(target,result)}
  assert.deepEqual(read(target),result);
  const {tests,select,end,matches,local,exact}=result;
  console.log(digest(result),tests.length,select.length,end.length,matches,
    tests.filter(t=>t.seen).length,local.failures,exact.failures);
}
