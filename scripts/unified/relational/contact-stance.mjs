// Finite C control. Discrete contacts are compared with actual single push
// transitions. It does not ask whether a particular actor can get there.
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {read,save,digest} from '../harness.mjs';
import {blocked} from '../../../src/gsa/knowledge/common/scope-affinity.mjs';
import {geometry,advance} from '../../../src/gsa/knowledge/common/surface-facts.mjs';

export const asset='docs/unified/evidence/U913a-stance.json.gz';
export function examine(){
  const observations=[],totals={clear:0,blocked:0,charged:0,attempts:0,viable:0,bridge:0,geometricOnly:0};
  for(const w of [5,7])for(const kind of ['crates','threats']){
    const p=(w*w-1)/2;
    for(let mask=0;mask<256;mask++){
      const pool={w,walls:[],water:[],gates:[],conditions:[],reflectors:[],disproved:[]};
      const s={turn:0,agents:[],crates:[],mirrors:[],threats:[],bridges:[]};
      s[kind]=[p];
      const allowed=new Set();
      for(const [i,pos]of [p-w,p+w,p-1,p+1].entries()){
        const material=mask>>(2*i)&3;
        if(material===1)pool.walls.push(pos);
        if(material>=2)pool.water.push(pos);
        if(material===3)s.bridges.push(pos);
        if(material===0||material===3)allowed.add(pos);
      }
      const g=geometry({places:Array(w*w),pool});
      const verdict=blocked(g,s,{unmet:[0],available:[p]},n=>{totals.charged+=n;return true});
      const moved=[];
      for(let d=1;d<=4;d++){
        const stance=p-g.delta[d];
        if(!allowed.has(stance))continue;
        const y=advance(g,{...s,agents:[stance]},d,[{translation:true,from:[1,0],to:[2,0]}]);
        totals.attempts++;
        if(y?.[kind].includes(p+g.delta[d]))moved.push(d);
      }
      if(!!verdict.geometric.length!==!moved.length)totals.geometricOnly++;
      assert.equal(verdict.pressure,!moved.length);
      assert.equal(verdict.ordinary,Number(!!moved.length));
      totals.viable+=moved.length;
      totals[moved.length?'clear':'blocked']++;
      if(moved.some(d=>s.bridges.includes(p-g.delta[d])||s.bridges.includes(p+g.delta[d])))
        totals.bridge++;
      observations.push([w,kind,mask,moved]);
    }
  }
  return {size:observations.length,totals,hash:digest(observations)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const a=examine();
  if(process.argv[2]==='--write'){assert(!existsSync(asset));save(asset,a)}
  assert.deepEqual(a,read(asset));
  console.log(a.size,a.hash,a.totals);
}
