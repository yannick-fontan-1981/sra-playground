import type { ChoiceRationale } from './choice-rationale.ts';
import type { ActorChoiceFacts, ActorCell as Cell } from './choice-actor-rationales.ts';
import type { ActorRouteForecast } from './choice-actor-expectation.ts';
import { action, input, noun, relate, sentences, site, type Clause, type Term } from './reasoning-english.ts';

type Guard={readonly matched:boolean|null; readonly reason:string|null};
const valid=(p:Cell)=>Array.isArray(p) && p.length===2 && p.every(n=>Number.isSafeInteger(n)&&n>=0);
const eq=(a:Cell,b:Cell)=>a[0]===b[0] && a[1]===b[1];
const unique=(ps:readonly Cell[])=>ps.every(valid)&&new Set(ps.map(p=>p.join(','))).size===ps.length;
const absent=(p:Cell,ps:readonly Cell[])=>!ps.some(q=>eq(p,q));
const at=([x,y]:Cell)=>site(x+1,y+1);
const piece=(ink:number)=>noun('piece',{ink});
const to=(term:Term)=>({preposition:'to' as const,term});

// This *specific* pose guard identifies a native RelayStep. relayAgreement
// compares every colored actor, load, reflector, support and subject from
// relayPose(scene) with the predicted arrangement. It can accept an
// occluded gate, so neither opening nor closing is inferred here. Other
// uses of actor_outcome_observed (selection, contact probes, etc.) do
// not supply this evidence.
export function observedRelayPose(choice:ChoiceRationale|undefined,guard:Guard|null|undefined,won=false):Clause|undefined{
  if(won || guard?.matched!==true || guard.reason!=='actor_outcome_observed' || !choice || choice.invalid
    || choice.criterion!=='actors.follow_required_route' || !choice.evidence.length)return;
  const f=choice.facts as unknown as ActorChoiceFacts & {forecast?:ActorRouteForecast};
  const pose=f.forecast;
  if(pose?.kind!=='pose' || pose.guard!=='relay_pose' || pose.selection || f.select!==undefined
    || !f.relay || f.reflection || !f.to || !valid(f.from) || !valid(f.to) || !/^ACTION[1-5]$/.test(f.command)
    || pose.actors.length!==2 || f.actors.length!==2 || !unique(f.goals)
    || !unique(pose.actors.map(a=>a.from)) || !unique(pose.actors.map(a=>a.to))
    || !pose.actors.every(p=>Number.isSafeInteger(p.ink)&&p.ink>=0&&f.actors.filter(a=>a.ink===p.ink
      && (f.index>0||eq(a.cell,p.from))).length===1))return;
  const active=pose.actors.find(p=>p.ink===f.actor), partner=pose.actors.find(p=>p.ink!==f.actor);
  if(!active || !partner || !eq(f.from,active.from) || !eq(f.to,active.to))return;
  const d=f.directions.filter(d=>d.action===f.command);
  if(d.length!==1 || !choice.evidence.includes(d[0]!.evidence))return;
  const [dx,dy]=d[0]!.axis;
  if(dx===undefined || dy===undefined || !Number.isInteger(dx) || !Number.isInteger(dy) || Math.abs(dx)+Math.abs(dy)!==1)return;
  const follows=(p:Cell,q:Cell)=>q[0]-p[0]===dx && q[1]-p[1]===dy;
  if(!follows(f.from,f.to))return;
  const label=(p:Cell,after:boolean)=>{
    if(!absent(p,f.goals))return noun('destination',{modifier:'marked',location:at(p)});
    if(pose.fields.some(g=>g.control && eq(g.control,p) && (after?g.heldAfter:g.heldBefore)))
      return noun('control',{location:at(p)});
    return at(p);
  };
  const motion=action('move',{subject:input(Number(f.command.slice(6))),object:piece(f.actor),
    origin:label(f.from,false),destination:to(label(f.to,true)),tense:'past'});
  const stationary=eq(partner.from,partner.to);
  if(!stationary && (!follows(partner.from,partner.to) || !eq(partner.to,active.from)))return;
  const other=label(partner.to,true);
  const paired=stationary
    ? action('stay',{subject:piece(partner.ink),destination:{preposition:other.kind==='site'?'at':'on',term:other},tense:'past'})
    : action('move',{subject:piece(partner.ink),origin:label(partner.from,false),
        destination:{preposition:'into',term:noun('square',{modifier:'vacated',location:at(partner.to)})},tense:'past'});
  const lines:Clause[]=[relate('while',motion,paired)];
  if(pose.groups.length!==4 || new Set(pose.groups.map(g=>g.kind)).size!==4)return;
  for(const g of pose.groups){
    if(!unique(g.before)||!unique(g.after))return;
    const from=g.before.filter(p=>absent(p,g.after)), end=g.after.filter(p=>absent(p,g.before));
    if(!from.length && !end.length)continue;
    if(!stationary || g.kind!=='reflector' || from.length!==1 || end.length!==1 || !follows(from[0]!,end[0]!))return;
    const pull=eq(end[0]!,active.from), push=eq(from[0]!,active.to);
    if(pull===push)return;
    lines.push(action('move',{subject:noun('reflector'),origin:label(from[0]!,false),tense:'past',
      destination:pull?{preposition:'into',term:noun('square',{modifier:'vacated',location:at(end[0]!)})}:to(label(end[0]!,true))}));
  }
  return sentences(...lines);
}
