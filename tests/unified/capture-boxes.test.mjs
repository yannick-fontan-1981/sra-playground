import test from 'node:test';
import assert from 'node:assert/strict';
import {indices} from '../../src/gsa/factors/collections.mjs';
import {captureBoxes,addressTest,addressUpdate,addressProbe} from '../../src/gsa/factors/response-domains.mjs';

// Independent construction by assigning each gap pixel to a neighbour.
// 0 inactive, 1 next, 2 previous, 3 and 4 split with opposite tie breaks.
function field(w,h,a,b,gx,gy){
  const dx=a+gx,dy=b+gy,boxes=[],names=new Map();
  for(const i of indices(w*h)){
    if(i%7===2||i%11===5)continue;
    const x=dx*(i%w),y=dy*Math.floor(i/w);
    names.set(i,boxes.length);
    boxes.push([x,y,x+a-1,y+b-1]);
  }
  function axis(p,n,s,m){
    const k=Math.floor(p/s),offset=p-s*k;
    if(offset<n)return k;
    const d=offset-n+1,f=s-offset;
    if(!m)return;
    if(m===1)return k+1;
    if(m===2)return k;
    if(d===f)return m===3?k+1:k;
    return d<f?k:k+1;
  }
  const hit=([x,y],mx,my)=>{
    const u=axis(x,a,dx,mx),v=axis(y,b,dy,my);
    return u>=0&&u<w&&v>=0&&v<h?names.get(u+v*w)??-1:-1;
  };
  const points=[];
  for(let x=-gx;x<w*dx;x++)for(let y=-gy;y<h*dy;y++)points.push([x,y]);
  return {boxes,points,hit};
}
test('induce two independent boundary conventions and transfer to other scales and sparse sites',()=>{
  const source=field(4,3,2,3,3,5);
  const targets=[field(4,6,5,2,4,2),field(6,4,1,6,1,3),field(3,5,2,4,7,3)];
  for(const x of indices(5))for(const y of indices(5)){
    let bank=captureBoxes(source.boxes),seen=0;
    while(bank.length>1){
      const probe=addressProbe(bank,source.points);
      assert(probe);
      const p=probe.p;
      bank=addressUpdate(bank,p,source.hit(p,x,y));
      seen++;
    }
    assert.equal(bank.length,1);assert(seen>0&&seen<15);
    for(const t of targets){
      const chosen=captureBoxes(t.boxes).find(v=>v.name===bank[0].name);
      for(const p of t.points)assert.equal(chosen.locate(p),t.hit(p,x,y));
    }
  }
});
test('a one-pixel interval cannot always determine a wider convention',()=>{
  const t=field(3,3,2,2,1,1),u=field(3,3,2,2,5,5);
  let bank=captureBoxes(t.boxes);
  for(const p of t.points)bank=addressUpdate(bank,p,t.hit(p,2,2));
  assert.equal(bank.length,4);
  const transferred=captureBoxes(u.boxes).filter(t=>bank.some(v=>v.name===t.name));
  assert.equal(addressTest(transferred,[6,0]).prediction,undefined);
  assert.equal(addressTest(transferred,[6,0],i=>i<0?'idle':'either').outcomes.length,1);
  assert.equal(captureBoxes([[0,0,1,1],[2,3,4,5]]).length,0);
});
