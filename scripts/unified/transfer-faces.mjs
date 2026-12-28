import assert from 'node:assert/strict';
import {paintLayers,diffLayers} from '../../src/gsa/factors/opaque-layers.mjs';
import {projection,sample} from '../../src/gsa/factors/lattice-projection.mjs';
import {extension,faceTests,visibleFaces} from '../../src/gsa/factors/lattice-faces.mjs';
import {encoded} from '../../src/gsa/factors/collections.mjs';
import {key} from '../../src/gsa/factors/scene.mjs';

export function alternateSpaces(){
  let spaces=0,contacts=0,disappeared=0,coincident=0;
  for(const w of [2,4,6,10])for(const h of [2,6,12])for(const slant of [-4,-2,2,4])
    for(const sign of [-1,1])for(const inks of [[7,0,20],[2,2,2]]){
      const axes=[[0,-2*h],[w*sign,h+slant],[-w*sign,h-slant]];
      const sides=axes.map((p,i)=>{
        const mean=p.map(x=>x/2);
        return {mean,p:mean,cells:[mean],ink:inks[i]};
      });
      const input={axes,space:projection(axes),sample:sample(axes),
        model:{sides,board:[-256,-256,256,256]}};
      const root={cell:[0,0,0],origin:[0,0],depth:0,p:sides[0].p};
      const a=faceTests(input,[],root);
      assert.equal(a.previous,null);assert.equal(a.alternatives.length,3);
      assert.deepEqual(a.repeat.cell,[1,0,0]);spaces++;
      for(const i of [0,1,2])for(const j of [0,1,2])if(i!==j){
        const path=[root];
        for(const axis of [i,j,3-i-j]){
          const site=path.at(-1),p=site.origin.map((x,k)=>x+sides[axis].p[k]);
          const hit=visibleFaces(input,path).get(key(p));
          assert.deepEqual(hit.owner,site.cell);
          const next=extension(input,path,hit);
          assert.equal(next.axis,axis);assert(next.fits);
          contacts++;path.push(next);
        }
        assert.deepEqual(path.at(-1).cell,[1,1,1]);
        const under=visibleFaces(input,path.slice(0,-1)),over=visibleFaces(input,path);
        assert([...over.values()].every(t=>encoded(t.owner)!==encoded(root.cell)));
        if([...under.values()].some(t=>encoded(t.owner)===encoded(root.cell)))disappeared++;
        assert([...over.values()].some(t=>encoded(t.owner)===encoded(path.at(-1).cell)));
        coincident++;
      }
    }
  return {spaces,contacts,disappeared,coincident};
}

// A completely different projection. Overlap of opaque bars, a clipped
// viewport, identical labels owned by different layers, and arbitrary gaps.
export function screenTrials(){
  let trials=0,unseen=0,changed=0,ambiguous=0;
  for(const w of [3,5,9])for(let d=-4;d<=5;d++)for(const reverse of [false,true])
    for(const c of ['red','green'])for(const slots of [[0,1,2],[0,2,4],[1,3,5,6]]){
      const layers=[{id:0,left:1,c:'red'},{id:1,left:d,c}];
      const order=reverse?layers.slice().reverse():layers;
      const options={depth:t=>reverse?-t.id:t.id,within:([x])=>x>=0&&x<w,
        paint:t=>slots.map(i=>({point:[t.left+i,0],owner:t.id,c:t.c}))};
      const under=paintLayers(order.slice(0,1),options);
      const over=paintLayers(layers,options);trials++;unseen+=over.outside.length;
      const diff=diffLayers(under.visible,over.visible);
      changed+=diff.changed.length;ambiguous+=diff.ambiguous.length;
      for(let x=0;x<w;x++){
        const last=order.findLast(t=>slots.includes(x-t.left));
        assert.equal(over.visible.get(key([x,0]))?.owner,last?.id);
      }
    }
  return {trials,unseen,changed,ambiguous};
}
