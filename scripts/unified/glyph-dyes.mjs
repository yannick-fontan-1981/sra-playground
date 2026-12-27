// Experimental presentation only. Recode sign pigments in the two
// offers and the accumulated signs. Preserve the actual meters and
// action space. Check the inverse on each image, including animations.
import assert from 'node:assert/strict';
import {decant} from '../../src/gsa/factors/meters.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';

function* permutations(items,prefix=[]){
  if(!items.length)yield prefix;
  for(const x of items)yield* permutations(items.filter(t=>t!==x),prefix.concat(x));
}
export function table(view){
  const g=decant(scan(view.frame),view.availableActionIds,true);
  assert(g);
  const actual=g.meters.map(t=>t.ink),occupied=new Set(view.frame.flat());
  const unused=Array.from({length:16},(_,i)=>i).filter(k=>!occupied.has(k)).slice(0,actual.length);
  assert.equal(unused.length,actual.length);
  return [actual,unused].flatMap((inks,k)=>[...permutations(inks)].map((labels,i)=>
    ({actual,labels,kind:k?'unrelated':i?'misleading':'ordinary',index:i})));
}
function convert(setup){
  const {actual,labels}=setup;
  const forward=new Map(actual.map((x,i)=>[x,labels[i]]));
  for(const [i,t]of labels.entries())if(!forward.has(t))forward.set(t,actual[i]);
  const inverse=new Map([...forward].map(([x,y])=>[y,x]));
  assert.equal(inverse.size,forward.size);
  return {forward,inverse};
}
export function dye(setup){
  const {forward,inverse}=convert(setup);
  function pixels(frame,g){
    const matrix=frame.map(r=>r.slice()),pitch=g.frame.w/g.w;
    assert(Number.isSafeInteger(pitch));
    for(const region of g.regions)for(const [x,y]of region){
      for(let i=0;i<pitch;i++)for(let j=0;j<pitch;j++){
        const [u,v]=g.frame.point([x*pitch+i,y*pitch+j]);
        const before=frame[v][u],after=forward.get(before);
        if(after!=null){
          assert.equal(inverse.get(after),before);
          matrix[v][u]=after;
        }
      }
    }
    return matrix;
  }
  return {kind:'separate-labels',pixels,render(packet){
    const g=decant(scan(packet.frame),packet.availableActionIds,true);
    if(!g)return packet;
    const frame=pixels(packet.frame,g);
    assert.deepEqual(g.meters.map(t=>t.ink),setup.actual);
    return {...packet,frame};
  }};
}
