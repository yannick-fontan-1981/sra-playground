// Independent forward replay of all finite candidates on development-
// disjoint seeds. The reference does not share the pilot's continuation
// predicate, graph cache, ordering or search procedure.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {digest,read,save} from './harness.mjs';
import {constraints,sufficientReturn,returnStats} from '../../src/gsa/factors/sufficient-return.mjs';

export function cases(seed,samples){
  let rng=seed;
  const pick=n=>{rng=(Math.imul(1664525,rng)+1013904223)>>>0;return Math.floor(n*rng/4294967296)};
  return Array.from({length:samples},(_,i)=>{
    const span=3+pick(7),others=1+pick(4),n=span+others+2;
    const actions=Array.from({length:2+pick(4)},(_,j)=>j);
    const goals=[span];
    // A second realization, a state in debt, an inaccessible state
    // and an unknown transition are all possible.
    if(i%2)goals.push(n-1);
    const table=Array.from({length:n},(_,j)=>actions.map(()=>
      goals.includes(j)||j===n-2||pick(4)===0?null:pick(n)));
    const commands=[];
    for(let j=0;j<span;j++){
      const u=pick(actions.length);
      table[j][u]=j+1;
      commands.push(u);
    }
    return {table,goals,commands,actions};
  });
}
function forward({table,goals},word){
  const trace=[0];
  let at=0;
  for(const command of word){
    at=table[at][command];
    if(at==null)break;
    trace.push(at);
    if(goals.includes(at))return trace;
  }
}
// Build words, not paths. Enumerate all single replacements in
// chronological order. A certificate can stop at the first credit.
function reference(row,{exact,omit}){
  const {commands:w,actions}=row;
  const inserts=[[]];
  if(!omit)for(const u of actions)inserts.push([u],...actions.map(v=>[u,v]));
  for(let a=0;a<w.length;a++)for(let b=a+1;b<=w.length;b++)for(const insertion of inserts){
    if(insertion.length>=b-a)continue;
    const word=w.slice(0,a).concat(insertion,w.slice(b));
    const proof=forward(row,word);
    if(proof&&(!exact||proof[a+insertion.length]===b))return true;
  }
  return false;
}
export function compare(bank,flags){
  const stats=returnStats();
  const counts={...flags,samples:bank.length,available:0,solved:0,declined:0,
    initial:0,spent:0,peak:0,cutWithOption:0,fullCheck:0};
  const commitments=[];
  for(const row of bank){
    const possible=reference(row,flags);
    const path=row.commands.map((command,i)=>({command,edge:{state:i+1}}));
    const result=sufficientReturn({initial:0,path,remaining:path.length,identify:s=>s,
      project:(s,u)=>row.table[s][u],goal:s=>row.goals.includes(s),offer:()=>row.actions,stats,...flags});
    assert(result?.note.cost<=constraints.predictions&&result.note.attempts<=constraints.proposals);
    assert(result?.note.changes.length<=constraints.changes);
    const plan=result?.plan;
    counts.initial+=path.length;
    counts.available+=Number(possible);
    counts.spent+=plan?.length??path.length;
    counts.peak=Math.max(counts.peak,result.note.attempts);
    if(!result.note.cut){counts.fullCheck++;assert.equal(!!plan,possible)}
    commitments.push([possible,result.note,plan?.map(t=>t.command)]);
    if(!plan){counts.declined++;counts.cutWithOption+=Number(possible);continue}
    assert(possible);
    let word=row.commands.slice();
    for(const edit of result.note.changes){
      word.splice(edit.start,edit.skip,...edit.insert);
      const trace=forward(row,word);
      assert(trace);
      word=word.slice(0,trace.length-1);
    }
    assert.deepEqual(plan.map(t=>t.command),word);
    assert.deepEqual([0,...plan.map(t=>t.edge.state)],forward(row,word));
    assert(plan.length>0&&plan.length<path.length);
    counts.solved++;
  }
  return {...counts,stats,certificates:digest(commitments)};
}
export function evaluate(){
  const source=read('docs/unified/evidence/U576b-protocol.json');
  const {reserve:{seeds,samplesEach}}=source;
  const bank=seeds.flatMap(s=>cases(s,samplesEach));
  return {protocol:digest(source),bank:digest(bank),scope:'constructed state graphs, no native score',
    functional:compare(bank,{}),identity:compare(bank,{exact:true}),omission:compare(bank,{omit:true}),
    identicalOmission:compare(bank,{exact:true,omit:true})};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const report=evaluate();
  if(process.argv[2])save(process.argv[2],report);
  for(const variant of ['functional','identity','omission','identicalOmission']){
    const {available,solved,initial,spent,stats:{projected,peak,limits}}=report[variant];
    console.log(variant,available,solved,initial,spent,projected,peak,limits);
  }
}
