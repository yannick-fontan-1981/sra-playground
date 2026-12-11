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

import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { count, reference, such } from './reasoning-english.ts';

// The reader checks the actual two shapes together. A matched selection
// alone says nothing about the passive piece or the marker it lost.
export function observedPair(c:CapturedChoiceRationale,r:DirectionalReturn,won:boolean,frames:number,plain=false):Clause|undefined{
  const g=r.nativeCheck, m=g?.observationFacts, f=c.facts as unknown as ActorChoiceFacts;
  if(!g?.matched || !m || !c.criterion.startsWith('actors.') || c.invalid || !c.evidence.length
    || r.sequence!==c.capturedAt.sequence+1 || r.fromLevel!==c.capturedAt.level || !g.observationRef
    || m.beforeRef!==c.capturedAt.observationRef || m.afterRef!==g.observationRef || m.beforeRef===m.afterRef
    || !g.observationRef.startsWith(r.sessionId+':epoch:') || !Array.isArray(m.pieces) || m.pieces.length!==2
    || !Array.isArray(f.actors) || f.actors.length!==2)return;
  const ps=m.pieces as {ink:number;cell:Cell}[];
  if(!ps.every(p=>p && Number.isSafeInteger(p.ink) && p.ink>=0 && valid(p.cell)
    && f.actors.some(a=>a.ink===p.ink)) || ps[0]!.ink===ps[1]!.ink || eq(ps[0]!.cell,ps[1]!.cell))return;
  if(!won && g.reason==='actor_outcome_observed' && m.kind==='relay_pair'
    && f.routeLeg && (plain || f.relay?.held || f.reflection) && f.select===undefined && f.to && valid(f.to)
    && f.command==='ACTION'+r.command && valid(f.from) && !eq(f.from,f.to) && Array.isArray(m.prior) && m.prior.length===2
    && Array.isArray(m.gates) && (plain || m.gates.length<=3)){
    const prior=m.prior as typeof ps;
    if(!prior.every(p=>p && valid(p.cell) && ps.some(a=>a.ink===p.ink))
      || prior[0]!.ink===prior[1]!.ink || eq(prior[0]!.cell,prior[1]!.cell))return;
    const active=ps.find(p=>p.ink===f.actor), other=ps.find(p=>p.ink!==f.actor);
    if(!active || !other || !eq(active.cell,f.to) || !prior.some(p=>p.ink===f.actor&&eq(p.cell,f.from))
      || !prior.some(p=>p.ink===other.ink&&eq(p.cell,other.cell)))return;
    const held=f.relay?.held;
    const anchor=held?.before && held.after && valid(held.control) && eq(held.control,other.cell);
    const partner=anchor?action('hold',{subject:piece(other.ink),object:noun('control',{location:at(other.cell)}),tense:'past'})
      :action('stay',{subject:piece(other.ink),location:at(other.cell),tense:'past'});
    const motion=action('move',{subject:input(Number(f.command.slice(6))),object:piece(active.ink),
      origin:at(f.from),destination:to(at(active.cell)),tense:'past'});
    const clauses:Clause[]=[relate('while',motion,partner)];
    if(plain){
      // A route leg can start part way through a prepared sequence. The
      // original roster identifies the inks, not the two current positions.
      // A shape shift, swap or a new support needs its own account.
      const leg=f.routeLeg, relay=f.relay;
      if('forecast' in f || !relay || relay.held || relay.swap || f.reflection || f.objectMove || f.contact || m.shift
        || relay.addedSupports?.length!==0 || relay.movedLoads?.length!==0
        || leg.actor!==f.actor || !valid(leg.from) || !eq(leg.from,f.from)
        || !valid(leg.end) || !Number.isSafeInteger(leg.moves) || leg.moves<1
        || (leg.moves===1 && !eq(leg.end,active.cell)) || !Array.isArray(f.directions))return;
      const axes=f.directions.filter(d=>d.action===f.command);
      const axis=axes[0]?.axis;
      if(axes.length!==1 || !axis || axis.length!==2 || !c.evidence.includes(axes[0]!.evidence)
        || Math.abs(axis[0]!)+Math.abs(axis[1]!)!==1
        || active.cell[0]-f.from[0]!==axis[0] || active.cell[1]-f.from[1]!==axis[1])return;
      if(!m.gates.every(g=>g && valid(g.cell) && typeof g.before==='boolean' && g.after===g.before)
        || !unique(m.gates.map(g=>g.cell)))return;
      // The reader may omit an occluded passage. Count only what it saw.
      if(!m.gates.length && f.control && valid(f.control.at) && eq(f.control.at,active.cell))
        clauses.push(action('remain',{subject:noun('effect',{of:noun('control')}),state:'unconfirmed'}));
      for(const state of ['open','closed'] as const){
        const seen=m.gates.filter(g=>g.after===(state==='open'));
        if(!seen.length)continue;
        const subject=seen.length===1?noun('passage',{location:at(seen[0]!.cell)}):count('passage',seen.length,undefined,'visible');
        clauses.push(action('stay',{subject,tense:'past',state}));
      }
      return sentences(...clauses);
    }
    const shift=m.shift as {from:Cell;to:Cell}|undefined;
    if(shift){
      if(!valid(shift.from)|| !valid(shift.to) || eq(shift.from,shift.to)
        || ps.some(p=>eq(p.cell,shift.to)) || !f.relay?.movedLoads.some(p=>eq(p,shift.to)))return;
      clauses.push(action('appear',{subject:noun('pattern',{location:at(shift.from)}),tense:'past',location:at(shift.to)}));
    }else if(f.relay?.movedLoads.length)return;
    if(!m.gates.length && shift)clauses.push(action('remain',{subject:noun('access',{of:noun('passage')}),state:'unconfirmed'}));
    for(const gate of m.gates){
      if(!gate || !valid(gate.cell) || typeof gate.before!=='boolean'||typeof gate.after!=='boolean')return;
      const subject=noun('passage',{location:at(gate.cell)});
      clauses.push(gate.before===gate.after?action('stay',{subject,tense:'past',state:gate.after?'open':'closed'})
        :action(gate.after?'open':'close',{subject,tense:'past'}));
    }
    return sentences(...clauses);
  }
  if(plain)return;
  if(!won && g.reason==='actor_outcome_observed' && m.kind==='stationary_selection' && f.select!==undefined
    && f.actor!==f.select && f.command==='ACTION6' && m.target===f.select && m.source===f.actor
    && ps.every(p=>f.actors.some(a=>p.ink===a.ink&&valid(a.cell)&&eq(p.cell,a.cell)))){
    const active=ps.find(p=>p.ink===f.select), other=ps.find(p=>p.ink===f.actor);
    if(!active || !other)return;
    return sentences(action('move',{subject:noun('mark',{modifier:'selection'}),tense:'past',
      origin:piece(other.ink),destination:to(noun('piece',{ink:active.ink,location:at(active.cell)}))}),
      action('stay',{subject:piece(other.ink),tense:'past',location:at(other.cell)}),
      action('stay',{subject:piece(active.ink),tense:'past',location:at(active.cell)}));
  }
  if(won && g.reason==='official_boundary' && m.kind==='shared_arrival' && typeof m.frame==='number'
    && Number.isSafeInteger(m.frame) && m.frame>=0 && m.frame<frames && f.goals?.length===2
    && unique(f.goals) && ps.every(p=>f.goals.some(q=>eq(q,p.cell)))) {
    const on=(p:typeof ps[number])=>action('occupy',{subject:piece(p.ink),
      object:noun('destination',{modifier:'marked',location:at(p.cell)})});
    return sentences(action('show',{subject:reference('frame',m.frame+1),content:relate('while',on(ps[0]!),on(ps[1]!))}),
      action('complete',{subject:such('SIC'),object:reference('level',r.fromLevel),tense:'past'}));
  }
}
