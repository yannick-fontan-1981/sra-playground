import { rotateMask } from '../logos-engine/v6-native-observer.ts';

// A shape in memory is a quotient under orientation, scale and relabelling.
// Its occurrence in the current scene still has a colour, size and direction.
export function intrinsicShape(e) {
  const [l,t,r,b] = e.bbox;
  const scale = Math.max(1,e.scale || 1);
  const w = (r-l+1)/scale, h = (b-t+1)/scale;
  const dim = [w,h].sort((a,b)=>a-b).join('x');
  if (e.rectangular) return 'solid/' + dim;
  const reduced = e.mask.filter(([x,y])=>x%scale===0&&y%scale===0)
    .map(([x,y])=>[x/scale,y/scale]);
  const mirror = reduced.map(([x,y])=>[w-1-x,y]);
  const keys = [reduced,mirror].flatMap((mask)=>[0,1,2,3].map((turn)=>
    rotateMask(mask,turn).map(([x,y])=>x+','+y).join(';')));
  return 'mask/' + dim + '/' + keys.sort()[0];
}

export const containsPixel = (e,x,y) => {
  const [l,t,r,b] = e.bbox;
  return x>=l && x<=r && y>=t && y<=b &&
    (e.rectangular || e.mask.some(([i,j])=>l+i===x&&t+j===y));
};

// The tracker can bind a small changing tip to a stable silhouette. Its
// rectangle may then be absent from the original colour segmentation.
// Reify the union only if its measured parts uniquely span this track.
function assemblies(objects, positions, boxes, graph) {
  const built=[];
  for(const [track,box] of positions) {
    if (boxes.has(box.join())) continue;
    const [l,t,r,b]=box;
    const members=objects.filter(o=>o.box[0]>=l&&o.box[1]>=t&&o.box[2]<=r&&o.box[3]<=b);
    if (members.length!==2)continue;
    const [tip,body]=members.slice().sort((a,b)=>a.entity.area-b.entity.area);
    if (tip.entity.area!==1||body.entity.area<=1)continue;
    const mask=members.flatMap(o=>o.entity.mask.map(([x,y])=>[x+o.box[0]-l,y+o.box[1]-t]));
    if (![0,r-l].every(x=>mask.some(p=>p[0]===x))||![0,b-t].every(y=>mask.some(p=>p[1]===y)))continue;
    const e={mask,bbox:box,area:mask.length,scale:1,rectangular:mask.length===(r-l+1)*(b-t+1)};
    const id=graph.node('assembly/'+track,'component',{box,ink:body.ink});
    for(const o of members)graph.link(o.id,'partOf',id,'tracking');
    const item={id,box,ink:body.ink,entity:e,shape:intrinsicShape(e),edge:members.some(o=>o.edge),
      ring:false,x:(l+r)/2,y:(t+b)/2,knownRelation:true,members};
    boxes.set(box.join(),item);
    built.push(item);
  }
  return built;
}

export function readObjects(b, g, cache = new Map(), positions = []) {
  const [width,height] = [b.rows[0].length, b.rows.length];
  const objects = [], groups = new Map(), boxes = new Map();
  const covered = new Set(g.models.flatMap(m=>Object.values(m.bindings)));
  for(const [i,e] of b.o.entities.entries()) {
    // Very large surfaces still participate in the measured graph as
    // context. They are not enumerated as independent movable blocks.
    if (e.area > width*height/3 || !e.mask.length) continue;
    const id = 'e'+i;
    const key = e.signature + '/' + e.scale;
    let shape = cache.get(key);
    if (!shape) {
      shape = intrinsicShape(e);
      if (cache.size < 2048) cache.set(key,shape);
    }
    const [l,t,r,u] = e.bbox;
    const w = r-l+1,h = u-t+1;
    const edge = l===0 || t===0 || r===width-1 || u===height-1;
    const ring = w>=3 && h>=3 && !e.rectangular && e.area===2*(w+h)-4 &&
      e.mask.every(([x,y])=>!x||!y||x===w-1||y===h-1);
    const o = { id, entity:e, shape, ink:e.palette_value, edge, ring, box:e.bbox,
      x:(l+r)/2, y:(t+u)/2, knownRelation:covered.has(id) };
    objects.push(o);
    const group = groups.get(shape) ?? [];
    group.push(o);
    groups.set(shape,group);
    const box=e.bbox.join();
    boxes.set(box,boxes.has(box)?null:o);
  }
  const built = assemblies(objects,positions,boxes,g);
  for (const item of built) {
    const group = groups.get(item.shape) ?? [];
    group.push(item);
    groups.set(item.shape,group);
  }
  objects.unshift(...built);
  const byRole = new Map();
  for(const o of objects){
    const n=groups.get(o.shape).length;
    const prior=o.ring?'receptacle':o.edge?'boundary':n>1?'member':'mobile';
    const key=[o.shape,prior,n===1?'one':n===2?'pair':'many'].join('|');
    o.role={key,prior,count:n};
    if(!byRole.has(key))byRole.set(key,[]);
    byRole.get(key).push(o);
  }
  return {objects,groups,boxes,byRole};
}

// Track comparisons never infer an identity from the action expectation.
// A missing item could be occluded or merged with another object.
export function displacement(left, right, id) {
  const a = left.get(id), b = right.get(id);
  if (!a || !b) return;
  return [(b[0]+b[2]-a[0]-a[2])/2, (b[1]+b[3]-a[1]-a[3])/2];
}
