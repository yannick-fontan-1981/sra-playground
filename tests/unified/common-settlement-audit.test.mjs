import {test} from 'node:test';
import assert from 'node:assert/strict';
import {session} from '../../scripts/unified/continuing-isolate.mjs';
import {auditSeries} from '../../scripts/unified/continuing-examiner.mjs';
import {emptyPacket} from '../../src/gsa/knowledge/common/deposits.mjs';

// Hand constructed, outside the seeded series. Pay and settle, undo,
// settle the two renewing positions, then settle the consuming position.
const spec={base:'manual',horizon:9,quantity:1,rollback:true,keys:{common:[['aligned',true]],pivot:['echo',true]},drawing:{inks:[0,3,5,11,1,12,6],positions:[{x:12,y:12},{x:33,y:12,upright:true,cross:true},{x:18,y:32}],motion:0,half:2,release:3,bank:true},sites:[0,1,2].map(j=>({surface:'vessel',aligned:true,equal:!!j,parallel:!!j,echo:j===0,lock:false,deferred:true,mode:'ordinary'}))};

test('an intermediate hold must account for a future rollback and its exact price',async()=>{
  await session(async({play,configure})=>{
    await configure(emptyPacket(),{},false);
    const t=await play(spec,new Map());
    assert.equal(t.credit,true);
    assert.equal(t.commands,9);
    assert.deepEqual(t.steps.map(e=>e.action.d),[6,3,7,6,3,6,3,6,3]);
    assert.equal(auditSeries([spec],[t])[0].ruined,null);
    const insufficient={...spec,horizon:8};
    const r=await play(insufficient,new Map());
    assert.equal(r.credit,false);
    const [a]=auditSeries([insufficient],[r]);
    assert(a.reachable);
    assert.equal(a.ruined,1);
  });
});
