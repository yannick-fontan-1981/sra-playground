// Public forks on the complete set where two principles disagree.
// Only the evaluator knows the later demonstration or credit.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {existsSync} from 'node:fs';
import {digest,evidence,read,save,game,sum} from './harness.mjs';
import {admitted} from './observed-repertoire.mjs';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature,visible} from './interventions.mjs';

const action=t=>[t.action,t.point?.x,t.point?.y].join('/');
const valid=t=>Number.isInteger(t.action)&&t.action>0&&t.action<=6;
export function alternative(steps,{i,kind,correct}){
  const a=steps[i],next=steps[i+1];
  assert(valid(a)&&valid(next)&&a.level===next.level);
  assert.equal(action(a)===action(next),correct);
  let first=i,last=i+1;
  while(first&&steps[first-1].level===a.level)first--;
  while(steps[last+1]?.level===a.level)last++;
  const tail=Array.from({length:last-i},(_,j)=>i+1+j);
  const sequence=correct?tail.slice(1):[i,...tail];
  const recovery=sequence.some(k=>!valid(steps[k]));
  return {kind,first,last,sequence,recovery,added:!correct};
}
export function proposals(steps,results,p){
  const tasks=new Map();
  for(const {i,scores,correct,kind}of results){
    const repeat=scores[p.candidate]>p.cut,old=scores[p.reference]>p.cut;
    if(old===repeat)continue;
    const proposal=alternative(steps,{i,kind,correct});
    assert(!tasks.has(i+1));
    tasks.set(i+1,{...proposal,predictsReference:repeat===correct});
  }
  return tasks;
}
export async function compare(state,b,row,pos,t,record){
  const level=row.steps[pos].level;
  const allowance=game.get(row.code).budgets[level-1]-(pos-t.first);
  assert(allowance>=t.last-pos+1);
  assert.equal(signature(state),b.expected(pos));
  const history=[];
  let reason=t.recovery?'recovery':'complete';
  if(!t.recovery)for(const k of t.sequence){
    if(history.length>=allowance){reason='budget';break}
    const cmd=row.steps[k];
    if(!state.availableActionIds.includes(cmd.action)){reason='unavailable';break}
    const before=signature(state);
    state=await b.call(cmd);
    const after=signature(state),credit=state.levelsCompleted>=level;
    history.push({k,before,after,credit,film:digest(state.frames),same:after===row.steps[k].after});
    if(record?.(t,k))history.at(-1).observation=visible(state);
    if(credit){reason='credit';break}
    if(state.state!=='NOT_FINISHED'){reason='terminal';break}
  }
  const won=reason==='credit';
  const joined=history.findIndex((v,j)=>!v.credit&&v.same&&(!t.added||j>0));
  const diverged=joined>=0&&history.some((v,j)=>j>joined&&!v.same);
  let depth=history.length;
  // A prefix rebuild can be cheaper than individually undoing a long continuation.
  if(!won&&!t.rebuild)while(depth>1&&state.canUndo){
    b.costs.attempted++;
    state=await b.call({action:'undo'});
    if(signature(state)!==history[depth-1].before)break;
    b.costs.undo++;depth--;
  }
  let returnBy='unchanged';
  if(depth){
    const restored=await b.restore(pos,state,won||depth!==1||!!t.rebuild,false);
    state=restored.state;returnBy=restored.restoration;
  }
  assert.equal(signature(state),b.expected(pos));
  const result={i:pos-1,level,...t,allowance,reason,won,history,joined,diverged,returnBy};
  return {result,state};
}
export async function run(row,q,p){
  return compareTasks(row,q,proposals(row.steps,q.results,p));
}
export async function compareTasks(row,q,tasks,record=undefined){
  const items=[];
  const h=dispatcher(row.seed),b=bench(h,row);
  try{
    let state=await b.prefix(0);
    for(const [pos]of row.steps.entries()){
      const t=tasks.get(pos);
      if(t){
        const out=await compare(state,b,row,pos,t,record);
        items.push(out.result);state=out.state;
      }
      state=await b.advance(pos);
    }
    assert.equal(state.state,'WIN');assert.equal(tasks.size,items.length);
    const costs=b.costs;
    assert.equal(costs.paid,row.steps.length+costs.repeated+costs.attempted+sum(items,t=>t.history.length));
    return {code:row.code,reference:row.hash,questions:digest(q),items,costs};
  }finally{h.close()}
}
const statuses=['complete','terminal','credit','unavailable','budget','recovery'];
const clean=t=>['complete','terminal','credit'].includes(t.reason);
function score(a){
  const certain=a.filter(clean),charged=a.filter(t=>t.reason!=='recovery');
  const paired=items=>{
    const credit=t=>t.won?0:t.predictsReference?1:-1;
    const delta=[...Map.groupBy(items,t=>t.code).values()].map(g=>sum(g,credit));
    return {n:items.length,interchangeable:items.filter(t=>t.won).length,
      gain:items.filter(t=>credit(t)>0).length,loss:items.filter(t=>credit(t)<0).length,
      net:sum(delta),better:delta.filter(x=>x>0).length,worse:delta.filter(x=>x<0).length,
      withoutBest:sum(delta)-Math.max(...delta,0)};
  };
  return {n:a.length,byOutcome:Object.fromEntries(statuses.map(k=>[k,a.filter(t=>t.reason===k).length])),
    joined:a.filter(t=>t.joined>=0).length,thenDiverged:a.filter(t=>t.diverged).length,
    preferred:a.filter(t=>t.predictsReference).length,strict:paired(certain),charged:paired(charged)};
}
export function aggregate(records){
  const a=records.flatMap(w=>w.items.map(t=>({...t,code:w.code})));
  const costs=Object.fromEntries(Object.keys(records[0].costs).map(k=>[k,sum(records,w=>w.costs[k])]));
  return {worlds:records.length,costs,trials:sum(a,t=>t.history.length),all:score(a),
    omit:score(a.filter(t=>!t.added)),insert:score(a.filter(t=>t.added)),
    movement:score(a.filter(t=>t.kind==='move')),
    near:score(a.filter(t=>t.last-t.i<=6)),long:score(a.filter(t=>t.last-t.i>6))};
}
export async function main(input,path,part,n){
  const p=read(evidence+'U519a-protocol.json'),s=read(evidence+'U518c-reuse.json.gz');
  assert.equal(digest({groups:s.groups,answers:s.answers}),s.summary.proof);
  const protocol=digest(p),{rows}=admitted(input);
  const todo=s.answers.filter(w=>w.results.some(t=>(t.scores[p.candidate]>p.cut)!==(t.scores[p.reference]>p.cut)));
  const records=[];
  for(const [i,w]of todo.toReversed().entries()){
    if(part>=0&&i%n!==part)continue;
    const row=rows.find(t=>t.code===w.code),file=join(path,w.code+'.json.gz');
    if(!existsSync(file)){assert(part>=0);save(file,{protocol,...await run(row,w,p)})}
    const d=read(file);
    assert.equal(d.reference,row.hash);assert.equal(d.protocol,protocol);assert.equal(d.questions,digest(w));
    const tasks=proposals(row.steps,w.results,p);
    assert.equal(tasks.size,d.items.length);
    for(const t of d.items){
      const q=tasks.get(t.i+1);
      for(const [key,value]of Object.entries(q))assert.deepEqual(t[key],value);
      assert.equal(t.won,t.history.at(-1)?.credit??false);
      assert(t.history.length<=t.allowance);
      let before=row.steps[t.i].after;
      for(const [j,k]of t.history.entries()){
        assert.equal(before,k.before);before=k.after;
        assert.equal(k.k,t.sequence[j]);assert.equal(k.same,k.after===row.steps[k.k].after);
      }
    }
    console.log(i,d.items.length,d.costs.paid);records.push(d);
  }
  if(part<0){
    const summary={protocol,parent:s.summary.proof,proof:digest(records),...aggregate(records)};
    assert.equal(summary.all.n,s.summary.all.methods.repeat4.new+s.summary.all.methods.repeat4.lost);
    assert.equal(summary.all.preferred,s.summary.all.methods.repeat4.new);
    save(evidence+'U519b-repetitions.json.gz',{summary,records});save(evidence+'U519b-repetitions.json',summary);
    console.log(JSON.stringify([summary.costs,summary.all]));
  }
}
if(import.meta.main){
  const [input,path,i,n]=process.argv.slice(2);await main(input,path,Number(i),Number(n));
}
