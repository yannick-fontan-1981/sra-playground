import type { NativePoint as Point, NativeRows as Rows } from '../logos-engine/v6-native-types.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import type { CapturedChoiceRationale as Choice } from './choice-rationale.ts';
import { compartmentRecallRationale, type CompartmentRecallFacts } from './choice-recalled-rationales.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { colorName } from './contact-discoveries.ts';
import { action, count, noun, pair, sentences, site, type Clause, type Term } from './reasoning-english.ts';

type Boards = {before:Rows; after:Rows; frames?:readonly Rows[]};
const same = (a:unknown,b:unknown) => JSON.stringify(a)===JSON.stringify(b);
const natural = (n:number) => Number.isSafeInteger(n) && n>=0;
const xy = ([x,y]:Point) => `(${x+1}, ${y+1})`;
const pixel = ([x,y]:Point) => site(x+1,y+1,'pixel');

function selected(c:Choice) {
  if(c.criterion!=='recall.compartment_feed'||c.invalid||c.continuation||!c.capturedAt
    || !c.evidence.includes(c.capturedAt.observationRef))return;
  const f=c.facts as unknown as CompartmentRecallFacts;
  const pick=f.feeding?.[0], gate=(pick as {gate?:{point:Point;rooms:number[];axis:Point}})?.gate;
  if(!gate || f.phase!=='feed' || !Array.isArray(gate.point) || gate.point.length!==2
    || !gate.point.every(natural) || !same(gate.point,f.gate) || !same(gate.axis,[1,0])
    || !Array.isArray(f.rooms) || !same(gate.rooms,f.rooms) || !Array.isArray(f.areas)
    || !pick || !natural(f.food) || !natural(f.grower) || f.food===f.grower
    || ![pick.participants,pick.resources].every(n=>natural(n)&&n>0)
    || pick.links!==1 || pick.participants+pick.resources!==f.areas.length
    || pick.score!==pick.participants*pick.resources || f.areas.some(n=>!natural(n)||!n))return;
  const original=compartmentRecallRationale(f,c.evidence);
  if(!original || !same(c.clause,original.clause) || !same(c.expected,original.expected) || !original.expected)return;
  return {p:gate.point,f,pick};
}

export function passageReading(c:Choice,field:'reason'|'expectation',palette:readonly string[]) {
  const s=field==='expectation' && selected(c);
  if(!s || !palette[s.f.food])return;
  const {p,pick,f}=s, food=colorName(f.food,palette);
  const amount=pick.resources===1?`the ${food} resource`:`the ${pick.resources} ${food} resources`;
  return `Watch the passage at pixel ${xy(p)}. Does it open? Follow the small pieces toward ${amount}, then count the resources still visible. Check separately for growth.`;
}

type Loss = {start:Point; end:Point; ink:number; remaining:number};
const opened=(p:Point)=>action('open',{subject:noun('passage',{location:pixel(p)}),tense:'past'});
const loss=(p:Point,r:Loss)=>sentences(opened(p),
  action('appear',{subject:noun('piece',{ink:r.ink,location:pixel(r.start)}),location:pixel(r.end),tense:'past'}),
  action('remain',{subject:count('resource',r.remaining),tense:'past'}));
const growth=(p:Point,end:Point,ink:number,stamp:number)=>sentences(opened(p),
  action('reach',{subject:noun('piece',{ink}),object:pixel(end),location:count('frame',stamp),tense:'past'}),
  action('appear',{subject:count('square',2),tense:'past'}));
const shift=(p:Point,a:Point,b:Point,ink:number,center:Point,total:number)=>sentences(opened(p),
  action('shift',{subject:noun('piece',{ink}),object:pair(pixel(a),pixel(b)),tense:'past'}),
  action('cover',{subject:noun('piece',{location:pixel(center)}),object:count('pixel',5),tense:'past'}),
  action('remain',{subject:count('resource',total),tense:'past'}));

// Count square-bounded components. A horizontal strip in the turn display
// must not be counted once per pixel, or as an extra resource.
export function passageReturn(c:Choice,r:DirectionalReturn,{before,after,frames}:Boards):Clause|undefined {
  const s=selected(c), guard=r.nativeCheck;
  if(!s || !guard || r.command!==6 || !same(r.clickPosition,s.p) || !frames?.length
    || r.frameCount!==frames.length || !same(frames.at(-1),after))return;
  const {p,f,pick}=s,[x,y]=p, floor=before[y]?.[x-1];
  if(floor==null || before[y]?.[x+1]!==floor || before[y]?.[x]===before[y-1]?.[x]
    || ![-2,-1,0,1,2].every(d=>before[y+d]?.[x]!=null && before[y+d]![x]!==floor
      && frames[0]?.[y+d]?.[x]===floor && after[y+d]?.[x]===floor))return;
  const old=geometricComponents(before), now=geometricComponents(after);
  const resources=(parts:typeof old)=>parts.filter(({color,bbox:[a,b,u,v]})=>color===f.food && u-a===v-b);
  const prior=resources(old), next=resources(now);
  if(!prior.length || !next.every(a=>prior.some(b=>same(a.bbox,b.bbox)&&a.area===b.area)))return;
  const lost=prior.filter(a=>!next.some(b=>same(a.bbox,b.bbox)));
  if(guard.matched===true && lost.length && lost.length<=pick.resources && lost.every(i=>i.area===1)){
    const [u,v]=lost[0]!.bbox, ink=after[v]![u]!;
    if(ink===f.grower && lost.length===1 && pick.resources===1 && !old.some(a=>a.color===ink)){
      const squares=now.filter(a=>a.color===ink);
      const stamp=frames.findIndex(z=>z[v]?.[u]!==f.food);
      if(stamp<1 || squares.length!==2 || squares.some(a=>a.area!==4 || a.bbox[2]-a.bbox[0]!==1 || a.bbox[3]-a.bbox[1]!==1))return;
      const arriving=frames[stamp]![v]![u]!;
      if(!old.some(i=>i.color===arriving && i.area===1 && i.bbox[0]>x) || arriving===floor || u>=x
        || !frames.some(z=>z[y]?.[x]===arriving) || !squares.some(i=>i.bbox[0]===u&&i.bbox[1]===v))return;
      return growth(p,[u,v],arriving,stamp+1);
    }
    if(!natural(ink) || [floor,f.food,f.grower].includes(ink) || lost.some(({bbox:[i,j]})=>after[j]?.[i]!==ink))return;
    const source=old.filter(a=>a.color===ink && a.area===f.areas[0] && (a.bbox[0]-x)*(u-x)<0
      && after[a.bbox[1]]?.[a.bbox[0]]===floor).sort((a,b)=>Math.abs(a.bbox[1]-v)-Math.abs(b.bbox[1]-v));
    const part=source[0];
    if(!part || !frames.slice(1).some(z=>z[y]?.slice(x-1,x+2).includes(ink)))return;
    return loss(p,{start:[part.bbox[0],part.bbox[1]],end:[u,v],ink,remaining:pick.resources-lost.length});
  }
  if(guard.matched!==false || lost.length || !frames.every(z=>z.every((row,j)=>row.every((v,i)=>(v===f.food)===(before[j]?.[i]===f.food)))))return;
  const red=now.filter(a=>a.color===f.grower);
  if(red.length!==1 || red[0]!.area!==5)return;
  const [l,t,h,k]=red[0]!.bbox, center:Point=[l+1,t+1];
  if(h!==l+2 || k!==t+2 || ![[l,t+1],[h,t+1],[l+1,t],[l+1,k],center].every(([i,j])=>after[j!]![i!]===f.grower))return;
  const moved=old.filter(a=>a.area===1 && a.color!==f.food && a.color!==floor
    && now.filter(b=>b.color===a.color).length===1 && old.filter(b=>b.color===a.color).length===1
    && after[a.bbox[1]]?.[a.bbox[0]]===floor);
  if(moved.length!==1)return;
  const a=moved[0]!, b=now.find(b=>b.color===a.color)!;
  if(b.area!==1 || before[b.bbox[1]]?.[b.bbox[0]]!==floor)return;
  return shift(p,[a.bbox[0],a.bbox[1]],[b.bbox[0],b.bbox[1]],a.color,center,prior.length);
}

const point=(t?:Term):Point|undefined=>t?.kind==='site' && t.unit==='pixel' ? [t.column-1,t.row-1]:undefined;
export function passageResultText(c:Choice,clause:Clause,palette:readonly string[]) {
  const s=selected(c);
  if(!s || clause.kind!=='sentences')return;
  const {p,pick,f}=s, [,move,size,last]=clause.clauses;
  if(move?.kind!=='action'||move.subject?.kind!=='noun'||size?.kind!=='action')return;
  const ink=move.subject.ink;
  if(ink==null || !palette[ink] || !palette[f.food] || !palette[f.grower])return;
  const name=colorName(ink,palette), food=colorName(f.food,palette);
  const opening=`The passage at ${xy(p)} opened in frame 1.`;
  if(move.verb==='reach' && move.location?.kind==='count'){
    const end=point(move.object), stamp=move.location.count;
    if(!end || !natural(stamp) || !same(clause,growth(p,end,ink,stamp)))return;
    return `${opening} In frame ${stamp}, a ${name} dot replaced the ${food} resource at ${xy(end)}. Two ${colorName(f.grower,palette)} squares now cover four pixels each. Watch whether either grows to match the ${f.reference}-pixel reference.`;
  }
  if(!last && size.subject?.kind==='count'){
    const start=point(move.subject.location), end=point(move.location), remaining=size.subject.count;
    if(!start || !end || !natural(remaining) || remaining>=pick.resources || !same(clause,loss(p,{start,end,ink,remaining})))return;
    const delta=pick.resources-remaining;
    const change=remaining===1?`One of the ${pick.resources} ${food} resources remains visible.`:remaining?`${remaining} of the ${pick.resources} ${food} resources remain visible.`
      :delta===1?`The ${food} resource is no longer visible.`:`None of the ${delta} targeted ${food} resources are still visible.`;
    return `${opening} The spot at ${xy(start)} cleared and a ${name} piece appeared at ${xy(end)}. ${change} Check for growth before counting this as feeding.`;
  }
  if(last?.kind!=='action'||last.subject?.kind!=='count'||move.object?.kind!=='pair'||size.subject?.kind!=='noun')return;
  const a=point(move.object.left), b=point(move.object.right), center=point(size.subject.location), total=last.subject.count;
  if(!a||!b||!center||!same(clause,shift(p,a,b,ink,center,total)))return;
  return `${opening} The ${name} dot moved from ${xy(a)} to ${xy(b)}. A five-pixel ${colorName(f.grower,palette)} cross formed at ${xy(center)}. All ${total} ${food} resources stayed visible. The route is open, but feeding remains unconfirmed.`;
}
