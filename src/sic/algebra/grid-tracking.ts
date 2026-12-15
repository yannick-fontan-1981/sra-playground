import { geometricComponents, rotateMask, type GeometricComponent, type NativeRows, type Pixel, type PixelBox } from '../../logos-engine/v6-native-observer.ts';
import { minimumAssignment } from '../minimum-assignment.ts';

export const trackingLimits = { maxCopies:8, maxArea:256, maxComponents:256 } as const;
type Sight = { box:PixelBox; id:string; color:number; tip?:number; mask:string };
export type SightGroups = ReadonlyMap<string,readonly Sight[]>;
type Positions = ReadonlyMap<string,PixelBox>;
const dx = (a:PixelBox,b:PixelBox) => a[0]-b[0];
const dy = (a:PixelBox,b:PixelBox) => a[1]-b[1];

// Only retain a pairing if every cheapest complete assignment contains it.
// Equal counts alone do not prove that an object survived a disappearance.
export function forcedPairs(left:readonly PixelBox[],right:readonly PixelBox[]) {
  const pairs = new Map<number,number>();
  if (!left.length || left.length!==right.length || left.length>trackingLimits.maxCopies) return pairs;
  if (left.length===1) return pairs.set(0,0);
  const ids=right.map((_,i)=>i);
  const costs=left.map(a=>new Map(right.map((b,i)=>[i,Math.abs(dx(a,b))+Math.abs(dy(a,b))])));
  const best=minimumAssignment(ids,costs);
  for (const [i,row] of costs.entries()) {
    const rest=costs.filter((_,k)=>k!==i);
    let only:number|undefined;
    for (const [j,cost] of row) {
      if (cost>best || cost+minimumAssignment(ids.filter(k=>k!==j),rest)!==best) continue;
      if (only!==undefined) { only=undefined; break; }
      only=j;
    }
    if (only!==undefined) pairs.set(i,only);
  }
  return pairs;
}

// A coloured tip on a turning sprite can move even while the sprite stays
// put. Anchor the complete outline only if the tip restores quarter-turn
// symmetry and neither part has a competing interpretation.
function marked(parts:readonly GeometricComponent[]) {
  const tips=parts.filter(p=>p.area===1);
  const pairs:{body:GeometricComponent; tip:GeometricComponent; box:PixelBox}[]=[];
  for (const body of parts) {
    const [x,y,r,b]=body.bbox;
    if (body.area<2 || body.area>=trackingLimits.maxArea || Math.abs(r-x-(b-y))!==1) continue;
    for (const tip of tips) {
      const [u,v]=tip.bbox;
      if (u<x-1 || u>r+1 || v<y-1 || v>b+1) continue;
      if (body.mask.filter(([i,j])=>Math.abs(x+i-u)+Math.abs(y+j-v)===1).length!==1) continue;
      const box:PixelBox=[Math.min(x,u),Math.min(y,v),Math.max(r,u),Math.max(b,v)];
      if (box[2]-box[0]!==box[3]-box[1]) continue;
      const mask:Pixel[]=body.mask.map(([i,j])=>[x+i-box[0],y+j-box[1]]);
      mask.push([u-box[0],v-box[1]]);
      if (JSON.stringify(rotateMask(mask,0))===JSON.stringify(rotateMask(mask))) pairs.push({body,tip,box});
    }
  }
  return pairs.filter(p=>!pairs.some(q=>p!==q && (p.tip===q.tip || p.body===q.body)));
}

function groups(rows:NativeRows) {
  const out=new Map<string,Sight[]>();
  const parts=geometricComponents(rows);
  if (parts.length>trackingLimits.maxComponents) return out;
  const pairs=marked(parts);
  for(const part of parts) {
    if (pairs.some(p=>p.tip===part)) continue;
    const {color,scale,area,normalized}=part;
    if(area>trackingLimits.maxArea) continue;
    const pair=pairs.find(p=>p.body===part), box=pair?.box??part.bbox;
    // Preserve the dimensions used for displacement. Rotation is allowed
    // when the bounding box keeps the same size.
    const mask=[0,1,2,3].map(turn=>JSON.stringify(rotateMask(normalized,turn))).sort()[0];
    const shape=JSON.stringify([color,pair?.tip.color??null,scale,box[2]-box[0],box[3]-box[1],mask]);
    const list=out.get(shape)??[];
    list.push({box,id:'',color,tip:pair?.tip.color,mask:mask!});
    out.set(shape,list);
  }
  return out;
}

const contains=(outer:PixelBox,inner:PixelBox)=>
  outer[0]<=inner[0] && outer[1]<=inner[1] && outer[2]>=inner[2] && outer[3]>=inner[3];

// A mark moving inside its enclosing silhouette is a usable anchor. Do not
// choose between unrelated movers or settle a tie using the pending prediction.
export function focus(left:Positions,right:Positions,prior?:string) {
  const moving=[...left.keys()].filter(id=>{
    const a=left.get(id)!, b=right.get(id);
    return b && (dx(a,b)!==0 || dy(a,b)!==0);
  });
  if (!moving.length) return prior && left.has(prior) && right.has(prior) ? prior : undefined;
  if (prior && moving.includes(prior)) return prior;
  if (moving.length===1) return moving[0];
  const nested=moving.filter(id=>moving.every(other=>{
    const a=left.get(id)!,b=right.get(id)!,c=left.get(other)!,d=right.get(other)!;
    return dx(a,b)===dx(c,d) && dy(a,b)===dy(c,d) && contains(c,a) && contains(d,b);
  }));
  if (nested.length===1) return nested[0];
}

// One instance per observation stream. No state enters the solver checkpoint.
export function gridTracking(reconcile?:(old:SightGroups, current:SightGroups, rows:NativeRows)=>void) {
  let serial=0, previous=new Map<string,Sight[]>();
  return {
    reset(){ previous.clear(); },
    locate(rows:NativeRows):Positions {
      const current=groups(rows), locations=new Map<string,PixelBox>();
      for (const [key,items] of current) {
        if (items.length>trackingLimits.maxCopies) continue;
        const old=previous.get(key)??[];
        for (const [i,j] of forcedPairs(old.map(t=>t.box),items.map(t=>t.box))) items[j]!.id=old[i]!.id;
      }
      reconcile?.(previous,current,rows);
      for (const items of current.values()) {
        if (items.length>trackingLimits.maxCopies) continue;
        for (const item of items) {
          item.id ||= 'track/'+(++serial);
          locations.set(item.id,item.box);
        }
      }
      previous=current;
      return locations;
    },
    focus,
  };
}
