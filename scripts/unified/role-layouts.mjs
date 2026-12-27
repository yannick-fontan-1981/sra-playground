// A reversible relayout in the evaluator. A row always moves together
// with its arguments. World objects and stock selectors stay in place.
import assert from 'node:assert/strict';
import {read,evidence,digest} from './harness.mjs';
import {alphabet} from './setting-alphabets.mjs';
import {designs,lens} from './setting-dictionaries.mjs';
import {ground} from '../../src/gsa/factors/setting-grounding.mjs';
import {scan,contains} from '../../src/gsa/factors/scene.mjs';

const range=n=>Array.from({length:n},(_,i)=>i);
const permutations=xs=>xs.length<2?[xs]:xs.flatMap(x=>permutations(xs.filter(y=>y!==x)).map(p=>[x,...p]));
export function frames(){
  const first=read(evidence+'U191r-interventions.json.gz')[0].initial;
  const z=ground(scan(first.frame));
  const {cards,w,h,step,zoom}=z.view;
  assert.equal(zoom,1);
  return {boxes:cards.map(t=>t.box),width:w,height:h,step,axis:z.memory.axis};
}
export function addresses({boxes,width,height,step,axis:{a,line,dir}},order){
  const span=a==='i'?height:width;
  assert.deepEqual(order.slice().sort((x,y)=>x-y),range(span));
  const inverse=range(span).map(x=>order.indexOf(x));
  const map=(p,pi)=>{
    const box=boxes.find(b=>contains(b,p));
    if(!box)return p;
    const [x,y,r,b]=box;
    if(p[0]===x||p[0]===r||p[1]===y||p[1]===b)return p;
    const k=a==='i'?0:1,j=1-k;
    const ix=i=>Math.floor((p[i]-box[i]-1)/step);
    if(dir*(ix(k)-line)<0)return p;
    const q=p.slice();
    q[j]+=(pi[ix(j)]-ix(j))*step;
    return q;
  };
  return {toPhysical:p=>map(p,order),toDisplay:p=>map(p,inverse)};
}
export function challenges(){
  const geometry=frames(),terms=alphabet();
  const n=geometry.axis.a==='i'?geometry.height:geometry.width;
  const positions=permutations(range(n));
  const substitutions=designs(terms).filter(t=>t.family==='collision');
  // Complete factorial over shape and relative address.
  return positions.flatMap((order,i)=>substitutions.map(sign=>({sign,shuffled:i!==0,order})));
}
export function relayout(d){
  const base=lens(alphabet(),d.sign),geometry=frames();
  const {toPhysical,toDisplay}=addresses(geometry,d.order);
  const show=(frame,f)=>frame.map((row,y)=>row.map((_,x)=>{
    const [u,v]=f([x,y]);return frame[v][u];
  }));
  return {kind:'contextual-operators',
    render(packet){
      const prepared=base.render(packet),frame=show(prepared.frame,toPhysical);
      assert.equal(digest(show(frame,toDisplay)),digest(prepared.frame));
      return {...prepared,frame};
    },
    physical(command){
      if(command.actionId!==6)return command;
      const p=[command.data.x,command.data.y],q=toPhysical(p);
      assert.deepEqual(toDisplay(q),p);
      return {...command,data:{...command.data,x:q[0],y:q[1]}};
    }};
}
