import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import { action, count, noun, sentences, site } from './reasoning-english.ts';

/** Compare the entire lost and gained masks of each ink. Select a single,
 * unambiguous example by extent of displacement. Other inks may also move. */
export function shiftedMask(before:NativeRows, after:NativeRows) {
  const width = before[0]!.length, stride = width+1;
  const losses = new Map<number,number[]>(), gains = new Map<number,number[]>();
  const add = (m:Map<number,number[]>, ink:number, p:number) => {
    if (!m.has(ink)) m.set(ink,[]);
    m.get(ink)!.push(p);
  };
  before.forEach((row,y) => row.forEach((v,x) => {
    const w=after[y]![x]!;
    if (v!==w) {
      add(losses,v,y*stride+x);
      add(gains,w,y*stride+x);
    }
  }));
  const matches = [...losses].flatMap(([ink,lost]) => {
    const gained=gains.get(ink);
    if (lost.length<2 || lost.length!==gained?.length) return [];
    const start=lost[0]!, end=gained[0]!;
    const dx=end%stride-start%stride, dy=Math.floor(end/stride)-Math.floor(start/stride);
    if (!lost.every((p,i)=>p%stride+dx===gained[i]!%stride
      && Math.floor(p/stride)+dy===Math.floor(gained[i]!/stride))) return [];
    const pending=new Set(lost), visit=[start];
    pending.delete(start);
    for (const p of visit) for (const q of [p+1,p-1,p+stride,p-stride]) if (pending.delete(q)) visit.push(q);
    if (pending.size) return [];
    return [{ink,start,dx,dy,size:lost.length,distance:dx*dx+dy*dy}];
  }).sort((a,b)=>b.distance-a.distance);
  const best=matches[0];
  if (!best || best.distance===matches[1]?.distance) return;
  const {ink,start,dx,dy,size}=best;
  const anchor=noun('shape',{ink,location:site(start%stride+1,Math.floor(start/stride)+1,'pixel')});
  return sentences(action('match',{subject:noun('shape',{article:'a',ink,relativeTo:{dx,dy,unit:'pixel',anchor}}),
    object:count('pixel',size,size)}),
    action('remain',{subject:noun('control',{article:undefined,modifier:'direct'}),state:'unconfirmed'}));
}
