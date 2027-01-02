// Laboratories and guards run in the examiner. Name-free public
// inputs, one message per chosen experiment, no reward during a test.
import assert from 'node:assert/strict';
import {digest} from '../harness.mjs';
import {leased,room} from './sealed-room.mjs';
import {limits,account} from '../../../src/gsa/knowledge/common/bounded-enquiry.mjs';
import {validate,empty} from '../../../src/gsa/knowledge/common/effect-consensus.mjs';
import {checkParent} from '../../../src/gsa/knowledge/common/effect-lineage.mjs';
import {probe,response,truth} from './pulse-worlds.mjs';

const modules=['bounded-enquiry','discernment','scoped-congruence','effect-consensus',
  'intervention-properties','contrast-demand','effect-lineage','intervention-cycle'];
export const bundle=study=>room(study?'pulse-school':'pulse-session',modules);
export function checkState({memory,parent}){
  const book=account();book.start();
  validate(memory,book);
  if(parent)checkParent(parent,book);
}
export async function run(bundle,tasks,state,control={},learn=false){
  const memory=state??empty();
  checkState({memory,parent:control.parent});
  const seal=digest(memory);
  const times=[];
  const {result,performance}=await leased(bundle,{memory,control},async child=>{
    const rounds=[];
    const ask=async m=>{
      const response=await child.send(m);
      times.push([m.begin?'setup':m.values?'update':'finish',response.ms,response.cpu]);
      return response.result;
    };
    for(const [i,task]of tasks.entries()){
      const first=await ask({begin:task.scene});
      const moves=[first.plan],observations=[];
      let now=first.plan;
      while(now.operation==='measure'){
        assert(moves.length<=limits.investigations);
        const values=probe(task,now.word);
        const {read,plan}=await ask({values});
        observations.push({values,read});
        moves.push(plan);now=plan;
      }
      assert.equal(now.operation,'answer');
      const finish=learn?{release:true,parent:i===tasks.length-1,
        measured:now.word?response(task,now.word):null}:{release:true};
      const last=await ask(finish);
      if(learn)checkState(last);
      else assert.deepEqual(Object.keys(last),['cost']);
      rounds.push({opening:first.opening,moves,observations,last});
    }
    return rounds;
  });
  assert.deepEqual(performance.state,{closed:true});
  assert.equal(digest(memory),seal);
  return {seal,result,performance,times};
}
function bound(cost,attempts){
  assert(cost.peak<=32);
  for(const [k,v]of Object.entries(limits))
    assert(Number.isSafeInteger(cost.spent[k])&&cost.spent[k]>=0&&cost.spent[k]<=v);
  assert.equal(cost.spent.probes,attempts);
  assert.equal(cost.spent.investigations,attempts);
}

// Second specification of equality. These direct comparisons never
// enter the worker or the choice of the next measurement.
export function observed(task,word){
  const {scene,program}=task;
  const inspect=w=>{
    const ps=w.map(k=>scene.pads[k]);
    const faces=ps.map(t=>t.face),ends=ps.map(t=>t.support);
    return {size:ps.length,first:faces[0],last:faces.at(-1),outlet:ends.at(-1),
      n:new Set(ends).size,unique:ps[0].point,
      changes:faces.filter((f,i)=>i>0&&f!==faces[i-1]).length};
  };
  const a=inspect(scene.example),b=inspect(word);
  const same={dial:a.first===b.first&&a.size===b.size,conduit:a.outlet===b.outlet&&a.n===b.n,
    return:a.last===b.last&&a.size===b.size,counter:a.size===b.size,
    identity:a.unique===b.unique,changes:a.changes===b.changes};
  const actual=program.map(p=>same[p.law]);
  assert.deepEqual(actual,response(task,word).map((x,j)=>x.signal===scene.goal[j].signal));
  return actual;
}
export function audit(task,entry,control={},learn=false){
  const {moves,observations,opening,last}=entry;
  const {rack,remaining,past,outputs}=task.scene;
  const values=rack.map(w=>observed(task,w));
  assert.deepEqual(values,truth(task));
  const ideal=values.map(a=>a.every(Boolean)),possible=ideal.includes(true);
  assert.equal(observations.length,moves.length-1);
  assert.equal(opening.observed.length,past.length);
  for(const r of past)assert.deepEqual(r.values,probe(task,r.word));
  const used=new Set(past.map(t=>t.word.join()));
  const final=moves.at(-1);
  let left=remaining,correct=0,wrong=0,overrides=0,pre=0,preWrong=0,missed=0;
  let peak=0;
  const costs=[];
  function check(cost,attempts){
    bound(cost,attempts);
    const old=costs.at(-1);
    if(old)for(const k of Object.keys(limits))assert(cost.spent[k]>=old[k]);
    costs.push(cost.spent);peak=Math.max(peak,cost.peak);
  }
  check(opening.cost,0);
  for(const [i,plan]of moves.entries()){
    assert.equal(plan.votes.length,rack.length);
    const decisions=plan.votes.map(t=>t.holds);
    for(const [k,v]of plan.votes.entries()){
      assert.equal(v.parts.length,outputs.length);
      assert.equal(v.holds,v.parts.includes(false)?false:v.parts.includes(null)?null:true);
      if(!i&&v.holds!==null){
        if(v.holds===ideal[k])pre++;
        else preWrong++;
      }
      if(plan===final&&v.holds!==null){
        if(v.holds===ideal[k])correct++;
        else wrong++;
      }
    }
    const yes=decisions.indexOf(true),maybe=decisions.indexOf(null);
    assert.equal(plan.intended.choice,yes>=0?yes:maybe>=0?maybe:null);
    if(plan!==final){
      assert.equal(plan.operation,'measure');
      assert.equal(yes,-1);assert(maybe>=0);
      assert(!used.has(plan.word.join()));used.add(plan.word.join());
      assert.deepEqual(plan.word,plan.offer.word);
      left-=Math.max(...outputs.map(t=>t.frames));
      assert(left>=(control.spendLast?0:1));
      const item=observations[i];
      assert.deepEqual(item.values,probe(task,plan.word));
      const result=observed(task,plan.word);
      for(const [j,p]of plan.prior.entries()){
        if(p.outcome!==null&&p.outcome!==result[j])overrides++;
      }
      check(plan.cost,i+1);check(item.read.cost,i+1);
    }else{
      assert.equal(plan.operation,'answer');
      assert.equal(plan.choice,left===0?null:control.withdraw?0:plan.intended.choice);
      assert.deepEqual(plan.word,rack[plan.choice]??null);
      if(plan.word)left--;
      if(possible&&plan.choice==null)missed++;
      check(plan.cost,i);
    }
    assert.equal(left,plan.remaining);assert(left>=0);
  }
  if(learn)checkState(last);
  else assert.deepEqual(Object.keys(last),['cost']);
  check(last.cost,observations.length);
  const won=final.choice==null?!possible:ideal[final.choice];
  const committed=Number(final.choice!=null);
  return {episodes:1,available:Number(possible),choices:rack.length,pre,preWrong,correct,wrong,
    open:rack.length-correct-wrong,committed,missed,won:Number(won),
    invalidRefusal:Number(final.intended.status==='excluded'&&possible),
    denied:Number(final.intended.status==='excluded'),
    answered:Number(!!possible&&won),
    claimed:Number(final.intended.status==='witness'),
    mistaken:Number(final.intended.status==='witness'&&!ideal[final.intended.choice]),
    overrides,peer:past.length,actions:observations.length+committed,elapsed:remaining-left,
    ...last.cost.spent,peak};
}
export function totals(rows){
  return Object.fromEntries(Object.keys(rows[0]).map(k=>[k,k==='peak'?Math.max(...rows.map(t=>t[k])):
    rows.reduce((n,t)=>n+t[k],0)]));
}
