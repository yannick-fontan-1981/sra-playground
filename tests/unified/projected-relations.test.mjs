import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {combined,prepare} from '../../src/gsa/factors/projected-relations.mjs';
import {assess,train} from '../../scripts/unified/credit-use-audit.mjs';
import {options,positions} from '../../scripts/unified/credit-experiments.mjs';

const frame=x=>Array.from({length:9},(_,j)=>Array.from({length:14},(_,i)=>j===4?i===x?11:i===7?8:1:2));
const turn=t=>t[0].map((_,i)=>t.map(r=>16-r[i]).reverse());
const scale=f=>f.flatMap(row=>[1,2,3].map(()=>row.flatMap(v=>[v,v,v])));
const flags=t=>combined.filter((_,i)=>t.combined&(1<<i));
test('a projection distinguishes making contact, drawing nearer and retreating',()=>{
  const run=prepare(scan(frame(5)),{d:4},scan(frame(6)));
  const transformed=prepare(scan(scale(turn(frame(5)))),{d:2},scan(scale(turn(frame(6)))));
  const forward=run({d:4});
  assert.equal(forward.combined,transformed({d:2}).combined);
  assert.equal(run({d:3}).combined,transformed({d:1}).combined);
  for(const fact of ['new contact','whole receiver','approach','aligned subject','repeat'])
    assert(flags(forward).includes(fact));
  assert(!flags(forward).includes('return'));
  const prior=prepare(scan(frame(3)),{d:4},scan(frame(4)))({d:4});
  assert(flags(prior).includes('approach')&&!flags(prior).includes('arrive'));
  assert(flags(run({d:3})).includes('return'));
  assert(!flags(run({d:1})).includes('approach'));
  assert(!flags(prepare(scan(frame(5)),{d:4},scan(frame(5)))({d:4})).includes('arrive'));
});
test('a changed control can be offered independently from a repeated command',()=>{
  const before=frame(4),after=frame(5),menu=[1,2,3,4,6];
  const optionsAfter=options(before,menu,{action:4},after,menu);
  assert.equal(optionsAfter.filter(t=>t.action===4).length,1);
  assert(optionsAfter.some(t=>t.point?.x===5&&t.point?.y===4));
  assert(!options(before,menu,{action:4},after,[1,2,3]).some(t=>t.action===4||t.action===6));
  const changed=prepare(scan(before),{d:4},scan(after))({d:6,p:[5,4]});
  assert(flags(changed).includes('transfer')&&flags(changed).includes('new input'));
});
test('sampling cannot cross two episodes or add information to predictions',()=>{
  const examples=[false,true,false,false,false,true,false,true].map(credit=>({credit}));
  assert.deepEqual(positions(examples),[0,3,4]);
  const reveal=prepare(scan(frame(5)),{d:4},scan(frame(6)));
  const choices=[1,2,3,4].map((d,index)=>({index,masks:reveal({d}),repeat:d===4,marks:{credit:Number(d===4)}}));
  const trees=train(Array.from({length:8},()=>({tasks:[{choices}]})),'credit');
  const a=assess({choices},trees);
  const b=assess({i:5,end:true,later:true,teacher:true,choices:choices.map(c=>({...c,marks:{credit:1-c.marks.credit}}))},trees);
  assert.deepEqual(a.votes,b.votes);
  assert.equal(a.expected.credit.combined,1);
  assert.equal(b.expected.credit.combined,0);
});

import {read,digest,evidence} from '../../scripts/unified/harness.mjs';
test('the same nominations are used for all the consequences of interest',()=>{
  const {summary,details,records}=read(evidence+'U436b-uses.json.gz');
  assert.equal(summary.protocol,digest(read(evidence+'U436a-protocol.json')));
  assert.equal(summary.evidence,digest(records.map(t=>digest(t))));
  assert.deepEqual(read(evidence+'U436b-uses.json'),summary);
  for(const [i,g]of details.entries()){
    const source=records[i];assert.equal(g.code,source.code);
    for(const t of g.tasks){
      const trials=source.records.find(s=>s.i===t.i).trials;
      for(const [j,x]of t.choices.entries()){
        const q=trials[j],m=x.marks;
        assert.equal(!!m.credit,q.after.credit>0);assert.equal(!!m.reset,q.witness[0]===q.witness[4]);
        assert.equal(!!m.distinct,q.jointCredit>0);
      }
      const {votes,expected}=assess(t,g.trees);
      assert.deepEqual(t.votes,votes);assert.deepEqual(t.expected,expected);
    }
  }
});
