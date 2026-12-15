import type { NativeRows, PixelBox } from '../../logos-engine/v6-native-observer.ts';
import { localPatch, type Site } from '../local-response.ts';
import { focus, gridTracking, type SightGroups } from './grid-tracking.ts';
import type { Trial } from './contrasts.ts';

export const maxMissingReturns=2;
type Sight = NonNullable<ReturnType<SightGroups['get']>>[number];
type Memory = { key:string; sight:Sight; missing:number; patch:string|null };
type Link = 'resumed'|'transformed';
const centre=([x,y,r,b]:PixelBox):Site=>[(x+r)/2,(y+b)/2];
function detail(rows:NativeRows,box:PixelBox) {
  const at=centre(box);
  if (!at.every(Number.isInteger)) return null;
  const patch=localPatch({frame:rows},at);
  return patch && new Set(patch).size>1 ? patch : null;
}

function compatible(a:Memory,b:Memory):Link|undefined {
  if (a.key===b.key) return 'resumed';
  const p=a.sight,q=b.sight;
  const [x,y]=centre(p.box),[u,v]=centre(q.box);
  if (p.tip!==q.tip) return;
  // A changing edge may move with its distinctive interior. Require
  // unchanged extent and a unique, textured centre in both observations.
  if (!a.missing && p.color===q.color && a.patch && a.patch===b.patch &&
      p.box[2]-p.box[0]===q.box[2]-q.box[0] && p.box[3]-p.box[1]===q.box[3]-q.box[1])return 'transformed';
  if (x!==u || y!==v) return;
  const sameBox=p.box[0]===q.box[0] && p.box[1]===q.box[1];
  if (p.mask===q.mask && (p.color===q.color ||
      (sameBox && p.box[2]>p.box[0] && p.box[3]>p.box[1]))) return 'transformed';
}

// Each call to locate represents one observation. A missing object has
// memory only: it never appears in the returned positions until seen again.
export function gridPermanence() {
  let memory:Memory[]=[], links=new Map<string,Link>();
  let last:{rows:NativeRows; positions:ReadonlyMap<string,PixelBox>}|undefined;
  const base=gridTracking((previous,current,rows)=>{
    links=new Map();
    const candidates:Memory[]=[];
    for(const [key,items] of current) {
      if(items.length!==1) continue;
      const sight=items[0]!;
      candidates.push({key,sight,missing:0,patch:detail(rows,sight.box)});
    }
    // Existing assignments are authoritative. Never recycle a track when
    // its signature split into twins, or rebind a merged pair as a singleton.
    const lost=memory.filter(a=>!current.has(a.key) ||
      (a.missing && current.get(a.key)!.length===1));
    const fresh=candidates.filter(b=>!b.sight.id && !previous.has(b.key));
    const edges=lost.flatMap(a=>fresh.flatMap(b=>{
      const kind=compatible(a,b);
      return kind ? [{a,b,kind}] : [];
    }));
    const counts=new Map<Memory,number>();
    for(const {a,b} of edges)for(const item of [a,b])counts.set(item,(counts.get(item)??0)+1);
    for(const {a,b,kind} of edges){
      if(counts.get(a)!==1 || counts.get(b)!==1) continue;
      b.sight.id=a.sight.id;
      links.set(a.sight.id,kind);
    }
    const hidden=lost.filter(a=>!counts.has(a) && a.missing<maxMissingReturns)
      .map(a=>({...a,missing:a.missing+1}));
    memory=[...candidates,...hidden];
  });
  function reset(){ base.reset(); memory=[]; links.clear(); last=undefined; }
  function locate(rows:NativeRows) {
    const positions=base.locate(rows);
    last={rows,positions};
    return positions;
  }
  return {
    reset,locate,
    // A return is also the next ticket's input. Do not charge it twice.
    begin(rows:NativeRows) {
      if(last && last.rows.length===rows.length && rows.every((line,y)=>
        line.length===last!.rows[y]!.length && line.every((v,x)=>v===last!.rows[y]![x])))return last.positions;
      reset();
      return locate(rows);
    },
    link:(id:string)=>links.get(id),
    focus(left:ReadonlyMap<string,PixelBox>,right:ReadonlyMap<string,PixelBox>,prior?:string) {
      if(prior && (links.has(prior) || memory.some(a=>a.missing && a.sight.id===prior)))return prior;
      return focus(left,right,prior);
    },
    examples:motionExamples,
    discontinuous,
  };
}

type Motion = Trial & {origin:string};
function length(sample:Motion){
  const [x,y]=JSON.parse(String(sample.outcome));
  return x && y ? Infinity : Math.abs(x)+Math.abs(y);
}

export function discontinuous(history:readonly Motion[],sample:Motion) {
  const size=length(sample);
  return !Number.isFinite(size) || history.some(t=>length(t)>0 && length(t)<size);
}

// Never use a long or diagonal transition as evidence for a normal step.
// Repeated departures from its own site may still explain it. The original
// chronological samples remain available, including conflicting returns.
export function motionExamples(history:readonly Motion[],origin:string,input:string) {
  const jumps=history.map(t=>discontinuous(history,t));
  const local=(t:Motion)=>t.origin===origin && t.before.input===input;
  const exceptional=history.some((t,i)=>local(t) && jumps[i]);
  return history.filter((t,i)=>exceptional ? local(t) : !jumps[i]);
}
