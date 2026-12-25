import assert from 'node:assert/strict';
import test from 'node:test';
import {plan} from '../../src/gsa/factors/arrangements.mjs';
import {conversion,episodeAfter,reviseParticipant} from '../../src/gsa/factors/substances.mjs';
import {alternatives,untilChange} from '../../src/gsa/factors/search.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {equations} from '../../scripts/unified/coupling-results.mjs';
import {trainingPacket} from '../../scripts/unified/panel.mjs';
import {studentPolicy} from '../../scripts/unified/teaching-removals.mjs';

function row(s){
  const cells=[...s].map((code,i)=>({code,p:[i,0]}));
  return {cells,at:([x,y])=>!y?cells[x]:undefined};
}
function sample(ref,old,now){
  const m=row(old),q=row(now);
  return {m,q,ref,c:{d:4},a:m.cells[old.indexOf('a')],b:q.cells[now.indexOf('a')]};
}
const motion={h:[1,0],k:[2,0],applies:t=>t.code==='p'};
test('a loss must be followed by access and reappearance of the changed surface',()=>{
  const records=[sample('a','appx..','.apO..'),sample('b','.apO..','..ap..'),
    sample('c','..ap..','...ap.'),sample('d','...ap.','...Oap')];
  const learned=conversion(records,motion);
  assert.deepEqual(learned,[{ref:'a',before:'x',after:'O',entered:'c',used:'d'}]);
  assert.deepEqual(conversion(records.slice(0,3),motion),[]);
  assert.deepEqual(conversion(records.slice(1),motion),[]);
  assert.deepEqual(conversion([...records.slice(0,3),sample('d','...ap.','...xap')],motion),[]);
  assert.deepEqual(conversion([sample('a','appx..','.apO.y'),...records.slice(1)],motion),[]);
  assert.deepEqual(episodeAfter({conversions:learned},undefined,'credit').conversions,learned);
});
test('a remote change without evidence of passage cannot teach conditional access',()=>{
  const edits=new Map([[1,{ref:'x',old:'m',now:'n'}]]);
  edits.extension={};
  assert(!episodeAfter({},edits,'credit'));
  edits.get(1).crossed='y';
  assert.equal(episodeAfter({},edits,'credit').crossed,'y');
  edits.set(2,{ref:'other',old:'b',now:'c',crossed:'y'});
  assert(!episodeAfter({},edits,'credit'));
});

function model(turn=0){
  const cells=[[0,0],[1,0],[2,0],[3,0],[4,0],[3,1],[3,2]].map(([x,y],i)=>{
    const p=turn?[4-y,x]:[x,y];
    return {p,source:p,code:i===2?'x':'.'};
  });
  const ids=new Map(cells.map((t,i)=>[String(t.p),i]));
  return {actor:0,places:[1,3],target:[6],ids,m:{cells,hit:p=>cells[ids.get(String(p))]},
    floors:[true,true,false,true,true,false,true],
    contract:{...motion,relay:true,entry:{}},
    requirement:{mutable:new Set([2]),passages:new Set([5]),sites:[4],acceptsActor:false}};
}
test('consumption, a retained placement and passage must compose within the same budget',()=>{
  for(const k of [0,1]){
    const a=model(k),ops=[1,2,3,4];
    const result=plan(a,ops,5);
    const commands=result.path.map(t=>t.command);
    assert.deepEqual(commands,k?[2,2,2,3,3]:[4,4,4,2,2]);
    assert.equal(result.path[0].edge.state.items.length,1);
    assert.deepEqual(result.path.at(-1).edge.state.items,[4]);
    assert(!plan(a,ops,4).path);
    assert(!plan(a,ops,5,new Set([String(commands[0])])).path);
    const current=a.requirement;
    for(const override of [{mutable:new Set()},{passages:new Set()},{sites:[1,4]}])
      assert(!plan({...a,requirement:{...current,...override}},ops,5).path);
    const reopened=plan(a,ops,5,undefined,{suffix:commands});
    assert(reopened.checked.selected);
    const pt=i=>a.m.cells[i].p;
    const proof={actor:pt(0),objects:a.places.map(pt),aim:[pt(6)],entry:{transfer:'then'},stride:1,
      relays:commands.map(()=>0),pattern:[motion.h,motion.k],conditions:{
        types:[{before:'x',after:'O'}],converted:[{p:pt(2),expected:'O'}],
        mutable:[pt(2)],sites:[pt(4)],passages:[pt(5)],old:'closed',now:'free',
        acceptsActor:false,remote:[{p:pt(5),expected:'closed'}]},
      future:result.path.map(({edge:{state:s}})=>[pt(s.actor),s.items.map(pt)])};
    assert.equal(equations(proof,commands,a.m),2);
    proof.conditions.converted[0].expected='invented';
    assert.throws(()=>equations(proof,commands,a.m));
  }
});
test('a competing account must explain the observed change and every converted material',()=>{
  const q={acceptsActor:false},prepare={rival:['open'],converted:[{expected:'land'}]};
  assert(!reviseParticipant(q,prepare,['changed','open'],'a'));
  assert(!reviseParticipant(q,prepare,['land','different'],'a'));
  assert(!reviseParticipant(q,prepare,undefined,'a'));
  assert(reviseParticipant(q,prepare,['land','open'],'b'));
  assert.deepEqual(q,{acceptsActor:true,revision:{ref:'b',from:false}});
  assert(!reviseParticipant(q,prepare,['land','open'],'c'));
});
test('two priorities can disagree without expanding the same node twice',()=>{
  const log=[];
  const ops=[1,2].map(command=>({command,project:s=>{
    if(command===1)log.push(s);
    if(!s)return {state:command};
    if(s===2&&command===1)return {state:3};
  }}));
  const goal={holds:s=>s===3,charge:x=>x,worth:()=>1};
  const r=alternatives(0,ops,[goal],{remaining:3,limit:6,estimate:[s=>s,s=>-s],identify:s=>s});
  assert.deepEqual(r.paths[0].path.map(t=>t.command),[2,1]);
  assert.equal(log.length,new Set(log).size);
  const counts={expanded:0,limit:1};
  const next=untilChange(ops,goal.holds,s=>s,()=>false,null,counts);
  assert.deepEqual(next(0,3,true),[]);
  assert(counts.cut);
});
test('the learner sees exactly the same packet as the previous edition',async()=>{
  for(const prefix of ['factored','factoredneutralallat']){
    const policy=prefix+'conditions';
    assert.equal(studentPolicy(policy),'factoredconditions');
    assert.deepEqual(await trainingPacket(policy,'SS01'),await trainingPacket(prefix+'pursuit','SS01'));
  }
  assert(configuration('factoredconditions').combineConditions);
  assert(!configuration('factoredconditionswithoutpreconditions').combineConditions);
  for(const cut of ['coverrule','conversion','reassign','bypass','clearing','segments'])
    assert(configuration('factoredconditionswithout'+cut).combineConditions);
});
