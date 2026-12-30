import {test} from 'node:test';
import assert from 'node:assert/strict';
import {requirements,verifyRequirements} from '../../src/gsa/factors/witness-conditions.mjs';
import {forecastView,projectedReading} from '../../src/gsa/factors/projected-witnesses.mjs';
import {scan,key} from '../../src/gsa/factors/scene.mjs';

function scene(keys,groups){
  return keys.map((role,i)=>({role,claims:[{id:'anchor/'+role,value:role,part:0},...groups.flatMap((members,id)=>
    members.includes(role)?[{id,value:role,part:id+1}]:[])]}));
}
const permutations=xs=>xs.length?xs.flatMap(x=>permutations(xs.filter(y=>x!==y)).map(a=>[x,...a])):[[]];
test('the ordering is established from joint readings, independently of participant labels and listing order',()=>{
  for(const keys of [['x','who','z'],[7,0,4,6]]){
    const groups=keys.flatMap((a,i)=>keys.slice(i+1).map(b=>[a,b])).concat([keys]);
    for(const order of permutations(keys))for(const listed of permutations(keys)){
      const writers=scene(listed,groups);
      const read=id=>typeof id==='string'?keys.find(x=>id==='anchor/'+x):order.find(x=>groups[id].includes(x));
      const plan=requirements(writers),proof=verifyRequirements(plan,read);
      assert.equal(proof.status,'compatible');assert.equal(proof.confirmed,0);
      const again=requirements(writers,proof.next,'keep');
      assert.equal(again.summary.predicted,groups.length);
      assert.equal(verifyRequirements(again,read).confirmed,groups.length);
      assert.equal(verifyRequirements(requirements(writers,proof.next,'reverse'),read).reason,'precedence');
      assert.equal(verifyRequirements(requirements(writers,{},'strict'),read).reason,'incomplete');
      assert.equal(verifyRequirements(requirements(writers,{},'fixed'),read).status==='compatible',order.join()===listed.join());
    }
  }
});
test('reject cycles even when each individual reading has a possible explanation',()=>{
  const q=requirements(scene(['a','b','c'],[['a','b'],['b','c'],['c','a']]));
  const result=verifyRequirements(q,id=>typeof id==='string'?id.at(-1):'abc'[id]);
  assert.deepEqual(result,{status:'contradicted',reason:'cycle'});
});
test('a hidden element is owed and must reappear when it moves away from the covering one',()=>{
  const subjects=scene(['A','B'],[['A','B']]);
  const get=id=>typeof id==='string'?id.at(-1):'A';
  const first=verifyRequirements(requirements(subjects),get);
  assert.equal(first.created,1);
  const second=verifyRequirements(requirements(subjects,first.next),get);
  assert.equal(second.continued,1);assert.equal(second.revealed,0);
  subjects[1].claims[1].id='free/B';
  const now=requirements(subjects,second.next);
  assert.equal(now.summary.overlaps,0);
  const third=verifyRequirements(now,get);
  assert.equal(third.revealed,1);assert.equal(third.covered,0);
  assert.equal(verifyRequirements(now,id=>id==='free/B'?'A':get(id)).reason,'unexpected value');
  subjects[1].claims.pop();
  assert.equal(verifyRequirements(requirements(subjects,second.next),get).reason,'missing witness');
});
test('a new writer has to be predicted, distinguishable, and positively witnessed',()=>{
  const base=scene(['a','b'],[['a','b']]);
  const get=id=>typeof id==='string'?id.at(-1):'a';
  assert.equal(verifyRequirements(requirements(base),()=>undefined).reason,'unreadable');
  assert.equal(verifyRequirements(requirements(base),id=>id===0?'x':get(id)).status,'contradicted');
  base[1].claims.shift();
  assert.equal(verifyRequirements(requirements(base),get).reason,'unwitnessed');
  base[1].claims[0].value='a';
  assert.equal(verifyRequirements(requirements(base),get).reason,'ambiguous');
  assert.throws(()=>requirements([...base,base[0]]));
  assert.throws(()=>requirements([{role:'a',claims:[...base[0].claims,...base[0].claims]}]));
});
test('build measurement obligations without seeing the result, verify public object identity afterwards',()=>{
  for(const w of [2,3,4,5]){
    const rows=Array.from({length:18},()=>Array(24).fill(0));
    for(const y of [13,14])rows[y].fill(6,3,3+w);
    rows[2][17]=5;rows[7].fill(2,5,18);rows[8].fill(3,5,18);
    const s=scan(rows),actor=s.label([3,13]);
    const binding={actor,goal:s.label([17,2]),field:s.inks.get(0)[0],signatures:[],stride:1};
    const pose={body:s.label([5,7]),partner:s.label([5,8])};
    const p=forecastView(binding,key([8+actor.p[0]-actor.x,7]),pose);
    assert.equal(p.plan.summary.overlaps,2*w);
    const after=structuredClone(rows);
    for(const y of [13,14])after[y].fill(0,3,3+w);
    after[8].fill(6,8,8+w);
    let answer=projectedReading(scan(after),binding,p);
    assert(answer.partial);assert.equal(answer.verdict.covered,2*w);
    after[8][8]=0;
    assert.equal(projectedReading(scan(after),binding,p).verdict.status,'contradicted');
  }
});
