import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {outlook,inspectEffect,attributes,validate,subjects} from '../../src/gsa/factors/recurrence.mjs';
import {candidate,verify} from '../../scripts/unified/precedence-probes.mjs';
import {observe} from '../../scripts/unified/teach-recurrence.mjs';
import {digest} from '../../scripts/unified/harness.mjs';

const world=(n,k=3,b=0)=>{
  const rows=Array.from({length:16},()=>Array(16).fill(b));
  for(let x=n;x<n+3;x++)for(let y=6;y<9;y++)rows[y][x]=k;
  return scan(rows);
};
const turn=s=>scan(s.rows[0].map((_,i)=>s.rows.map(a=>a[i])));
const frame=s=>s.rows.flat().map(i=>i.toString(16)).join('');
const x=world(2),y=world(5),z=world(8);
const demo=(s,d)=>({frame:frame(s),w:16,h:16,menu:[1,2,3,4],credit:false,d,ref:'seen'+d});

test('a command cannot be probed across a boundary, a restoration or a change of menu',()=>{
  const a=demo(x,4),b=demo(y,1);
  assert.equal(candidate([a,b],1,'repeat'),0);
  assert.equal(candidate([a,b],0,'repeat'),undefined);
  for(const invalid of [{credit:true},{d:'undo'},{d:'reset'}])
    assert.equal(candidate([{...a,...invalid},b],1,'repeat'),undefined);
  assert.equal(candidate([a,{...b,menu:[1]}],1,'repeat'),undefined);
  assert.equal(candidate([a,{...b,d:'undo'}],1,'repeat'),undefined);
  assert.equal(candidate([a,b],0),1);
  assert.throws(()=>candidate([a,b],1,'guess'));
});

test('a prospective repeated effect is invariant to a new palette and exchanged axes',()=>{
  const h=outlook(x,y,{d:4},[1,2,3,4]);
  assert(h.mask&(1<<attributes.indexOf('clearance')));
  const h2=outlook(turn(world(2,4,8)),turn(world(5,4,8)),{d:2},[1,2,3,4]);
  assert.equal(h2.mask,h.mask);
  assert.deepEqual(inspectEffect(h,y,z),{response:true,preserved:true});
  assert.deepEqual(inspectEffect(h,y,y),{response:false,preserved:false});
  assert.deepEqual(inspectEffect(h,y,x),{response:true,preserved:false});
  const next=outlook(y,z,{d:4},[1,2,3,4],h);
  assert(next.mask&(1<<attributes.indexOf('againSame')));
});

test('choosing differently does not label continuation as ineffective or contaminate its premises',()=>{
  const data={events:[demo(x,4),demo(y,1)]};
  const r={index:1,after:'alternative',same:false,credit:false,frame:frame(z)};
  const t=observe(data,[r]);
  const a=t.examples[0];
  assert(a.response&&a.preserved&&!a.preferred);
  assert.equal(t.passive.response.length,0);
  assert.equal(t.results.response[0].yes.length,1);
  const direct=observe({events:[demo(x,4),demo(y,4)]},[{...r,same:true}]);
  assert.equal(a.mask,direct.examples[0].mask);
  assert.equal(direct.passive.response[0].yes.length,1);
  const other=observe(data,[{...r,frame:frame(y)}]);
  assert.equal(a.mask,other.examples[0].mask);
  assert.equal(other.examples[0].response,false);
  const tie=observe(data,[{...r,after:'seen1',credit:true,frame:undefined}]);
  assert.equal(tie.results.preferred.length,0);
  assert.equal(tie.results.response.length,0);
  assert.equal(tie.counts.equivalent,1);
  assert.equal(tie.examples[0].mask,a.mask);
});

test('a repeat requires exact reconstruction on the teacher path',()=>{
  const a=demo(x,4),b=demo(y,1);
  const r={index:1,from:a.ref,reference:a.ref,same:false,credit:false,after:'other',frame:frame(z),restored:a.ref};
  const m={steps:[{after:a.ref},{after:b.ref}],hash:'signature'},events=[a,b];
  const check=t=>verify(m,{events},{hash:m.hash,end:b.ref,proof:digest([t]),rows:[t]},'repeat');
  assert(check(r));
  assert.throws(()=>check({...r,restored:'elsewhere'}));
  assert.throws(()=>check({...r,index:0}));
  const tree={belief:.5,yes:0,no:0};
  const models=Object.fromEntries(subjects.map(k=>[k,tree]));
  assert(validate(models));
  assert.throws(()=>validate({...models,identity:tree}));
  assert.throws(()=>validate({...models,response:{...tree,test:'identity',then:tree,else:tree}}));
});
test('a newly drawn mark is not stationary evidence for the next displacement',()=>{
  const extra=s=>{const rows=s.rows.map(r=>r.slice());rows[12][9]=3;return scan(rows)};
  const current=extra(y);
  const arrived=outlook(x,current,{d:4},[1,2,3,4]);
  assert(arrived.altered.has(current.label([9,12]).i));
  assert.equal(arrived.mask&(1<<attributes.indexOf('crossing')),0);
  const fixed=outlook(extra(x),current,{d:4},[1,2,3,4]);
  assert(!fixed.altered.has(current.label([9,12]).i));
  assert(fixed.mask&(1<<attributes.indexOf('crossing')));
});
test('the intervention, passive and chronology arms each keep the recipient group out',async()=>{
  const {read,evidence,sum}=await import('../../scripts/unified/harness.mjs');
  const {mentors}=await import('../../scripts/unified/distill-records.mjs');
  const {trainingPacket}=await import('../../scripts/unified/panel.mjs');
  const {recurrenceFor}=await import('../../scripts/unified/teach-recurrence.mjs');
  const {build}=await import('../../scripts/unified/teach-alignment.mjs');
  const bank=read(evidence+'U28-bank.json.gz'),r=read(evidence+'U81-recurrence.json.gz');
  const a=read(evidence+'U82-alignment.json.gz');
  assert.equal(r.mentors,digest(mentors));
  assert.equal(r.partition,digest(bank.identities));
  assert.equal(a.partition,r.partition);
  assert.equal(sum(Object.values(r.records),v=>v.examples.length),8098);
  for(const m of mentors){
    const t=r.records[m.code];
    assert.equal(t.hash,m.hash);
    assert.equal(a.records[m.code].hash,m.hash);
    assert.equal(a.records[m.code].count,t.examples.length);
    for(const p of t.examples){
      assert.equal(m.steps[p.index].level,m.steps[p.index-1].level);
      if(p.equivalent)assert(!p.comparable);
    }
    for(const q of a.records[m.code].observations)for(const v of q.claims){
      assert(v.k>0&&Number.isInteger(v.k));
      if(['stopped','credit'].includes(v.status))assert.equal(v.k,q.n);
    }
  }
  assert.deepEqual(build(a.records,bank.cohorts),{folds:a.folds,totals:a.totals});
  for(const [i,{test,train}] of bank.cohorts.entries()){
    const f=r.folds[i];
    assert.deepEqual(f.test,test);
    assert.deepEqual(f.donors,train.filter(c=>c in r.records));
    assert.equal(digest(f.models),f.hash);
    assert.equal(digest(f.control),f.comparison);
    assert.equal(digest(f.passive),f.observedHash);
    assert.deepEqual(f.models.preferred,f.passive.preferred);
    for(const c of test){
      assert(!f.donors.includes(c));
      assert.deepEqual(recurrenceFor(c),f.models);
      assert.deepEqual(recurrenceFor(c,true),f.control);
      assert.deepEqual(recurrenceFor(c,'passive'),f.passive);
    }
    const packet=async suffix=>(await trainingPacket('factoredregistration'+suffix,test[0]))[0];
    assert.deepEqual((await packet('')).recurrence,f.models);
    assert.deepEqual((await packet('withoutstreak')).recurrence,f.control);
    assert.deepEqual((await packet('withoutpassive')).recurrence,f.passive);
    assert(!('recurrence' in await packet('withoutrecurrence')));
  }
});
