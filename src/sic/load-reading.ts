import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox as Box, NativeRows as Rows } from '../logos-engine/v6-native-types.ts';
import { sha256Bytes } from '../logos-engine/v6-hash.ts';
import { captureChoiceRationale, type CapturedChoiceRationale as Choice } from './choice-rationale.ts';
import { sequentialCarryChoice, type SequentialCarryDisplay } from './choice-sequential-carry-clarity.ts';
import type { CarryChoiceFacts } from './choice-navigation-rationales.ts';
import type { DirectionalReturn } from './directional-return.ts';
import type { FieldInput, ExplanationPresentation } from './resolution-explanation-migration.ts';
import { publicActionLabels } from './public-command-label.ts';
import { colorName } from './contact-discoveries.ts';

type Facts = CarryChoiceFacts & { display: SequentialCarryDisplay };
type Intent = { reason?: string; expectation?: string };
type Location = readonly number[];
const equal = (a:unknown,b:unknown) => JSON.stringify(a)===JSON.stringify(b);
const hash = (s:string) => sha256Bytes(new TextEncoder().encode(s));
const fingerprint = (r:Rows) => hash(JSON.stringify(r)).slice(0,16);
const nat = (v:unknown) => Number.isSafeInteger(v) && Number(v)>=0;
const box = (b:unknown):b is Box => Array.isArray(b) && b.length===4 && b.every(nat) && b[2]>b[0] && b[3]>b[1];
const at = (p:Location) => `(${p[0]!+1}, ${p[1]!+1})`;
const one = <T>(a:T[]) => a.length===1 ? a[0] : undefined;
const width = (b:Box) => b[2]-b[0]+1;
const height = (b:Box) => b[3]-b[1]+1;
const valid = (a:Rows) => !!a.length && a.every(row=>Array.isArray(row)&&row.length===a[0]?.length&&row.every(nat));
const cells = (b:Box,test:(x:number,y:number)=>boolean) => {
  let count=0;
  for(let y=b[1];y<=b[3];y++) for(let x=b[0];x<=b[2];x++) if(test(x,y)) count++;
  return count;
};
const within = (b:Box,x:number,y:number)=>x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3];
const overlaps = (a:Box,b:Box)=>a[0]<=b[2]&&a[2]>=b[0]&&a[1]<=b[3]&&a[3]>=b[1];

// The decision has its own input boundary. No receipt or future board here.
function intention(c:Choice, before:Rows, palette:readonly string[]) {
  const f=c.facts as unknown as Facts;
  const {actor,object,held,frame,phase,display:d,alignment:a,pickupOrder:order,crossing:cross,command}=f;
  if(!box(actor)||!box(object)||!box(frame)||!box(d?.expectedActor)||!nat(d.ink)||!order||!cross
    ||!nat(order.selected)||!Array.isArray(order.options)||!equal(order.options[order.selected]?.object,object)
    ||!c.evidence.includes(order.evidence)||f.delivered==null||!nat(f.delivered)||order.selected!==f.delivered
    ||d.total!==2||order.options.length!==d.total||f.remainingPickups!==d.total-f.delivered||d.finalDelivery
    ||(held!=null&&!box(held))||!valid(before)
    ||[actor,object,frame,d.expectedActor,...(held?[held]:[])].some(b=>b[2]>=before[0]!.length||b[3]>=before.length)
    ||width(object)>=width(frame)-1||height(object)>=height(frame)-1)return;
  const rebuilt=captureChoiceRationale(sequentialCarryChoice(f,d,c.evidence),c.capturedAt);
  if(!rebuilt||rebuilt.criterion!==c.criterion||!equal(rebuilt.clause,c.clause)
    ||!equal(rebuilt.expected,c.expected)||!equal(rebuilt.goal,c.goal))return;
  const move=publicActionLabels[command], end=d.expectedActor, ink=d.ink;
  const name=colorName(ink,palette), [x,y]=actor, [u,v]=end, dx=u-x, dy=v-y, dist=Math.abs(dx)+Math.abs(dy);
  const start=geometricComponents(before);
  const body=one(start.filter(p=>equal(p.bbox,actor)));
  if(!move||!body||body.color===ink||!equal(end,[u,v,actor[2]+dx,actor[3]+dy]))return;
  const visible=(i:number,j:number)=>before[j]?.[i]===ink;
  const next=d.nextPickup;
  const goal=`the ${name} frame at ${at(frame)}`;
  const first=f.delivered===0;
  const lead=first?`the ${name} shape`:`the remaining ${name} shape`;
  const p:Intent={};
  let guard:string;
  if(phase==='approach'&&!held&&!f.movedTogether&&cells(object,visible)>0&&!overlaps(actor,object)){
    guard='carrier_at_predicted_position';
    if(a?.axis==='row'&&!dx&&dy&&v===a.target&&end[1]<=object[3]&&end[3]>=object[1]&&end[0]>object[2]){
      p.reason=`${move} lines the carrier up with ${lead} at ${at(object)}. From row ${v+1} it can approach from the right to pick it up for ${goal}.`;
    }else if(dx<0&&!dy&&overlaps(end,object)&&object[0]<u){
      p.reason=`The carrier is level with ${lead} at ${at(object)}. ${move} should bring it into contact for pickup and delivery to ${goal}.`;
    }else return;
  }else if(phase==='take'&&!held&&!dist&&command===f.interaction&&overlaps(actor,object)&&cells(object,visible)>0){
    guard='object_left_source_and_is_bound_to_the_carrier';
    p.reason=`The carrier now overlaps ${lead} at ${at(object)}. Try ${move} to pick it up for ${goal}. It will need to travel with the carrier across the gap.`;
  }else if(phase==='align'&&held&&f.movedTogether&&a&&dist>0&&one(start.filter(p=>p.color===ink&&equal(p.bbox,held)))){
    guard='object_verified_at_the_new_carrier_position';
    if(a.axis==='row'&&a.returnOverlap&&next&&box(next.box)&&nat(next.ink)&&equal(next.box,f.nextPickup)
      &&!dx&&dy>0&&a.target>=v&&a.target<=next.box[3]&&a.target+height(actor)>next.box[1]
      &&cells(next.box,(i,j)=>before[j]?.[i]===next.ink)>0){
      p.reason=`The carrier is ${a.target-y} pixels above row ${a.target+1}. Move the ${name} shape ${move.toLowerCase()} ${v===a.target?"to that row":"toward it"} before crossing. Returning at that height should put the carrier within reach of the ${colorName(next.ink,palette)} shape at ${at(next.box)}.`;
    }else if(a.axis==='column'&&dx>0&&!dy&&command===cross.forward&&u===a.target&&u===cross.from){
      p.reason=`The carrier is at the right height with the ${name} shape. ${move} takes it to ${at(end)}, the departure point for crossing to ${goal}.`;
    }else return;
  }else if(phase==='release'&&held&&f.movedTogether&&!dist&&command===f.interaction&&next&&box(next.box)
    &&one(start.filter(p=>p.color===ink&&equal(p.bbox,held)))&&held[0]<frame[0]){
    guard='object_preserved_in_its_receiver';
    // A connected region can include a whole section of the rim. Its
    // upper left corner need not be a pixel of the load.
    if(width(held)>width(object)&&height(held)>height(object)&&overlaps(held,frame)
      &&cells(held,(i,j)=>i<frame[0]&&j>frame[3]&&visible(i,j))>0){
      p.reason=`The ${name} shape touches the lower left edge of ${goal}, but part of it still sticks out. Try ${move} to release it and free the carrier for the ${colorName(next.ink,palette)} shape at ${at(next.box)}.`;
      p.expectation=`Watch the lower left edge of the frame at ${at(frame)}. Check that the protruding ${name} pixels disappear and the whole shape appears inside, separate from the carrier at ${at(actor)}.`;
    }
  }else return;
  return {p,body,actor,end,object,held,frame,phase,ink,name,guard,dx,dy,dist,move,a};
}

type Plan=NonNullable<ReturnType<typeof intention>>;
function observation(q:Plan, before:Rows, after:Rows):string|undefined {
  const {body,end,object,held,frame,phase,ink,name,dx,dy,dist,move,a}=q;
  const last=geometricComponents(after);
  if(!one(last.filter(p=>p.color===body.color&&equal(p.bbox,end)&&equal(p.mask,body.mask))))return;
  const seen=(x:number,y:number)=>after[y]?.[x]===ink;
  const sameSize=(b:Box)=>width(b)===width(object)&&height(b)===height(object);
  if(phase==='approach'){
    const covered=cells(object,(i,j)=>before[j]?.[i]===ink&&after[j]?.[i]===body.color);
    if(!cells(object,seen)||cells(object,(i,j)=>before[j]?.[i]===ink?!seen(i,j)&&after[j]?.[i]!==body.color:seen(i,j)))return;
    if(covered&&overlaps(end,object))return `The carrier reached ${at(end)} and now covers part of the ${name} shape at ${at(object)}. The exposed pixels stayed in place. Pickup can now be tested.`;
    if(!covered&&!overlaps(end,object))return `The carrier reached ${at(end)}. The ${name} shape stayed at ${at(object)}, now alongside the carrier to its left. The two are still separate.`;
  }else if(phase==='take'){
    const carried=one(last.filter(p=>p.color===ink&&sameSize(p.bbox)&&p.bbox[3]<end[1]&&end[1]-p.bbox[3]<=height(object)
      &&p.bbox[2]>=end[0]&&p.bbox[0]<end[0]));
    if(!carried||cells(object,seen))return;
    const [l,t]=carried.bbox;
    if(cells(object,(i,j)=>{
      const from=before[j]?.[i], to=seen(l+i-object[0],t+j-object[1]);
      return from===ink?!to:to&&from!==body.color;
    }))return;
    return `The carrier stayed at ${at(end)}. The ${name} shape left ${at(object)} and appeared above it at ${at(carried.bbox)}. A move can now test whether the shape follows.`;
  }else if(phase==='align'&&held&&a){
    const dest:Box=[held[0]+dx,held[1]+dy,held[2]+dx,held[3]+dy];
    const carried=one(last.filter(p=>p.color===ink&&equal(p.bbox,dest)));
    if(!carried||!sameSize(dest)||cells(held,(i,j)=>(before[j]?.[i]===ink)!==seen(i+dx,j+dy)))return;
    const start=`The carrier and the ${name} shape moved ${move.toLowerCase()} together by ${dist} pixels. The shape is now at ${at(dest)}.`;
    const left=a.target-end[1];
    if(a.axis==='column')return start+` The carrier reached ${at(end)}, ready to cross.`;
    return start+(left?` The carrier is still ${left} pixels above row ${a.target+1}, the planned crossing height.`:
      ` The carrier reached row ${a.target+1} and can now move toward the crossing point.`);
  }else if(phase==='release'&&held){
    const inside=one(last.filter(p=>p.color===ink&&sameSize(p.bbox)&&p.bbox[0]>frame[0]&&p.bbox[2]<frame[2]
      &&p.bbox[1]>frame[1]&&p.bbox[3]<frame[3]));
    if(!inside||overlaps(inside.bbox,end)||!cells(held,(i,j)=>!within(frame,i,j)&&before[j]?.[i]===ink)
      ||cells(held,(i,j)=>!within(frame,i,j)&&seen(i,j))||cells(inside.bbox,seen)<=cells(inside.bbox,(i,j)=>before[j]?.[i]===ink))return;
    return `The ${name} shape now fits entirely inside the frame at ${at(frame)}. Its top left corner is at ${at(inside.bbox)}. The part that stuck out disappeared while the carrier stayed at ${at(end)}, confirming the release.`;
  }
}

export type LoadProof={before:Rows; returned?:string; after?:Rows; guard?:string};
export function captureLoad(c:Choice,r:DirectionalReturn,before:Rows,after?:Rows,frames?:readonly Rows[]):LoadProof|undefined {
  if(!c.criterion?.startsWith('sequential_carry_detail.')||c.continuation||c.invalid||!c.capturedAt||!c.facts
    ||c.capturedAt.stepIndex!==0||c.capturedAt.sequence+1!==r.sequence||r.fromLevel!==c.capturedAt.level
    ||r.clickPosition||'ACTION'+r.command!==c.facts.command)return;
  const ref=r.sessionId+':epoch:'+r.fromLevel+':revision:';
  const n=Number(/:revision:(\d+):frame:/.exec(c.capturedAt.observationRef)?.[1]);
  if(!nat(n)||c.capturedAt.observationRef!==ref+n+':frame:'+fingerprint(before))return;
  const g=r.nativeCheck, boundary=r.publicBoundary;
  // Older native receipts omit the public boundary. A supplied one must agree.
  if(boundary&&(boundary.fromState!=='NOT_FINISHED'||boundary.state!=='NOT_FINISHED'
    ||boundary.total!==boundary.completed))return {before};
  if(!after||r.restart||r.gameOver||r.toLevel!==r.fromLevel||g?.family!=='sic_carry_to_frame'||g.matched!==true
    ||(g.experimentVerdict&&g.experimentVerdict!=='supported')||!g.reason||r.frameCount!==1||frames?.length!==1
    ||!equal(frames[0],after)||!valid(after)||after.length!==before.length||after[0]?.length!==before[0]?.length
    ||g.boardFingerprint!==fingerprint(after)||g.observationRef!==ref+(n+1)+':frame:'+g.boardFingerprint)return {before};
  return {before,after,guard:g.reason,returned:g.observationRef};
}

export function loadCandidate(input:FieldInput,proof:LoadProof,prior:ExplanationPresentation) {
  const {field,choice:c,knownEvidence:refs,gameCode,palette=[],legacy}=input;
  if(!c?.capturedAt||!gameCode||!refs||!legacy||input.criteria||c.continuation||c.capturedAt.stepIndex!==0
    ||!c.criterion.startsWith('sequential_carry_detail.')||!captureChoiceRationale(c,c.capturedAt)
    ||!refs.has(c.capturedAt.observationRef)||!c.evidence.every(e=>refs.has(e))||!c.evidence.includes(c.capturedAt.observationRef))return;
  const here=c.capturedAt.observationRef, session=here.split(':epoch:')[0];
  if(!session||!here.endsWith(':frame:'+fingerprint(proof.before)))return;
  const plan=intention(c,proof.before,palette);
  if(!plan)return;
  let text:string|undefined;
  if(field==='result'){
    const revision=Number(/:revision:(\d+):frame:/.exec(here)?.[1]);
    const prefix=session+':epoch:'+c.capturedAt.level+':revision:'+(revision+1)+':frame:';
    if(!proof.after||!proof.returned||!proof.returned.startsWith(prefix)||!refs.has(proof.returned)||proof.returned!==input.returnedRef
      ||proof.guard!==plan.guard||!proof.returned.endsWith(':frame:'+fingerprint(proof.after)))return;
    text=observation(plan,proof.before,proof.after);
  }else{
    if(!equal(input.clause,field==='reason'?c.clause:c.expected))return;
    text=plan.p[field];
  }
  if(!text||text===legacy||text===prior.text)return;
  // The only replacement of an already qualified phrase concerns the
  // ambiguous merged outline. Bind both versions independently.
  if(prior.status!=='prewritten'&&!(plan.phase==='release'&&field!=='result'&&prior.status==='composed_qualified'))return;
  const signed=JSON.stringify(['load.v1',gameCode,field,c,legacy,prior.status,prior.variant??null,prior.text,text,
    field==='result'?[proof.guard,proof.returned]:null],(_,v:unknown)=>
    typeof v==='string'&&v.startsWith(session+':epoch:')?v.slice(session.length):v);
  return {text,digest:hash(signed)};
}
