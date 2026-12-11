import test from 'node:test';
import assert from 'node:assert/strict';
import {createResourceChainReading} from '../src/sic/resource-chain-reading.ts';

const clone=x=>structuredClone(x);
function chain({shift=0,colors=[1,2],mirror=false}={}){
  const palette=['#FFFFFF','#1E93FF','#F93C31','#000000'];
  const at={10:[3+shift,4+shift],11:[3+shift,(mirror?5:3)+shift],12:[2+shift,4+shift],13:[1+shift,4+shift]};
  const nodes=Object.fromEntries(Object.entries(at).map(([k,v])=>[k,v]));
  const slot=[9,9,10,10];let s={at:10,energy:50,held:0,objects:[-1,11],opened:0,charged:true};
  const frame=p=>{
    const rows=Array.from({length:12},()=>Array(12).fill(0));
    const [y,x]=nodes[p.at];rows[y][x]=3;
    if(p.held!==null)rows[9][9]=colors[p.held];
    return rows;
  };
  const specs=[
    {kind:'deposit',input:5,to:10,held:null,objects:[10,11],object:0,milestone:'pick',next:11},
    {kind:'walk',input:mirror?4:3,to:11,object:1,milestone:'pick',next:11},
    {kind:'pick',input:5,to:11,held:1,objects:[10,-1],object:1,milestone:'unlock',next:12,crossing:12},
    {kind:'walk',input:mirror?3:4,to:10,milestone:'unlock',next:12},
    {kind:'unlock',input:1,to:12,held:null,object:1,milestone:'pick',next:10,crossing:12,opened:1},
    {kind:'walk',input:2,to:10,object:0,milestone:'pick',next:10},
    {kind:'pick',input:5,to:10,held:0,objects:[-1,-1],object:0,milestone:'unlock',next:13,crossing:13},
    {kind:'walk',input:1,to:12,milestone:'unlock',next:13},
  ];
  return specs.map((q,i)=>{
    const p={...s,at:q.to,energy:s.energy-1,objects:q.objects??s.objects,held:'held'in q?q.held:s.held,opened:q.opened??s.opened};
    const before=frame(s),after=frame(p),f={kind:q.kind,input:'ACTION'+q.input,
      milestone:q.milestone,milestoneAt:nodes[q.next],current:nodes[s.at],expected:nodes[p.at],
      target:nodes[q.kind==='walk'?q.next:p.at],goal:nodes[13],crossing:q.crossing?nodes[q.crossing]:null,
      known:q.kind!=='deposit',recalled:false,reusable:false,retentionProven:false,projectedRoute:true,opaqueDisplay:false,
      sourceState:{before:s,projected:p},beforeEnergy:s.energy,afterEnergy:p.energy,remaining:specs.length-i+2,
      inventoryBefore:[s.held],inventoryAfter:[p.held],slotBoxes:[slot],freeSlots:s.held===null?1:0};
    if(q.object!==undefined){f.objectIndex=q.object;f.objectColor=colors[q.object];
      if(s.objects[q.object]>=0)f.objectAt=nodes[s.objects[q.object]];}
    s=p;
    return {sequence:30+i,command:{id:q.input},palette,choice:{criterion:'inventory-access.object-match-slot-and-reserve.v1',facts:f,evidence:['prior observation']},
      publicBefore:{level:3,frame:before,availableActionIds:[1,2,3,4,5]},
      publicAfter:{level:3,frame:after,frames:[after],availableActionIds:[1,2,3,4,5]},officialCompletion:false,
      receipt:{nativeCheck:{matched:true,reason:'inventory_route_return_observed'}}};
  });
}
const run=rows=>{const read=createResourceChainReading();return rows.map(read);};
test('placement, different pickup, crossing and recovery remain distinct',()=>{
  const out=run(chain());
  assert.match(out[0].reason,/only slot holds.*next pickup/);
  assert.match(out[0].reason,/Try Space.*would keep it available/);
  assert.equal(out[2].reason,undefined,'first pickup of a different item is not recovery');
  assert.match(out[3].reason,/Carry the red object in slot 1/);
  assert.match(out[4].reason,/If this crossing empties the slot.*recover the blue object/);
  assert.match(out[5].reason,/crossing.*emptied slot 1.*Return for the blue object/);
  assert.match(out[6].reason,/earlier deposit.*while the other passage was opened/);
  assert.match(out[7].reason,/Carry the blue object in slot 1/);
  assert.ok(out.every(v=>!v.result&&!v.expectation),'only pre-command reasons are proposed');
});
test('the same relations transfer to another location and swapped colors',()=>{
  const out=run(chain({shift:1,colors:[2,1]}));
  assert.match(out[0].reason,/red object/);
  assert.match(out[5].reason,/red object left at row 5, column 6/);
  assert.match(out[6].reason,/put it back in slot 1/);
});
test('a mirrored approach changes the commands without changing the relation',()=>{
  const rows=chain({mirror:true,colors:[2,1]}),out=run(rows);
  assert.equal(rows[1].command.id,4);assert.equal(rows[3].command.id,3);
  assert.match(out[3].reason,/Left should take/);
  assert.match(out[4].reason,/recover the red object/);
});
test('missing evidence and inconsistent projected slots are rejected',()=>{
  for(const alter of [r=>r.choice.evidence=[],r=>r.choice.facts.sourceState.projected.held=0,
    r=>r.choice.facts.sourceState.projected.objects[0]=11,r=>r.choice.facts.opaqueDisplay=true,
    r=>r.choice.facts.inventoryBefore=[0,0],r=>r.publicBefore.frame[9][9]=0]){
    const row=chain()[0];alter(row);assert.deepEqual(createResourceChainReading()(row),{});
  }
});
test('the current forecast does not read future success',()=>{
  const a=chain()[0],b=clone(a);b.receipt.nativeCheck.matched=false;b.publicAfter.frames=[];
  assert.deepEqual(createResourceChainReading()(a),createResourceChainReading()(b));
});
test('a contradicted placement cannot become a remembered recovery',()=>{
  const rows=chain();rows[0].receipt.nativeCheck.matched=false;
  const out=run(rows);assert.equal(out[4].reason,undefined);assert.equal(out[5].reason,undefined);assert.equal(out[6].reason,undefined);
});
test('a sequence gap, a different frame or a different level clears history',()=>{
  for(const alter of [r=>r.sequence+=1,r=>r.publicBefore.frame[0][0]=2,r=>r.publicBefore.level+=1]){
    const rows=chain();alter(rows[5]);const out=run(rows);
    assert.equal(out[5].reason,undefined);assert.equal(out[6].reason,undefined);
  }
});
test('an ambiguous carried object and an inconsistent command give no new reason',()=>{
  const rows=chain();rows[3].choice.facts.inventoryBefore=[1,1];assert.equal(run(rows)[3].reason,undefined);
  const other=chain();other[3].command.id=1;assert.equal(run(other)[3].reason,undefined);
});
test('an unsupported retained-object crossing does not assert consumption',()=>{
  const rows=chain();rows[4].choice.facts.reusable=true;
  rows[4].choice.facts.inventoryAfter=[1];rows[4].choice.facts.sourceState.projected.held=1;
  assert.equal(run(rows)[4].reason,undefined);
});
test('an old freed slot does not explain a later placement and recovery',()=>{
  const rows=chain().slice(0,7),pickup=rows.at(-1),deposit=clone(rows[0]);
  const before=pickup.choice.facts.sourceState.projected;
  const placed={...clone(before),energy:before.energy-1,held:null,objects:[before.at,-1]};
  deposit.sequence=pickup.sequence+1;deposit.publicBefore.frame=clone(pickup.publicAfter.frame);
  deposit.publicAfter.frame=clone(deposit.publicBefore.frame);deposit.publicAfter.frame[9][9]=0;
  deposit.publicAfter.frames=[deposit.publicAfter.frame];
  Object.assign(deposit.choice.facts,{sourceState:{before,projected:placed},beforeEnergy:before.energy,
    afterEnergy:placed.energy,inventoryBefore:[0],inventoryAfter:[null],freeSlots:0});
  const recovery=clone(pickup),after={...clone(placed),energy:placed.energy-1,held:0,objects:[-1,-1]};
  recovery.sequence=deposit.sequence+1;recovery.publicBefore.frame=clone(deposit.publicAfter.frame);
  recovery.publicAfter.frame=clone(pickup.publicAfter.frame);recovery.publicAfter.frames=[recovery.publicAfter.frame];
  Object.assign(recovery.choice.facts,{sourceState:{before:placed,projected:after},beforeEnergy:placed.energy,
    afterEnergy:after.energy,inventoryBefore:[null],inventoryAfter:[0],freeSlots:1});
  const out=run([...rows,deposit,recovery]);assert.equal(out.at(-1).reason,undefined);
});
