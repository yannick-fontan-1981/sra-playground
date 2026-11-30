import assert from 'node:assert/strict';
import test from 'node:test';
import { loadRosterPhysics, playRosterWorld } from '../scripts/sic-roster-worlds.mjs';
import { sameViewCircuits, separateLaneControl, sharedArenaCandidates } from '../scripts/sic-shared-arenas.mjs';
import { arenaCertificate, actorsShareInitialFloor, searchArena } from '../scripts/sic-shared-arena-search.mjs';

const core=await loadRosterPhysics();
const limit={budget:32,stateCap:90000};

test('lanes with no common floor fail the shared-arena condition',()=> {
  const model=core.compileLevel(separateLaneControl());
  assert.equal(actorsShareInitialFloor(model,core.initialState(model)),false);
});

test('the unaligned optical room requires preparing the ray before reflecting across the water',()=> {
  const {spec}=[...sharedArenaCandidates()].find(room=>room.spec.id==='reflect-TM');
  const model=core.compileLevel(spec), nominal=searchArena(core,model,limit);
  assert.equal(nominal.status,'solved');
  const proof=arenaCertificate(core,model,nominal.actions);
  assert.equal(proof.complete,true);
  assert.ok(proof.sharedCells>=3);
  for(const without of ['pull','reflect','create_support']){
    assert.equal(searchArena(core,model,{...limit,without}).status,'bounded_exhausted');
  }
  assert.equal(searchArena(core,model,{...limit,order:{early:'pull',late:'reflect'}}).status,'bounded_exhausted');
  assert.equal(searchArena(core,model,{...limit,stateCap:1}).status,'state_cap');
});

test('exchanging two equally colored circuit bindings preserves the initial pixels',()=> {
  const [a,b]=sameViewCircuits();
  assert.notEqual(a.gates[0].circuit,b.gates[0].circuit);
  assert.deepEqual(playRosterWorld(core,a).observe().frame,playRosterWorld(core,b).observe().frame);
});
