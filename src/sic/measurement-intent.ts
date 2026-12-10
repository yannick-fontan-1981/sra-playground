/** Render the alternatives already retained by SIC, never a reconstructed plan.
 * The observation reader below is deliberately separate from measurementIntent. */
import { at, ensure, ink, key, list, name, natural, point, project, prose, units,
  type Choice, type Command, type Intent, type Point } from './intent-language.ts';
import type { NativeBox as Box, NativeCommand, NativeRows } from '../logos-engine/v6-native-types.ts';
import { observeSurface, surfaceCrop } from '../logos-engine/v6-surface-program.ts';
import type { SurfaceCopyChoiceFacts as Surface } from './choice-surface-copy-rationale.ts';
import type { LegendRecolorChoiceFacts as Legend } from './choice-legend-recolor-rationale.ts';
import type { Board } from './physical-returns/index.ts';
import type { DirectionalReturn as Receipt } from './directional-return.ts';
import { measureAnimatedContact } from './observed-animation.ts';

const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const center=([x,y,u,v]:Box):Point=>[Math.floor((x+u)/2),Math.floor((y+v)/2)];
const aimCenter=([x,y,u,v]:Box):Point=>[Math.round((x+u)/2),Math.round((y+v)/2)];
const contains=([x,y,u,v]:Box,[a,b]:Point)=>x<=a && a<=u && y<=b && b<=v;
const sectors=['right','lower right','bottom','lower left','left','upper left','top','upper right'] as const;
function sector(n:number) {
  const s=sectors[natural(n)];
  ensure(s);
  return 'the '+s;
}
function diff(a:readonly number[],b:readonly number[]){
  ensure(a.length===b.length && b.length && a.every(Number.isInteger) && b.every(Number.isInteger));
  return a.filter((v,i)=>v!==b[i]).length;
}
function readSurface(f:Surface,c:Command) {
  ensure(f.command.action_ref==='ACTION'+c.id && f.command.data?.x===c.data?.x && f.command.data?.y===c.data?.y);
  ensure(natural(f.models)>0 && f.current[0]===f.pose && f.current[1]===f.active &&
    f.beforeMismatch===diff(f.current[2],f.goal) && f.beforeMismatch>0);
  for(const [x,y,u,v] of [f.workBox,f.referenceBox]) ensure((u-x+1)*(v-y+1)===f.goal.length && u>=x && v>=y);
  ensure(f.predictions.length>0 && f.predictions.length===f.variants &&
    new Set(f.predictions.map(v=>JSON.stringify(v))).size===f.variants);
  if (f.expected) ensure(f.variants===1 && same(f.expected,f.predictions[0]) &&
    diff(f.expected[2],f.goal)===f.afterMismatch);
  if (f.agreed) ensure(f.expected && f.phase==='control');
  return f.predictions.map(([p,h,grid])=>({p,h,changed:diff(f.current[2],grid),left:diff(f.goal,grid)}));
}
function surfaceTest(f:Surface,c:Command,palette:readonly string[]):Intent|undefined {
  const predictions=readSurface(f,c);
  const label=name(key(c)),color=ink(f.color,palette);
  const comparison=f.initialObservation && 'compare the copy around '+at(center(f.workBox))+' with the reference around '+
    at(center(f.referenceBox))+'. They differ at '+f.beforeMismatch+' of '+units(f.goal.length,'pixel');
  const progress=(left:number)=>'reduce the number of mismatched pixels from '+f.beforeMismatch+' to '+left;
  if(f.phase==='stamp') {
    ensure(c.id===6 && f.attachment && !f.agreed && f.attachmentBox && f.expected &&
      contains(f.attachmentBox,point([c.data!.x!,c.data!.y!])) && f.afterMismatch!==null &&
      f.afterMismatch<f.beforeMismatch && f.color===f.active && f.pose===f.desired);
    return {reason:prose(comparison,'the outline of the smaller stamp at '+at(center(f.attachmentBox))+
      ' fits the next '+color+' mark','test whether this click can '+progress(f.afterMismatch))};
  }
  if (f.phase!=='control' || f.active!==f.color || !f.alternative) return;
  const other=f.alternative, second=name(other.command.action_ref), variants=predictions.length;
  ensure(other.command.action_ref!==f.command.action_ref && natural(f.commandsCompared)>1 &&
    natural(other.variants)>0 && f.gain!==null && Number.isFinite(f.gain) && f.gain>=other.gain);
  const sides=sector(f.desired), pose=sector(f.pose);
  if(f.gain===other.gain) ensure(variants>=other.variants);
  const ranking=f.gain===other.gain ?
    label+' and '+second+' tie on predicted progress'+
      (variants===other.variants ? ' and each can distinguish '+units(variants,'outcome')+', so the command order puts '+label+' first' :
      ', but '+label+' can distinguish '+units(variants,'outcome')+' compared with '+other.variants+' for '+second) :
    label+' ranks first among '+units(f.commandsCompared,'command')+
    ' for predicted progress toward this mark, ahead of '+second;
  const marks=predictions.filter(v=>v.changed);
  if (marks.length===variants && f.pose===f.desired && marks.every(v=>v.h===f.color && v.left<f.beforeMismatch)) {
    const aim='the tool is already at '+pose+' for the '+color+' mark';
    const consequence=f.agreed ?
      (f.models===1?'the remaining model predicts': f.models===2?'both remaining models agree':'all '+f.models+' remaining models agree')+
      ' that '+label+' should '+progress(marks[0]!.left) :
      'the '+units(variants,'possible effect')+' of '+label+' would leave '+
        list(marks.map(v=>String(v.left)),'or')+' mismatched pixels instead of '+f.beforeMismatch;
    return {reason:prose(comparison,aim,consequence,!f.agreed && ranking)};
  }
  if (f.agreed) return;
  const alignment=f.pose===f.desired ?
    'the tool is at '+pose+' for the '+color+' mark, but SIC still needs to find the command that applies it' :
    'the tool is at '+pose+', but the next '+color+' mark needs it at '+sides;
  const why=prose(comparison,alignment,ranking);
  ensure(predictions.every(v=>v.h===f.active && (!v.changed || v.p===f.pose)));
  const positions=predictions.filter(v=>!v.changed && v.p!==f.pose).map(v=>sector(v.p));
  const still=predictions.some(v=>!v.changed && v.p===f.pose);
  if (!marks.length || !positions.length) return {reason:why};
  ensure(new Set(positions).size===positions.length);
  const movement='after '+label+', check whether the tool moves to '+list(positions,'or')+' without painting';
  const gaps=marks.map(v=>v.left), sizes=marks.map(v=>String(v.changed));
  ensure(new Set(sizes).size===marks.length);
  const painting=new Set(gaps).size===1 ?
    'if it paints, expect '+list(sizes,'or')+(sizes.length===1 && sizes[0]==='1'?' changed pixel and ':' changed pixels and ')+units(gaps[0]!,'mismatch','mismatches') :
    'if it paints, '+list(marks.map(({changed,left})=>units(changed,'pixel')+
      ' should change with '+units(left,'mismatch','mismatches')+' remaining'),'or');
  return {reason:why,expectation:prose(movement,painting,still && 'the tool and the copy may also stay unchanged')};
}

function legend(f:Legend,c:Command,palette:readonly string[]) {
  ensure(c.id===6 && same(f.click,[c.data?.x,c.data?.y]) && natural(f.unfinished)>0 &&
    f.selecting===(f.active!==f.target) && f.exampleBounds && f.regionCells.some(p=>same(p,f.regionAnchor)) &&
    contains(f.field,f.regionAnchor) && (f.selecting ? f.swatchBounds && contains(f.swatchBounds,f.click) : same(f.regionAnchor,f.click)));
  const shade=ink(f.target,palette), here=at(f.regionAnchor);
  let relation:string, limit:string|undefined;
  if (f.relation==='shell') {
    const proof=f.topologyEvidence as {pocket_count:number;complete_object_topology?:boolean};
    ensure(f.pockets!=null && natural(f.pockets)===proof.pocket_count);
    relation='the outline at '+here+' and its example both have '+units(f.pockets,'visible enclosed space');
    if(f.partialTopology) {
      const edge=f.regionCells.find(([x,y])=>x===f.field[0] || x===f.field[2] || y===f.field[1] || y===f.field[3]);
      ensure(edge && proof.complete_object_topology===false);
      limit='the outline meets the edge at '+at(edge)+', so the count covers only the visible part';
    }
  } else if(f.relation==='surround') relation='the area around the shapes at '+here+' corresponds to the background of the example';
  else if(f.relation==='pocket') relation='the pockets in the example all use '+shade+', including the one corresponding to '+here;
  else return;
  const move=f.selecting ? 'select the '+shade+' swatch at '+at(f.click)+' before painting to match the example' :
    shade+' is already selected, so apply it here to match the example';
  return {reason:prose(relation,limit,move,f.unfinished===1?'this is the last unfinished region':
    units(f.unfinished,'region')+' still need their example colors')};
}

type Quota={singletonPaths:Point[][];expected:number[];rowMarks:number[];columnMarks:number[];rowAfter:number;columnAfter:number;
  clickCell:Point;chain:number};
function quota(q:Quota) {
  const [x,y]=point(q.clickCell);
  ensure(q.expected.length===q.singletonPaths.length && natural(q.chain)<q.expected.length);
  const occupied=q.singletonPaths.flatMap((path,i)=>{
    ensure(natural(q.expected[i]!)<=path.length);
    return path.slice(0,q.expected[i]);
  });
  ensure(occupied.length===new Set(occupied.map(p=>point(p).join(','))).size && occupied.some(p=>same(p,q.clickCell)));
  function countLine(label:string,i:number,n:number,total:number,axis:number) {
    ensure(natural(total)>=natural(n) && occupied.filter(p=>p[axis]===i).length===n);
    return label+' '+(i+1)+' should have '+units(n,'filled cell')+
      (n===total?', meeting its target':', with '+units(total-n,'cell')+' left to reach '+total);
  }
  return {expectation:prose('after the click, '+countLine('row',y,q.rowAfter,q.rowMarks[y]!,1),
    countLine('column',x,q.columnAfter,q.columnMarks[x]!,0))};
}

export function measurementIntent(choice:Choice,c:Command,palette:readonly string[]) {
  return project(()=>{
    ensure(choice.evidence.length);
    const {criterion:k,facts:f}=choice;
    if (k==='surface-copy.stroke-fit-and-control-information.v1') return surfaceTest(f as unknown as Surface,c,palette);
    if (k==='legend-recolor.example-correspondence.v1') return legend(f as unknown as Legend,c,palette);
    if (k==='quotas.extend_unique_prefix' && c.id===6) return quota(f as unknown as Quota);
    if (k==='animation_contact.observe_transient_motion' && f.measuredFrameCount===0 && c.id===6 &&
        same(f.point,[c.data?.x,c.data?.y]) && Array.isArray(f.invitationPair) && f.invitationPair.length===2) {
      const points=f.invitationPair.map((box:Box)=>at(aimCenter(box)));
      ensure(points[0]!==points[1]);
      return {expectation:prose('watch the gap between the pieces near '+list(points),
        'if anything moves during the animation, trace its start and end positions')};
    }
  });
}

type View=Board & {palette?:readonly string[];availableActionIds?:readonly number[]};
const crop=(rows:NativeRows,b:Box)=>surfaceCrop(rows,b).flat();
function border(rows:NativeRows,b:Box) {
  const [l,t,r,u]=b, rim=[];
  for(let y=t-1;y<=u+1;y++) for(let x=l-1;x<=r+1;x++) if(!contains(b,[x,y])) rim.push(rows[y]?.[x]);
  ensure(new Set(rim).size===1);
  return natural(rim[0]!);
}

export function measuredSurfaceResult(choice:Choice,c:Command,before:View,after:View,r:Receipt,won:boolean):string|undefined {
  return project(()=>{
    const guard=r.nativeCheck, first=before.frame, last=after.frame, palette=before.palette;
    ensure(!won && guard?.observationRef && guard.matched!==false && guard.experimentVerdict!=='refuted' &&
      r.command===c.id && !r.restart && !r.gameOver && before.level===after.level && r.fromLevel===before.level &&
      r.toLevel===after.level && before.levelsCompleted===after.levelsCompleted && after.state==='NOT_FINISHED' &&
      same(after.frames.at(-1),last) && palette && choice.evidence.length);
    if(c.id===6) ensure(same(r.clickPosition,[c.data?.x,c.data?.y]));
    const {criterion:k,facts:f}=choice;
    if(k.startsWith('input.encounter_order.') && guard.reason==='observed_public_input_return' &&
       c.id===6 && f.depth===0 && guard.matched===null && same(before.availableActionIds,after.availableActionIds) &&
       after.availableActionIds?.includes(c.id) && (f.comparison as {probe:string}).probe===key(c) &&
       first.length===last.length && first.every((row,y)=>row.length===last[y]?.length)) {
      const different:Point[]=[];
      first.forEach((row,y)=>row.forEach((v,x)=>{if(last[y]![x]!==v) different.push([x,y]);}));
      const what='the click at '+at(r.clickPosition!);
      if (!different.length && after.frames.every(frame=>same(first,frame))) return {reason:prose(
        'after '+what+', every returned frame matched the starting board','the same '+units(after.availableActionIds.length,'command')+
          (after.availableActionIds.length===1?' was':' were')+' still available')};
      if(different.length===1) {
        const [x,y]=different[0]!;
        return {reason:prose('after '+what+', only the pixel at '+at([x,y])+' differed on the settled board',
          'it changed from '+ink(first[y]![x]!,palette)+' to '+ink(last[y]![x]!,palette))};
      }
    }
    if(k==='animation_contact.observe_transient_motion' && guard.reason==='inspect_ordered_return_before_next_aim' &&
        c.id===6 && same(f.point,r.clickPosition)) {
      const cmd:NativeCommand={action_ref:'ACTION6',data:{x:c.data!.x!,y:c.data!.y!}};
      const m=measureAnimatedContact(first,last,after.frames,cmd);
      ensure(m.source && m.peer && !same(m.source,m.peer));
      return {reason:prose('the animation shows a path from '+at(aimCenter(m.source))+' toward the stationary piece at '+at(aimCenter(m.peer)),
        m.contact && 'this path gives SIC a point for the next contact test at '+at(m.contact))};
    }
    if (k==='legend-recolor.example-correspondence.v1' && guard.reason==='legend_color_effect_observed' && guard.matched) {
      const v=f as unknown as Legend;
      ensure(v.selecting && v.swatchBounds && c.id===6 && same(v.click,r.clickPosition) && contains(v.swatchBounds,v.click));
      const patch=crop(first,v.swatchBounds), old=border(first,v.swatchBounds), now=border(last,v.swatchBounds);
      ensure(old!==now && now!==v.target && patch.length && patch.every(i=>i===v.target) &&
        same(patch,crop(last,v.swatchBounds)) && !diff(crop(first,v.field),crop(last,v.field)));
      return {reason:prose('the selection border appeared around the '+ink(v.target,palette)+' swatch at '+at(v.click),
        'the field stayed unchanged')};
    }
    if(k!=='surface-copy.stroke-fit-and-control-information.v1' || guard.reason!=='surface_effect_confirmed' || !guard.matched) return;
    const q=f as unknown as Surface;
    const [prediction]=readSurface(q,c);
    ensure(prediction && q.expected && q.afterMismatch!==null);
    const scene={ref:q.referenceBox,work:q.workBox,swatches:q.swatchBox?{[q.color]:q.swatchBox}:{},
      palette:[...new Set([...q.goal,...q.current[2],q.active,q.color])]};
    const start=observeSurface(first,scene),end=observeSurface(last,scene);
    ensure(start && end && same(start,q.current) && same(end,q.expected) &&
      !diff(q.goal,crop(first,q.referenceBox)) && !diff(q.goal,crop(last,q.referenceBox)));
    const changed=diff(start[2],end[2]), n=diff(end[2],q.goal);
    const gap=n+' of '+q.goal.length+' pixels '+(n===1?'still differs':'still differ')+' from the reference';
    if (changed) return {reason:prose(units(changed,'pixel')+' changed on the copy',
      'the mismatch count went from '+q.beforeMismatch+' to '+n+' out of '+q.goal.length)};
    const motion=start[0]!==end[0] && 'the tool moved from '+sector(start[0])+' to '+sector(end[0]);
    const recolor=start[1]!==end[1] && 'the tool changed from '+ink(start[1],palette)+' to '+ink(end[1],palette);
    if(motion || recolor) return {reason:prose(motion,recolor,'the copy stayed unchanged, so '+gap)};
  })?.reason;
}

