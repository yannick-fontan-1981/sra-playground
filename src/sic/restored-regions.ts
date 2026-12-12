import type { NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import { measureChangedRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { symbolicDigest } from '../logos-engine/v6-hash.ts';

type Comparison = { command:string; beforeRef:string; afterRef:string; sameCommands:boolean; changedRegions:number; changedPixels:number };
type Region = { box: NativeBox; pixels: number };
export type RestoredRegion = Region & { original:string; refs:string[]; digest:string };
const separate = (a: NativeBox,b: NativeBox) => a[2]<b[0] || b[2]<a[0] || a[3]<b[1] || b[3]<a[1];
const scope = (ref: string) => /^(.*:epoch:\d+):revision:(\d+):frame:[a-f0-9]+$/.exec(ref);
function contiguous(start:string, end:string) {
  const a = scope(start), b = scope(end);
  return a && b && a[1] === b[1] && Number(a[2])+1 === Number(b[2]);
}
function changes(a:NativeRows,b:NativeRows,[l,t,r,d]:NativeBox) {
  const delta: number[][] = [];
  for (let y=t;y<=d;y++) for (let x=l;x<=r;x++) {
    const old = a[y]![x]!, current = b[y]![x]!;
    if (old !== current) delta.push([x,y,old,current]);
  }
  return delta;
}

// Track only disjoint regions of one compound edit. A gap in the receipts,
// a partial redraw or a different replacement invalidates the comparison.
// This recorder is local to the observer and never participates in planning.
export function regionRecorder() {
  let pending: RestoredRegion[] = [];
  return (obs:Comparison|undefined, before:NativeRows, after:NativeRows) => {
    const prior = pending;
    pending = [];
    if (!obs || !obs.sameCommands || !/^ACTION[1-4]$/.test(obs.command) || !contiguous(obs.beforeRef,obs.afterRef)
      || obs.changedRegions>3 || !before[0]?.length || after.length!==before.length
      || before.some((row,y)=>row.length!==before[0]!.length || row.length!==after[y]?.length)) return;
    if (!prior.length && obs.changedRegions < 2) return;
    const m = measureChangedRegions(before,after);
    if (m.totalPixels !== obs.changedPixels || m.regions.length !== obs.changedRegions) return;
    const regions = m.regions.filter(r=>r.pixels>1);
    if (regions.length>1 && m.regions.every(r=>m.regions.every(q=>q===r || separate(r.box,q.box)))) {
      pending = regions.map(r=>({...r,original:obs.command,refs:[obs.beforeRef,obs.afterRef],
        digest:symbolicDigest(changes(before,after,r.box))}));
      return;
    }
    let restored: RestoredRegion | undefined;
    for (const item of prior) {
      if (item.refs.at(-1)!==obs.beforeRef || item.refs.length>obsLimit || item.box[2]>=before[0].length || item.box[3]>=before.length) continue;
      if (m.regions.every(r=>separate(r.box,item.box))) {
        pending.push({...item,refs:[...item.refs,obs.afterRef]});
      } else if (regions.length===1 && validRestoration(item,obs.beforeRef,regions[0]!,before,after)) restored=item;
    }
    return restored;
  };
}

// A bounded chain includes the initial comparison and intervening returns.
const obsLimit = 16;
export function validRestoration(item:RestoredRegion, ref:string, region:Region, before:NativeRows, after:NativeRows) {
  if (item.pixels!==region.pixels || !Array.isArray(item.box) || item.box.join()!==region.box.join()
    || !/^ACTION[1-4]$/.test(item.original) || !Array.isArray(item.refs) || item.refs.length<2 || item.refs.length>obsLimit
    || item.refs.at(-1)!==ref || !item.refs.every((v,i)=>typeof v==='string' && (!i || contiguous(item.refs[i-1]!,v)))) return false;
  const reverse = changes(after,before,region.box);
  return reverse.length === region.pixels && symbolicDigest(reverse)===item.digest;
}
