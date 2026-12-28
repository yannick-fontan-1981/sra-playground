import assert from 'node:assert/strict';
import {publicCarrier,destination} from '../../src/gsa/factors/carrier.mjs';
import {Deferred} from '../../src/gsa/factors/deferred.mjs';

// Insert unrelated objects before, after and between the visible parts.
// Test non-geometric interruptions independently of reassignment.
export function scopeResumption(){
  let probes=0,rebound=0,stale=0,resumed=0,versions=0;
  for(let n=1;n<=7;n++)for(let offset=0;offset<=8;offset++)for(let j=0;j<4;j++){
    const parts=Array.from({length:n},(_,i)=>({i,signature:'part/'+(i*3+n)}));
    const current={parts,center:[n,5],rate:3,members:parts.map(t=>t.i),pose:p=>p[0],
      consistent:p=>p.every(([x,y],i)=>x===i*2+1&&y===j)};
    const delta={pairs:parts.map(old=>({old,now:{p:[old.i*2+1,j]}}))};
    const projected={...current,parts:parts.map(t=>({...t,i:t.i+offset*(t.i+1)}))};
    const matched=publicCarrier(projected,[current]);
    assert.deepEqual(destination(matched,delta),[1,j]);
    if(!destination(projected,delta))rebound++;
    projected.parts[j%n].signature='other';
    assert(!publicCarrier(projected,[current]));
    stale++;
    const ledger=new Deferred(),first={target:['demand',n],value:[n,j],version:0,proof:'a',
      operation:['treat',offset],request:true};
    ledger.execute(first,'x');
    for(let wait=0;wait<=offset;wait++)
      ledger.execute({...first,operation:['prepare',wait],request:false},wait+1);
    assert.equal(ledger.inspect(first).wait,offset+1);
    if(j%2){
      ledger.execute({...first,version:1,value:[],visible:true},'changed');
      assert.equal(ledger.inspect(first),undefined);
      versions++;
    }else{
      ledger.execute(first,'back');
      assert(ledger.result(first,true,'actual').verified);
      resumed++;
    }
    probes++;
  }
  return {probes,rebound,stale,resumed,versions};
}
