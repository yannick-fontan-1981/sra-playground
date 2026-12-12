import type { NativeRows as Rows } from '../logos-engine/v6-native-types.ts';
import type { ActorChoiceFacts, ActorCell as Cell } from './choice-actor-rationales.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, count, input, noun, relate, sentences, site, termList, type Clause } from './reasoning-english.ts';

type Actor = {ink:number;cell:Cell};
type Gate = {cell:Cell;before:boolean;after:boolean};
const valid = (p:Cell) => Array.isArray(p) && p.length===2 && p.every(n=>Number.isSafeInteger(n) && n>=0);
const eq = (p:Cell,q:Cell) => p[0]===q[0] && p[1]===q[1];
const unique = (ps:readonly Cell[]) => ps.every(valid) && new Set(ps.map(p=>p.join(','))).size===ps.length;
const at = ([x,y]:Cell) => site(x+1,y+1);

// For a stationary pair with a projected transfer, recover the grid from
// both actors and visible gates independently of the two object sites.
// Changed pixels at the projected ends do not identify the payload.
function changedPatterns(before:Rows,after:Rows,actors:Actor[],gates:Gate[],start:Cell,end:Cell) {
  const w=before[0]?.length??0,h=before.length;
  if (h!==after.length || ![...before,...after].every(row=>row.length===w)) return false;
  const points=[...actors,...gates].map(a=>a.cell);
  const cols=1+Math.max(...points.map(p=>p[0])), rows=1+Math.max(...points.map(p=>p[1]));
  let grid:((p:Cell,frame:Rows)=>number|undefined)|undefined;
  for (let pitch=3; pitch*cols<=w && pitch*rows<=h; pitch+=2) {
    for (let l=0;l<pitch && l+pitch*cols<=w;l++) for (let t=0;t<pitch && t+pitch*rows<=h;t++) {
      const mid=Math.floor(pitch/2);
      const sample=([x,y]:Cell,frame:Rows)=>frame[t+y*pitch+mid]?.[l+x*pitch+mid];
      if (actors.some(a=>sample(a.cell,before)!==a.ink || sample(a.cell,after)!==a.ink)
        || gates.some(g=>(sample(g.cell,before)!==sample(g.cell,after))!==(g.before!==g.after))) continue;
      if (grid) return false;
      grid=sample;
    }
  }
  if (!grid || !unique([...points,start,end])) return false;
  return grid(start,before)!==grid(start,after) && grid(end,before)!==grid(end,after);
}

// The guard establishes the pose. Only readRelayPair's before/after gate
// observations can establish an opening, including on a prepared route.
export function observedControlTest(c:CapturedChoiceRationale, r:DirectionalReturn,
  {before,after}:{before:Rows;after:Rows}):Clause|undefined {
  const g=r.nativeCheck, m=g?.observationFacts, f=c.facts as unknown as ActorChoiceFacts;
  if (!f || c.criterion!=='actors.test_control_link') return;
  const {routeLeg:leg,control,relay}=f, prev=c.continuation;
  if (g?.matched!==true || g.reason!=='actor_outcome_observed' || m?.kind!=='relay_pair' || m.shift || r.gameOver
    || c.invalid || f.command!=='ACTION'+r.command
    || m.beforeRef!==c.capturedAt.observationRef || m.afterRef!==g.observationRef || m.beforeRef===m.afterRef
    || f.index!==c.capturedAt.stepIndex || !valid(f.from) || !f.to || !valid(f.to)
    || !leg || leg.actor!==f.actor || !valid(leg.from) || !eq(leg.from,f.from) || !Array.isArray(leg.gates)
    || !control || control.release!==false || !valid(control.at) || !Array.isArray(control.passages)
    || !unique(control.passages) || f.select!==undefined || f.contact || f.objectMove || !relay
    || relay.held || relay.swap || relay.addedSupports?.length!==0 || !Array.isArray(relay.movedLoads)
    || !Array.isArray(m.pieces) || !Array.isArray(m.prior) || !Array.isArray(m.gates)
    || !Array.isArray(f.actors) || f.actors.length!==2) return;
  if (f.index>0 ? !prev?.matched || prev.action!==c.capturedAt.sequence || prev.observationRef!==m.beforeRef
    || !prev.guard || prev.reason!==g.reason : !c.evidence.includes(c.capturedAt.observationRef)) return;
  const pieces=m.pieces as Actor[], prior=m.prior as Actor[], gates=m.gates as Gate[];
  if (![pieces,prior].every(ps=>ps.length===2 && ps.every(p=>p && Number.isSafeInteger(p.ink)
      && p.ink>=0 && f.actors.some(a=>a.ink===p.ink)) && ps[0]!.ink!==ps[1]!.ink && unique(ps.map(p=>p.cell)))
    || !gates.every(a=>a && typeof a.before==='boolean' && typeof a.after==='boolean' && (!a.before || a.after))
    || !unique(gates.map(a=>a.cell))) return;
  const opened=gates.filter(a=>!a.before && a.after);
  if (!opened.length || opened.length!==control.passages.length || opened.length!==leg.gates.length
    || !opened.every(a=>control.passages.some(p=>eq(p,a.cell))
      && leg.gates.some(p=>p.open===true && valid(p.cell) && eq(p.cell,a.cell)))) return;
  const active=pieces.find(p=>p.ink===f.actor), other=pieces.find(p=>p.ink!==f.actor);
  if (!active || !other || !eq(f.to,active.cell) || !prior.some(p=>p.ink===f.actor && eq(p.cell,f.from))
    || !prior.some(p=>p.ink===other.ink && eq(p.cell,other.cell))) return;
  const clauses:Clause[]=[];
  const stayed=(p:Actor)=>action('stay',{subject:noun('piece',{ink:p.ink}),location:at(p.cell),tense:'past'});
  if (eq(f.from,f.to)) {
    const event=relay.future, origin=event?.objectFrom?.[0], target=event?.objectTo?.[0];
    if (!leg.event || !event || event.kind!=='transfer' || event.command!==f.command || event.remaining!==0
      || !origin || !valid(origin) || event.objectFrom?.length!==1 || !target || !valid(target) || event.objectTo?.length!==1
      || !eq(target,control.at) || relay.movedLoads.length!==1 || !valid(relay.movedLoads[0]!) || !eq(relay.movedLoads[0]!,target)
      || !changedPatterns(before,after,pieces,gates,origin,target)) return;
    clauses.push(relate('and',stayed(active),stayed(other)),
      action('change',{subject:noun('pattern',{plural:true,location:termList(at(origin),at(target))}),tense:'past'}),
      action('remain',{subject:noun('transfer',{of:noun('object')}),state:'unconfirmed'}));
  } else {
    const axes=f.directions?.filter(a=>a.action===f.command), axis=axes?.[0]?.axis;
    if (f.reflection || relay.movedLoads.length || !eq(control.at,f.to) || !axis || axis.length!==2
      || axes.length!==1 || !c.evidence.includes(axes[0]!.evidence) || Math.abs(axis[0]!)+Math.abs(axis[1]!)!==1
      || f.to[0]-f.from[0]!==axis[0] || f.to[1]-f.from[1]!==axis[1]) return;
    clauses.push(relate('while',action('move',{subject:input(r.command),object:noun('piece',{ink:f.actor}),origin:at(f.from),
      destination:{preposition:'onto',term:noun('control',{location:at(f.to)})},tense:'past'}),stayed(other)));
  }
  const sites=opened.map(p=>at(p.cell));
  clauses.push(action('open',{subject:noun('passage',{location:sites.length===1?sites[0]:termList(...sites),
    ...(sites.length>1?{plural:true}:{})}),tense:'past'}));
  for (const state of ['open','closed'] as const) {
    const stable=gates.filter(g=>g.before===g.after && g.after===(state==='open'));
    if (stable.length) clauses.push(action('stay',{subject:stable.length===1?noun('passage',{location:at(stable[0]!.cell)})
      :count('passage',stable.length,undefined,'other'),tense:'past',state}));
  }
  return sentences(...clauses);
}
