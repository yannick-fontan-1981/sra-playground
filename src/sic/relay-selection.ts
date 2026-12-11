import type { NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import { contactCellBox, type FrontierContact } from './contact-frontier.ts';
import type { RelayStep } from './relay-transport-plan.ts';
import { action, check, noun, relate, sentences, site } from './reasoning-english.ts';
import { commandTerm } from './choice-input-rationale.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';

const actor=noun('piece',{modifier:'controlled'});
const valid=(v:unknown):v is number=>typeof v==='number' && Number.isSafeInteger(v) && v>=0;
const at=(w:number,n:number)=>site(n%w+1,Math.floor(n/w)+1);
// The transfer may affect a passenger, or the marked piece itself. The
// following selection is a separate command, never a result of this one.
export function relaySelection(c:FrontierContact,i:number,refs:readonly string[]) {
  const s=c.project.steps[i] as RelayStep, plan=c.relay?.plan;
  if (!plan || !s || s.op!==c.transform || !c.priorContact || !refs.includes(c.priorContact)
    || !c.width || c.project.purpose!=='reach_goal' || !c.pitch?.every(v=>valid(v)&&v>0) || !c.origin?.every(valid)
    || !valid(s.peerFrom) || s.peerFrom!==s.peerTo || !valid(s.from)) return;
  const {landing,launch}=plan.design, op=commandTerm(s.op);
  const next=c.project.steps[i+1] as RelayStep|undefined;
  const cargo=s.passenger?.source;
  if (!op || !valid(landing) || !valid(launch) || !next) return;
  if (cargo!==undefined ? !valid(cargo) || !s.boundary || !s.role || s.from!==s.to || s.placed!==landing
    || !c.project.steps.slice(i+1).some(v=>v.from===launch&&v.op===s.op&&v.to===landing)
    : s.role || s.from!==launch || s.to!==landing || !next.select || next.from!==landing
      || next.peerTo!==landing || next.to!==s.peerFrom) return;
  const ids=[s.from,s.peerFrom,landing,...(cargo===undefined?[]:[cargo])];
  if (new Set(ids).size!==ids.length) return;
  const here=at(c.width,s.from),there=at(c.width,landing),other=noun('piece',{modifier:'other',location:at(c.width,s.peerFrom)});
  const hold=action('stay',{subject:other,manner:'in place'});
  const proof={width:c.width,ids,boxes:ids.map(k=>contactCellBox(c,k))};
  if (cargo!==undefined) return {proof,why:sentences(
    action('need',{subject:actor,object:noun('landing',{location:there}),destination:{preposition:'for',term:noun('transfer',{modifier:'next'})}}),
    action('use',{object:op,purpose:action('test',{object:noun('support',{location:there})}),
      destination:{preposition:'with',term:noun('object',{location:at(c.width,cargo)})}})),
    expected:sentences(check(relate('while',action('leave',{subject:noun('object'),object:at(c.width,cargo)}),
      action('change',{subject:noun('pattern',{location:there})}))),
      check(relate('and',action('stay',{subject:noun('piece',{modifier:'marked'}),location:here}),hold)))};
  return {proof,why:sentences(action('transfer',{subject:op,object:actor,origin:here,tense:'may',destination:{preposition:'to',term:there}}),
    action('verify',{object:noun('arrival'),destination:{preposition:'before',term:noun('selection',{of:other})}})),
    expected:check(relate('while',action('move',{subject:noun('piece',{modifier:'marked'}),origin:here,destination:{preposition:'to',term:there}}),hold))};
}

export function relaySelectionReturn(q:CapturedChoiceRationale,r:DirectionalReturn,
  {before,after,frames}:{before:NativeRows;after:NativeRows;frames?:readonly NativeRows[]}) {
  const p=q.facts.relaySelection as NonNullable<ReturnType<typeof relaySelection>>['proof'];
  const s=q.facts.step as RelayStep;
  if (!p || !s || s.op!=='ACTION'+r.command || r.nativeCheck?.reason!=='measure_prepared_return' ||
    !q.evidence.includes(q.facts.priorContact as string) || !frames?.length || frames.length!==r.frameCount ||
    !valid(p.width) || !p.width || p.width!==q.facts.width || !Array.isArray(p.boxes) || !Array.isArray(p.ids)) return;
  const {width:w,ids,boxes}=p;
  const src=s.passenger?.source,dest=src===undefined?s.to:s.placed;
  if (!valid(dest) || ids.join()!==[s.from,s.peerFrom,dest,...(src===undefined?[]:[src])].join() ||
    boxes.length!==ids.length || new Set(ids).size!==ids.length || s.peerTo!==s.peerFrom || !valid(s.peerFrom)) return;
  const base=boxes[0]!;
  if (!base || boxes.some((b,i)=>!Array.isArray(b)||b.length!==4||!b.every(valid)||b[2]!>=before[0]!.length||b[3]!>=before.length
    || [0,1].some(j=>{const span=base[j+2]!-base[j]!+1;
      const index=(v:number)=>j?Math.floor(v/w):v%w;
      return span<=0 || b[j+2]!-b[j]!+1!==span || b[j]! - base[j]! !== span*(index(ids[i]!)-index(s.from));}))) return;
  const tile=(rows:NativeRows,b:NativeBox)=>rows.slice(b[1],b[3]+1).flatMap(row=>row.slice(b[0],b[2]+1));
  const [a,b,c,d]=boxes as [NativeBox,NativeBox,NativeBox,NativeBox];
  if (frames.some(f=>tile(f,b).join()!==tile(before,b).join()) || JSON.stringify(frames.at(-1))!==JSON.stringify(after)) return;
  const fixed=tile(before,b),start=tile(before,a),end=tile(after,c);
  // Exactly one accent replaces part of the matching outline. Background
  // changes alone cannot establish which piece is selected.
  const mismatches=start.flatMap((v,i)=>v===fixed[i]?[]:[i]), k=mismatches[0];
  if (k===undefined || mismatches.length!==1) return;
  const ink=start[k]!,body=fixed[k]!;
  if (fixed.includes(ink) || start.filter(v=>v===ink).length!==1 || !start.includes(body)) return;
  const held=action('stay',{subject:noun('piece',{modifier:'other'}),location:at(w,s.peerFrom),tense:'past'});
  if (src!==undefined) {
    if (!d || frames.some(f=>tile(f,a).join()!==start.join()) || s.from!==s.to) return;
    const cargo=tile(before,d);
    const colors=[...new Set(cargo)].filter(v=>!tile(after,d).includes(v)&&!tile(before,c).includes(v)&&end.includes(v));
    if (colors.length!==1 || cargo.join()===end.join()) return;
    return sentences(action('stay',{subject:noun('piece',{modifier:'marked'}),location:at(w,s.from),tense:'past'}),held,
      action('appear',{subject:noun('pattern',{article:'a',ink:colors[0]}),location:at(w,dest),tense:'past'}),
      action('confirm',{subject:noun('change',{article:'this'}),object:noun('support'),negative:true}));
  }
  if (tile(after,a).some(v=>v===ink||v===body) || tile(before,c).some(v=>v===ink||v===body) ||
    start.some((v,i)=>v===ink||v===body?end[i]!==v:end[i]===ink||end[i]===body)) return;
  return sentences(relate('while',action('move',{subject:noun('piece',{modifier:'marked'}),origin:at(w,s.from),
    destination:{preposition:'to',term:at(w,dest)},tense:'past'}),held),
    action('verify',{object:noun('selection'),destination:{preposition:'before',term:noun('push',{modifier:'next'})}}));
}
