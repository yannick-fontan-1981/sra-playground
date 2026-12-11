// Read the pre-command clock separately from the returned image number.
// On an untracked return, compare the recorded masks without assigning identity.
import {geometricComponents} from '../logos-engine/v6-native-observer.ts';
import {at,ensure,key,natural,point,prose,units,type Point} from './intent-language.ts';
import type {Reading,Sample} from './return-evidence.ts';

type Before=Pick<Sample,'publicBefore'|'choice'|'command'>;
type Row=Sample & {officialCompletion:boolean;publicAfter:{level:number}};
type Crossing={
  kind:string; origin:Point;target:Point;goal:Point;route:Point[];routeLength:number;
  lit:number;transitFrames:number;samples:number;period:number;timing:{period:number;samples:string[]};
  scene:{actor:Point;goal:Point;stripe:number[];tiles:{point:Point;lit:number}[]}
};
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
function crossing({choice,command,publicBefore}:Before):Reading{
  const f=choice.facts as unknown as Crossing,{scene:s,origin,target,transitFrames:n}=f;
  ensure(f.kind==='timed_route'&&command.id===6&&same(origin,s.actor)&&same(target,s.goal)&&
    same(target,f.goal)&&!same(origin,target)&&same(f.route.at(-1),target)&&!f.lit&&f.routeLength===f.route.length);
  ensure(natural(f.period)>1&&f.period===f.timing.period&&f.period===f.samples&&f.period===f.timing.samples.length);
  const gaps=(i:0|1)=>[...new Set(s.tiles.map(t=>point(t.point)[i]))].sort((a,b)=>a-b)
    .map((v,k,list)=>k?v-list[k-1]!:Infinity);
  const pitch=natural(Math.min(...gaps(0),...gaps(1)));
  ensure(pitch>=2&&natural(n)===pitch*f.route.length&&Number.isSafeInteger(n+1));
  const [cx,cy]=point([command.data!.x!,command.data!.y!]);
  const hits=s.tiles.filter(({point:[x,y]})=>cx>=x&&cx<x+pitch&&cy>=y&&cy<y+pitch);
  ensure(hits.length===1&&same(hits[0]!.point,target)&&hits[0]!.lit===0);
  let previous=origin;
  for(const next of f.route){
    const dx=Math.abs(previous[0]-next[0]),dy=Math.abs(previous[1]-next[1]);
    ensure((dx===0||dy===0)&&dx+dy===pitch&&s.tiles.filter(t=>same(t.point,next)).length===1);
    previous=next;
  }
  ensure(s.stripe.length===2&&s.stripe.every(c=>natural(c)===c)&&s.stripe[0]!==s.stripe[1]);
  const board=publicBefore.frame;
  for(let y=0;y<pitch;y++)for(let x=0;x<pitch;x++){
    ensure(board[origin[1]+y]?.[origin[0]+x]===s.stripe[y%2]);
    ensure(board[target[1]+y]?.[target[0]+x]===s.stripe[x%2]);
  }
  return {expectation:prose('as the light changes, follow the horizontal stripes from '+at(origin),
    'if frame 1 shows the start, check whether they cover the vertical exit stripes at '+at(target)+
    ' in frame '+(n+1)+' ('+units(n,'frame interval')+' later)')};
}

type Preview={command:string;from:Point;indicated:Point;peers:Point[]};
type Observation={schema:string;status:string;actual:Point|null;from:Point;indicated:Point;peers:number;afterRef:string;beforeRef:string};
function tracking(x:Row):Reading{
  const {choice,publicAfter:after,publicBefore:before}=x;
  const p=choice.facts.preview as Preview;
  const check=x.receipt.nativeCheck as Sample['receipt']['nativeCheck']&{observationRef:string;observationFacts:Observation};
  const o=check.observationFacts;
  ensure(choice.facts.phase==='witnessedPreview'&&choice.facts.rule==='subject_reaches_visible_indicator'&&
    p.command===key(x.command)&&check.reason==='measure_prepared_return'&&check.experimentVerdict==='undecided'&&
    check.matched===null&&o.schema==='sic.preview-return.v1'&&o.status==='unobserved'&&o.actual===null&&
    choice.evidence.includes(o.beforeRef)&&!!check.observationRef&&o.afterRef===check.observationRef&&
    same(p.from,o.from)&&same(p.indicated,o.indicated)&&o.peers===p.peers.length&&o.peers>1);
  ensure(!x.officialCompletion&&before.level===after.level&&after.frames.length&&same(after.frames.at(-1),after.frame));
  const components=geometricComponents(before.frame);
  const unique=(q:Point)=>{
    const candidates=components.filter(({bbox:[l,t,r,b]})=>same([l+r,t+b],q));
    ensure(candidates.length===1);return candidates[0]!;
  };
  const body=unique(p.from),marker=unique(p.indicated),peers=p.peers.map(unique);
  ensure(new Set([body,marker,...peers]).size===peers.length+2&&body.area>1&&
    [...p.from,...p.indicated].every(n=>natural(n)%2===0));
  const retained=(c:typeof body)=>c.mask.filter(([u,v])=>{
    const value=after.frame[c.bbox[1]+v]?.[c.bbox[0]+u];
    ensure(value!==undefined&&natural(value)===value);
    return value===c.color;
  }).length;
  ensure(retained(body)===body.area&&retained(marker)===marker.area&&
    peers.every(c=>c.color===body.color&&same(c.mask,body.mask)&&retained(c)===0));
  return {result:prose('all '+body.area+' pixels of the original outline kept their color at '+at(p.from,2),
    'all '+(body.area*peers.length)+' pixels of the '+peers.length+' other outlines changed color',
    'the marker centered at '+at(p.indicated,2)+' kept its colors',
    'SIC lost track of the piece, so arrival remains unconfirmed')};
}

export function createObservationLimitReading(){
  return (x:Row):Reading=>{
    try{
      const {choice,command,publicBefore}=x;
      ensure(choice.evidence.length&&publicBefore.availableActionIds.includes(command.id));
      if(choice.criterion==='lit-route.exposure-ranking-and-measured-phase.v1')return crossing({choice,command,publicBefore});
      if(choice.criterion==='prepared.recheck_witnessed_preview')return tracking(x);
    }catch(error){if(!(error instanceof RangeError||error instanceof TypeError))throw error;}
    return {};
  };
}
