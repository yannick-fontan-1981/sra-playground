import assert from 'node:assert/strict';
import test from 'node:test';
import {cohort,certify} from '../../scripts/unified/relational/diversion-world.mjs';
import {resourceWorld} from '../../scripts/unified/relational/resource-world.mjs';
test('indistinguishable laws until deposit and a real path afterwards where claimed',()=>{
  for(let k=0;k<12;k++){
    const entries=cohort(k.toString(16).padStart(40,'0'));
    for(let i=0;i<entries.length;i+=2){
      const [x,y]=entries.slice(i,i+2),a=certify(x),b=certify(y);
      assert.equal(x.id,y.id);
      assert.deepEqual([a.reachable,b.reachable],[true,y.bypass]);
      const g=resourceWorld(x),h=resourceWorld(y);
      let s=g.start,t=h.start;
      for(let j=0;j<a.first;j++){
        assert.deepEqual(g.frame(s),h.frame(t));
        s=g.move(s,{d:4});t=h.move(t,{d:4});
      }
      assert.notDeepEqual(g.frame(s),h.frame(t));
      assert.notEqual(a.after,b.after);
    }
  }
});
