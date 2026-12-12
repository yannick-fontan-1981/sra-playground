import { sha256Bytes } from '../logos-engine/v6-hash.ts';
import type { NativeBox as Box, NativePoint as Point, NativeRows as Rows } from '../logos-engine/v6-native-types.ts';
import { value } from '../logos-engine/v6-coupled-displays.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DisplayCascadeChoiceFacts as Cascade, DisplaySpacingChoiceFacts as Spacing } from './choice-display-coupling-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, color, count, isReasoningClause, noun, reference, sentences, site, such, termList, type Clause, type Term } from './reasoning-english.ts';

const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const fingerprint=(rows:Rows)=>sha256Bytes(new TextEncoder().encode(JSON.stringify(rows))).slice(0,16);
const center=([l,t,r,b]:Box):Point=>[Math.floor((l+r)/2),Math.floor((t+b)/2)];
const at=([x,y]:Point)=>site(x+1,y+1,'pixel');
const prior=(rows:Rows,[x,y]:Point)=>rows[y]?.[x];
const changed=(subject:Term,from:number,to:number)=>action('change',{subject,origin:color(from),
  destination:{preposition:'to',term:color(to)},tense:'past'});
const stable=(subject:Term,ink:number)=>action('remain',{subject,object:color(ink),tense:'past'});
const observed=(subject:Term,from:number,to:number)=>from===to?stable(subject,to):changed(subject,from,to);

function values(rows:Rows,boxes:readonly Box[]) {
  const inks:number[]=[];
  for(const box of boxes) {
    const [l,t,r,b]=box;
    if(!box.every(Number.isSafeInteger)||l<0||t<0||l>r||t>b||b>=rows.length||r>=rows[0]!.length)return;
    const ink=value(rows,box);
    if(ink===null||!Number.isSafeInteger(ink))return;
    inks.push(ink);
  }
  return inks;
}

function separate(f:Spacing,before:Rows,after:Rows,won:boolean):Clause[]|undefined{
  const original=values(before,f.receivers),inks=values(after,f.receivers);
  if(!inks||inks.length<2||!same(original,f.receiverInks))return;
  const group=count('indicator',inks.length,inks.length,'separate');
  const equal=new Set(inks).size===1;
  if(won) {
    if(!equal)return;
    return [action('be',{subject:group,object:color(inks[0]!),tense:'past'})];
  }
  const indices=inks.flatMap((ink,i)=>ink===f.receiverInks[i]?[]:[i]);
  if(!indices.length&&equal)return [stable(group,inks[0]!)];
  if(indices.length)return [action('change',{subject:count('indicator',indices.length,inks.length,'separate'),
    object:noun('color',{article:indices.length===1?'its':'their',...(indices.length>1?{plural:true as const}:{})}),
    location:termList(...indices.map(i=>at(center(f.receivers[i]!)))),tense:'past'})];
  return inks.map((ink,i)=>stable(noun('indicator',{location:at(center(f.receivers[i]!))}),ink));
}

// A control setting can agree with the prediction even when the lamp stays
// dark. Read the intermediate signals and the end of the circuit separately.
function cascade(f:Cascade,before:Rows,after:Rows,controls:number[],won:boolean):Clause[]|undefined{
  const c=f.current;
  const setting=(inks:number[])=>inks.reduce((n,ink,i)=>ink===f.initial?n:n|(1<<i),0);
  if(c.setting!==setting(c.controlInks)||setting(controls)!==f.setting||
    f.setting!==(c.setting^(1<<f.index))||!f.signals.length||f.signals.length!==c.active.length||
    (f.parallel?f.indicators.length!==f.signals.length:f.indicators.length!==1))return;
  const lamps=f.indicators.map(i=>i.box),old=values(before,lamps),inks=values(after,lamps);
  if(!old||!inks||!same(old,f.indicators.map(i=>i.ink))||!same(old,c.lamps??[c.lamp]))return;
  const off=new Set(f.signals.flatMap((s,i)=>c.active[i]?[]:[prior(before,s.cell)]));
  if(off.size!==1||off.has(undefined))return;
  const components:Point[]=[],ports:Point[]=[];
  const active:boolean[]=[];
  for(const [i,g] of f.signals.entries()){
    const first=prior(before,g.cell),second=prior(after,g.cell);
    if(first==null||second==null||off.has(first)===c.active[i]||g.ports.length!==c.ports[i]?.length)return;
    active.push(!off.has(second));
    if(active[i]!==c.active[i])components.push(g.cell);
    for(const [j,p] of g.ports.entries()){
      const a=prior(before,p),b=prior(after,p);
      if(a==null||b==null||a!==c.ports[i]![j])return;
      if(a!==b)ports.push(p);
    }
  }
  const terminal=(i:number)=>f.parallel?i:f.signals.length-1;
  if(inks.some((ink,i)=>active[terminal(i)]!==(ink!==f.initial)))return;
  const indicator=(i:number)=>noun('indicator',{modifier:'final',location:at(center(lamps[i]!))});
  if(won){
    if(!inks.every(ink=>ink!==f.initial)||!old.some(ink=>ink===f.initial))return;
    return [action('be',{subject:f.parallel?count('indicator',inks.length,inks.length,'final'):indicator(0),
      state:'active',tense:'past'})];
  }
  const out:Clause[]=[];
  if(components.length||ports.length){
    const points=components.length?components:ports;
    const subject=noun(components.length?'signal':'inputValue',{
      ...(components.length?{modifier:'intermediate' as const}:{}),
      ...(points.length>1?{plural:true as const}:{}),location:termList(...points.map(at))});
    out.push(action('change',{subject,tense:'past'}));
  } else out.push(action('remain',{subject:noun('signal',{modifier:'intermediate',plural:true}),state:'unchanged',tense:'past'}));
  if(f.parallel && same(old,inks))out.push(action('keep',{subject:count('indicator',inks.length,inks.length,'final'),
    object:noun('color',{article:'their',plural:true}),tense:'past'}));
  else inks.forEach((ink,i)=>{
    if(!f.parallel||ink!==old[i])out.push(observed(indicator(i),old[i]!,ink));
  });
  return out;
}

type Boards={readonly before:Rows;readonly after:Rows;readonly frames?:readonly Rows[]};
export function displayPhysicalReturn(r:DirectionalReturn,choice:CapturedChoiceRationale,won:boolean,boards:Boards):Clause|undefined{
  const c=r.nativeCheck,atChoice=choice.capturedAt;
  if(c?.family!=='sic_display_coupling'||r.command!==6||!r.clickPosition||!r.sessionId||r.restart||r.gameOver
    ||(r.decision&&r.decision.family!==c.family)||atChoice.sequence+1!==r.sequence||atChoice.level!==r.fromLevel
    ||!c.observationRef||!c.boardFingerprint)return;
  const chained=choice.criterion==='display_detail.projected_activation_and_next_control';
  if(!chained&&!['display_detail.test_nearest_rare_indicator','display_detail.restore_periodic_switch_pattern'].includes(choice.criterion))return;
  if(won ? c.reason!=='official_boundary'||c.matched!==true
    : r.toLevel!==r.fromLevel||(chained?c.reason!=='cascade_switch_changed_as_projected'||c.matched!==true
      :c.reason!=='measure_switch_and_remote_indicators'||c.matched!==null))return;
  const {before,after}=boards;
  const revision=Number(/:revision:(\d+):frame:/.exec(atChoice.observationRef)?.[1]);
  const ref=(level:number,n:number,rows:Rows)=>r.sessionId+':epoch:'+level+':revision:'+n+':frame:'+fingerprint(rows);
  if(!Number.isSafeInteger(revision)||atChoice.observationRef!==ref(r.fromLevel,revision,before)
    ||c.observationRef!==ref(r.toLevel,revision+1,after)||!c.observationRef.endsWith(':frame:'+c.boardFingerprint))return;
  try{
    const f=choice.facts as unknown as Spacing|Cascade;
    const original=values(before,f.controls),box=f.controls[f.index];
    if(!box||!original||!same(center(box),r.clickPosition)||!same(original,chained?(f as Cascade).current.controlInks:(f as Spacing).controlInks))return;
    // Completion must have an independent frame. The next settled board
    // authenticates the receipt but cannot be the physical witness.
    const candidates=won?(boards.frames?.length?boards.frames.map((rows,index)=>({rows,index})):r.animation??[]):[{rows:after,index:0}];
    for(const {rows,index} of candidates) {
      if(!Number.isSafeInteger(index)||index<0||rows.length!==before.length||rows.some((row,i)=>row.length!==before[i]?.length))continue;
      const controls=values(rows,f.controls);
      if(!controls||controls[f.index]===original[f.index]||controls.some((ink,i)=>i!==f.index&&ink!==original[i])
        ||new Set(controls.filter(ink=>ink!==f.initial)).size>1)continue;
      const results=chained?cascade(f as Cascade,before,rows,controls,won):separate(f as Spacing,before,rows,won);
      if(!results)continue;
      const click=changed(noun('control',{location:at(center(box))}),original[f.index]!,controls[f.index]!);
      const report=won?sentences(action('show',{subject:reference('frame',index+1),content:click,tense:'past'}),...results,
        action('complete',{subject:such('SIC'),object:reference('level',r.fromLevel),tense:'past'})):sentences(click,...results);
      if(isReasoningClause(report))return report;
    }
  } catch(error){
    if(!(error instanceof TypeError||error instanceof RangeError))throw error;
  }
}
