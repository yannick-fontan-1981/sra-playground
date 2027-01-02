import assert from 'node:assert/strict';
import test from 'node:test';
import {screen,retain,willing} from '../../scripts/unified/readiness/opening-duty.mjs';
import {rooms} from '../../scripts/unified/readiness/initiative-room.mjs';
import {seal,screenedSeals} from '../../scripts/unified/readiness/relay.mjs';
import {digest} from '../../scripts/unified/readiness/admissions.mjs';

test('no game, control order, point or past score is needed to route the public menu',()=>{
  assert.equal(screen('motor',[6]).skip,true);
  assert.equal(screen('mixed',[6]).skip,false);
  assert.equal(screen('mixed',[1,6]).skip,true);
  assert.deepEqual(screen('prudent',[6,3,7]),screen('prudent',[7,3,6]));
  assert.equal(screen('proof',[6,3,7]).skip,false);
  assert.throws(()=>screen('pilot',[6]));assert.throws(()=>screen('motor',[]));
});
test('uncertain project is deferred, absence of a spare branch prevents a real cession',()=>{
  const x={contingent:true,solo:false,window:{present:true,horizon:6}};
  assert.equal(willing(retain('proof',x,5)),false);
  assert.equal(retain('proof',x,32),'last-right');
  assert.equal(retain('proof',{...x,solo:true},5),'sole-actor');
  assert.equal(retain('proof',{...x,contingent:false},5),'continuation');
  assert.equal(willing(retain('proof',{...x,contingent:false,window:{present:true,horizon:1}},5)),false);
  assert.equal(willing(retain('paid',x,32)),false);
  assert.throws(()=>retain('proof',x,33));
});
test('only the application entry changes, four passive modules added, course stays separate',async()=>{
  const {main,...x}=await rooms();
  assert.equal(main.manifest.seal,seal);
  for(const key of ['proof','paid']){
    const {manifest}=x[key];
    assert.equal(manifest.seal,screenedSeals[key]);assert.equal(digest(manifest.listing),manifest.seal);
    const live=new Map(manifest.listing);
    assert.equal(live.size,main.manifest.listing.length+4);
    for(const [p,h]of main.manifest.listing){
      if(p===main.entry)assert.notEqual(live.get(p),h);
      else assert.equal(live.get(p),h);
      live.delete(p);
    }
    assert.deepEqual([...live.keys()],[
      'scripts/unified/readiness/opening-duty.mjs','src/gsa/knowledge/common/commitment-window.mjs',
      'src/gsa/knowledge/common/initiative.mjs','src/gsa/knowledge/common/steering.mjs']);
  }
});
