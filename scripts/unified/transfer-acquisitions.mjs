import {checkAcquisition,readiness,considerSharing} from '../../src/gsa/factors/acquisitions.mjs';
import assert from 'node:assert/strict';

// A receiver can re-arm when uncovered, on reconfiguration, after an
// independent delay or never. Obscure either observation and vary delay.
export function auditSharing(){
  let samples=0,unknown=0,retained=0,revoked=0,pending=0;
  for(const cycle of ['uncover','change','later','stable'])for(let delay=1;delay<=8;delay++)
  for(let mask=0;mask<8;mask++){
    const item={contact:0};
    let revokedAt;
    const fire={uncover:1,change:2,later:2+delay,stable:Infinity}[cycle];
    for(let i=1;i<=2+delay;i++){
      const visible=i===1?!(mask&1):i===2?!(mask&2):i===2+delay?!(mask&4):false;
      const requested=visible&&i>=fire;
      const prior=readiness(item);
      const test=considerSharing(item,{visible,modifies:true,retarget:true,observable:true});
      assert.equal(test.probe,visible&&prior==='released');
      const result=checkAcquisition(item,i,{requested,vacant:visible&&!requested,changed:i>=2});
      if(!visible){assert(!result);assert.equal(readiness(item),prior)}
      if(requested){
        assert.equal(result.event,'returned');
        if(result.revoked!=null)revoked++;
        revokedAt=i;
        break;
      }
      if(result?.event==='retained'){
        assert(!(mask&1)&&i>=2&&i<fire);
        retained++;
      }
    }
    if(!revokedAt){
      if(readiness(item)==='retained')assert(fire>2&&!(mask&1));
      else unknown++;
    }else pending++;
    samples++;
  }
  return {samples,retained,unknown,revoked,pending};
}
