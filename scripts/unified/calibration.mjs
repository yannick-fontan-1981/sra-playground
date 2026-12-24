// Model calibration on public observations. The annotation is supplied to
// this diagnostic only. The action policy cannot import this material.
import assert from 'node:assert/strict';
import { readField } from '../../src/gsa/compass.mjs';
import { fieldKey, mechanics, filled } from '../../src/gsa/coupling.mjs';
import { read, evidence } from './harness.mjs';

const {total,images,trials,annotation}=read(evidence+'U55a-calibration.json.gz');
const properties=['sync','anchor','repel','effect','dark','pair'];
const controls=['model',...properties,'shadows'];
const translate=(rows,active)=>active?rows[0].map((_,i)=>rows.map(r=>(r[i]*7+3)%16).reverse()):rows;
const point=([x,y])=>[63-y,x];
const turn=[0,4,3,1,2,5];
const results=[];
for(const transform of [false,true]){
  const ink=p=>transform?(p*7+3)%16:p;
  const fields=images.map(img=>{
    const rows=img.match(/.{64}/g).map(r=>[...r].map(c=>parseInt(c,16)));
    const f=readField(translate(rows,transform));
    assert(f);
    return f;
  });
  const samples=trials.map(([i,act,j])=>{
    const {buttons,axes}=fields[i];
    let t;
    if(Array.isArray(act)){
      const [u,v]=transform?point(act):act;
      const index=buttons.findIndex(({x,y})=>x===u&&y===v);
      assert(index>=0);
      t=5+index;
    }else t=act===5?4:axes.indexOf(transform?turn[act]:act);
    assert(t>=0);
    return [fields[i],t,j==null?null:fields[j]];
  });
  const counts={};
  for(const omitted of controls){
    const rule={};
    for(const [c,r]of Object.entries(annotation)){
      const law=rule[ink(Number(c))]={...r};
      for(const prop of ['effect','pair','dark'])if(law[prop]!=null)law[prop]=ink(law[prop]);
      delete law[omitted];
    }
    let ok=0;
    for(const [{g,s},t,next]of samples){
      const m=mechanics(g,rule,{shadows:omitted!=='shadows'});
      const x=m.step(s,t)??s;
      if(next?!filled(g,x)&&fieldKey(next.s)===fieldKey(x):filled(g,x))ok++;
    }
    counts[omitted]=ok;
  }
  assert.equal(counts.model,trials.length);
  results.push(counts);
}
assert.deepEqual(results[0],results[1]);
console.log({total,images:images.length,pairs:trials.length,ends:trials.filter(x=>x[2]==null).length,counts:results[0]});
