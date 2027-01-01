import test from 'node:test';
import assert from 'node:assert/strict';
import {contrast,crossed} from '../../scripts/unified/converse-results.mjs';
import {choice,compareGoals} from '../../scripts/unified/converse-goals.mjs';

const run=(actions,credit=false)=>({
  initial:'pixel',credit,detail:actions.map(d=>({d})),
  work:actions.map(()=>({grounding:{edges:2},branches:1,spent:{edges:5},purpose:'selection',retained:1}))
});
test('no comparison beyond the first different public command',()=>{
  const x=run([1,2,3]),y=run([1,4,3]);
  y.work[1].spent.edges++;
  y.detail[2].hypothesis={question:{sites:[1]}};
  y.work[2].retained++;
  const d=contrast(x,y);
  assert.deepEqual(d.change,{at:2,left:2,right:4,selection:true,sameGround:true,sameCost:false});
  assert.equal(d.ask,null);assert.equal(d.restriction,null);assert.equal(d.ground,2);
  assert.throws(()=>contrast(x,{...y,initial:'other'}));
  assert.equal(compareGoals(x,y,[null,null,{focus:1}],[null,null,null]).objective,null);
});
test('different set size, derivation and chosen target have different dates',()=>{
  const x=run([1,2,3]),y=run([1,2,3]);y.work[0].retained=2;
  const a={witness:'a',focus:1,condition:[4]},b={...a,witness:'b'};
  const change=compareGoals(x,y,[a,a,a],[a,b,{...a,condition:[5]}]);
  assert.deepEqual([change.restriction,change.plan,change.objective.at,change.op],[1,2,3,null]);
  const proof={attempts:[{terms:{goal:[1]}}],project:{basis:[{focus:1}]}};
  assert.equal(choice({proof}),null);
  proof.attempts[0].terms.trace=[[1,2]];
  assert.equal(choice({proof}).focus,1);
});
test('interaction requires both views, never just two independent wins',()=>{
  const keys=['base','a','b','ab'];
  const item=s=>Object.fromEntries(keys.map((k,i)=>[k,run([1],s[i]==='1')]));
  const c=crossed([{i:1,control:'same',pair:[item('0111'),item('0001')]}],keys);
  assert.deepEqual(c.score,[0,0,0,1]);
  assert.equal(c.interaction,1);assert.deepEqual(c.cells,{'0001':[[1,'same']]});
});

test('the measured site changes and the adverse case survive paired inspection',async()=>{
  const {read}=await import('../../scripts/unified/harness.mjs');
  const {options}=await import('../../scripts/unified/converse-results.mjs');
  const {entries,report}=read(options.asset);
  for(const [name,p,c] of [['priced','ask','previous'],['paid','fullAsk','full']]){
    const rows=report[name].switches[p+'/'+c].changes;
    for(const {i,control,view,ask,change}of rows){
      const result=entries[i].outcomes.find(t=>t.control===control).cases[view].results;
      const sites=k=>result[k].detail[ask-1].hypothesis?.question?.sites;
      assert.notDeepEqual(sites(c),sites(p));
      assert(ask<=change.at&&change.at<=ask+2);
      if(name==='paid')assert(change.sameGround);
    }
  }
  const all=entries.flatMap(t=>t.outcomes.flatMap(o=>o.cases.map(v=>v.results)));
  for(const r of all){
    assert.deepEqual(r.direct.actions,r.model.actions);
    assert.deepEqual(r.ask.actions,r.model.actions);
  }
  const cases=entries.slice(0,40).map(t=>t.outcomes.find(o=>o.control==='tide').cases);
  const wins=(i,k)=>cases[i].every(r=>r.results[k].credit);
  const only=(a,b)=>cases.flatMap((_,i)=>wins(i,a)&&!wins(i,b)?[i]:[]);
  assert.deepEqual(only('previous','model'),[28]);
  assert.equal(only('model','previous').length,4);
  assert.equal(only('simple','model').length,5);
  assert.equal(only('model','simple').length,0);
});
