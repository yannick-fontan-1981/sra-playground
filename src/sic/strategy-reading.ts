// A projected dependency is a reason for the plan, not evidence of a later
// action. Only the separate copy measurement below can read a returned frame.
import {geometricComponents} from '../logos-engine/v6-native-observer.ts';
import {observeSurface, surfaceCrop} from '../logos-engine/v6-surface-program.ts';
import type {NativeBox as Box, NativePoint as Point} from '../logos-engine/v6-native-types.ts';
import type {MaskedPiecesChoice} from './choice-masked-pieces-rationale.ts';
import type {SeatedAccessFacts} from './choice-seated-contact-rationale.ts';
import type {SlotTransferFacts} from './choice-slot-transfer-rationale.ts';
import type {SurfaceCopyChoiceFacts} from './choice-surface-copy-rationale.ts';
import type {ObservedCommandChoice} from './observed-command-frontier.ts';
import type {Sample, Reading} from './return-evidence.ts';
import {at, ensure, ink, key, list, name, natural, prose, units} from './intent-language.ts';

type Row = Sample & {sequence:number;publicAfter:{level:number}};
type Before = Pick<Row,'command'|'choice'|'palette'|'publicBefore'>;
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const center=([l,t,r,b]:Box):Point=>[Math.floor((l+r)/2),Math.floor((t+b)/2)];
const covers=(p:Point,mask:readonly Point[],q:Point)=>mask.some(([x,y])=>x+p[0]===q[0]&&y+p[1]===q[1]);

// The inventory order breaks a tie. Name the second site only if the same
// visible token pattern occurs exactly as often as the available matches.
function inventory(x:Before):Reading {
  const f=x.choice.facts as unknown as SlotTransferFacts;
  const {slot,source,matchingSources:matches,sourceBox:box,slotBox}=f;
  ensure(f.stage==='select_matching_token'&&f.active===null&&source!==undefined&&slot!==undefined&&matches&&box&&slotBox);
  ensure(f.contents.indexOf(null)===slot&&f.contents.length===f.targets.length&&
    f.contents.every((v,i)=>v===null||v===f.targets[i])&&f.expectedActive===source&&
    same(f.contents,f.expectedContents)&&same(f.available,f.expectedAvailable));
  ensure(matches[0]===source&&matches.every((s,i)=>f.available?.[s]===true&&(!i||s>matches[i-1]!)));
  ensure(key(x.command)==='ACTION6:'+center(box).join(','));
  const value=f.targets[slot],linked=typeof value==='string';
  ensure(typeof value==='number'||linked&&/^call:\d+$/.test(value));
  ensure(linked||matches.length>1);
  const hue=linked?Number(value.slice(5)):value;
  const [l,t,r,b]=box,w=r-l+1,h=b-t+1;
  ensure(w>=3&&h>=3&&l>=0&&t>=0);
  const rows=x.publicBefore.frame;
  const tokens=geometricComponents(rows).filter(p=>{
    const [a,y,z,j]=p.bbox;
    if(y!==t||j!==b||z-a+1!==w||p.color!==hue)return false;
    for(let i=y;i<=j;i++)for(let k=a;k<=z;k++){
      if((rows[i]![k]===hue)!==(!linked||i===y||i===j||k===a||k===z))return false;
    }
    return true;
  }).sort((a,b)=>a.bbox[0]-b.bbox[0]);
  ensure(tokens.length===matches.length&&same(tokens[0]?.bbox,box));
  const color=ink(hue,x.palette),target='slot '+(slot+1)+' at '+at(center(slotBox));
  const why=linked?'needs a link to the '+color+' sequence':'calls for '+color+' in the reference pattern';
  const tie=tokens.length===1?'the only match':tokens.length===2?
    'inventory order puts it ahead of the match in column '+(1+center(tokens[1]!.bbox)[0]):
    'it comes first among '+tokens.length+' matches in inventory order';
  return {reason:prose(target+' is the first empty slot and '+why,
    'select the '+(linked?'hollow ':'solid ')+color+' token at '+at(center(box))+(tokens.length===1?', ':', since ')+tie)};
}

type Planned = MaskedPiecesChoice & {before:Point[]; movingIndex:number; from:Point; to:Point;
  finalFit:boolean; remainingMoves:number; vacated:Point[]; dependency:{pieceIndex:number;routeStep:number;cell:Point;projected:Point}};
function clearance(x:Before):Reading {
  const f=x.choice.facts as unknown as Planned;
  const {scene,stepIndex:i,movingIndex:m,from,to,dependency:d}=f;
  ensure(f.kind==='move'&&!f.finalFit&&f.command===key(x.command)&&d&&d.routeStep===i+2&&d.pieceIndex!==m);
  const [index,delta,after]=f.route[i]!,[other,,next]=f.route[i+1]!;
  const a=scene.bodies[m]!,b=scene.bodies[other]!;
  ensure(same(f.before,i===0?scene.bodies.map(piece=>piece.position):f.route[i-1]?.[2])&&
    after.every((position,j)=>j===m||same(position,f.before[j]))&&same(next[m],to));
  ensure(index===m&&other===d.pieceIndex&&same(after[m],to)&&same(f.before[m],from)&&same(next[other],d.projected));
  ensure(f.variants.length>0&&f.variants.every(v=>same(v,after))&&same([from[0]+delta[0],from[1]+delta[1]],to));
  ensure(f.remainingMoves===f.route.length-i&&f.vacated.some(p=>same(p,d.cell))&&a.color!==b.color);
  ensure(covers(from,a.mask,d.cell)&&!covers(to,a.mask,d.cell)&&!covers(after[other]!,b.mask,d.cell)
    &&covers(d.projected,b.mask,d.cell)&&same(after[other],f.before[other]));
  const color=ink(a.color,x.palette),otherColor=ink(b.color,x.palette);
  const gap=same(from,d.cell)?'its starting cell':'the cell at '+at(d.cell);
  return {reason:prose(name(f.command)+' should take the '+color+' piece from '+at(from)+' to '+at(to),
    'that would free '+gap+' for the '+otherColor+' piece at '+at(after[other]!)+' on the next planned piece move',
    'this is the first of '+units(f.remainingMoves,'remaining piece move')+' to the marked opening')};
}

function approach(x:Before):Reading {
  const f=x.choice.facts as unknown as SeatedAccessFacts;
  ensure(f.roomIntent==='open'&&!f.seated&&!f.probe&&!f.contact&&!f.entersFrame&&!f.darkProbe&&!f.refusals.length);
  ensure(f.floorOrigin==='survey'&&f.floorEvidence&&x.choice.evidence.includes(f.floorEvidence)&&f.command===key(x.command));
  ensure(f.landing&&f.origin&&!same(f.landing,f.target)&&!same(f.landing,f.origin)&&!f.openings?.length);
  ensure(f.reserve!==null&&natural(f.reserve)>=natural(f.routeLength)&&f.routeLength>1);
  const [x0,y0]=f.origin, [x1,y1]=f.landing;
  const direction=x0===x1?(y1>y0?'ACTION2':'ACTION1'):y0===y1?(x1>x0?'ACTION4':'ACTION3'):undefined;
  ensure(f.command===direction);
  return {reason:prose(name(f.command)+' leads to surveyed floor at '+at(f.landing),
    'with '+units(f.reserve,'move')+' left, the route takes '+units(f.routeLength,'command')+
    ' including this one to test the wall control at '+at(f.target as Point),
    'it may open a passage without using a lighting slot')};
}

type Cavity = {strategy:string;command:string;slots:number;openings:Box[];tracked?:Point;openingEvidence:string;
  frontier:{depth:number;comparison:ObservedCommandChoice}};
function gaps(x:Before):Reading {
  const f=x.choice.facts as unknown as Cavity,c=f.frontier.comparison;
  ensure(f.strategy==='compare_access_to_slot'&&!f.tracked&&x.choice.evidence.includes(f.openingEvidence)&&
    f.command===key(x.command)&&f.frontier.depth===0&&c.probe===f.command&&f.slots===f.openings.length);
  const centers=f.openings.map(center);
  ensure(new Set(centers.map(p=>p.join())).size===f.slots);
  const columns=[...new Set(centers.map(p=>p[0]+1))].sort((a,b)=>a-b);
  ensure(columns.length>1&&columns.length<=4&&columns.length<f.slots);
  ensure(f.openings.every(([l,t,r,b])=>l>=0&&t>=0&&l<=r&&t<=b&&b<x.publicBefore.frame.length&&r<x.publicBefore.frame[t]!.length));
  const n=natural(c.witnessedReturns),m=natural(c.alternativeReturns),op=name(c.probe);
  let order:string;
  if(c.criterion==='only'){
    ensure(!c.alternative&&c.otherInputs===0&&!c.nearestAlternatives.length);
    order=op+' is the only remaining test at this distance';
  }else{
    ensure(c.alternative&&c.alternative!==c.probe&&c.nearestAlternatives[0]?.action===c.alternative&&
      c.nearestAlternatives[0].returns===m&&!c.nearestAlternatives[0].deferred);
    const rival=name(c.alternative);
    ensure(c.criterion==='encounter_order'&&n===m||c.criterion==='fewer_returns'&&n<m);
    order=n===m?op+' and '+rival+' have '+units(n,'test')+' each, so test order puts '+op+' first':
      'try '+op+' before '+rival+' because it has fewer tests here ('+n+' versus '+m+')';
  }
  return {reason:prose(order,'the aim is to find which shape can reach one of the '+f.slots+' possible openings between matching edges'),
    expectation:prose('watch the gaps in columns '+list(columns.map(String))+' during '+op,
      'check whether a shape passes through, stops inside or stays outside')};
}

// Here every surviving model predicts a different state. If two models can
// explain one outcome, the distinct predictions alone cannot establish counts.
function paint(x:Row):Reading {
  const f=x.choice.facts as unknown as SurfaceCopyChoiceFacts;
  const {nativeCheck:c}=x.receipt,{publicBefore:a,publicAfter:b}=x;
  ensure(f.phase==='control'&&!f.agreed&&!f.expected&&f.command.action_ref===key(x.command)&&a.level===b.level);
  ensure(c.reason==='observe_surface_effect'&&c.matched===null&&c.experimentVerdict!=='refuted'&&same(b.frames.at(-1),b.frame));
  ensure(f.models>1&&f.models===f.variants&&f.models===f.predictions.length&&
    new Set(f.predictions.map(s=>JSON.stringify(s))).size===f.models);
  const {goal,current,referenceBox:ref,workBox:work}=f;
  ensure(same(goal,surfaceCrop(a.frame,ref).flat())&&same(goal,surfaceCrop(b.frame,ref).flat()));
  const scene={ref,work,swatches:{},palette:[...new Set([...goal,...current[2],f.active,f.color])]};
  const end=observeSurface(b.frame,scene);
  ensure(same(current,observeSurface(a.frame,scene))&&end&&end[0]===current[0]&&end[1]===current[1]&&f.predictions.some(s=>same(end,s)));
  const delta=(p:readonly number[],q:readonly number[])=>{ensure(p.length===q.length);return p.filter((v,i)=>q[i]!==v).length;};
  const changed=delta(current[2],end[2]),before=delta(current[2],goal),after=delta(end[2],goal);
  ensure(f.active===current[1]&&f.pose===current[0]&&f.predictions.every(v=>v[2].length===goal.length));
  ensure(changed>0&&before===f.beforeMismatch&&before>after&&before-after<changed&&after>1);
  return {result:prose('after '+name(key(x.command))+', '+units(changed,'pixel')+' changed on the copy',
    'compared with the reference, the number of mismatches fell from '+before+' to '+after+' out of '+units(goal.length,'pixel'),
    'only one of the '+f.models+' tool models predicted this result, so SIC can rule out the '+(f.models===2?'other':'other '+(f.models-1)))};
}

function decision(x:Before):Reading {
  switch(x.choice.criterion){
    case 'slots.select_matching_token':return inventory(x);
    case 'masked-pieces.route-vacancy-and-control-test.v1':return clearance(x);
    case 'seated-contact.contact-return-and-access-prerequisites.v1':return approach(x);
    case 'cavity-access.measured-stop-or-contrasting-control.v1':return gaps(x);
    default:return {};
  }
}
export function createStrategyReading(){
  return (x:Row):Reading=>{
    const {choice,command,publicBefore,palette}=x;
    if(!choice?.evidence?.length||!publicBefore.availableActionIds.includes(command.id))return {};
    const before={choice,command,publicBefore,palette};
    try{
      if(choice.criterion==='surface-copy.stroke-fit-and-control-information.v1')return paint(x);
      return decision(before);
    }catch(error){
      if(error instanceof TypeError||error instanceof RangeError)return {};
      throw error;
    }
  };
}
