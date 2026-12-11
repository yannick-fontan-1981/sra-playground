// Independent of the planner. A return can test a prior claim but cannot
// supply an argument to the decision that made it.
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import type { NativeRows as Rows, NativePoint as Point } from '../logos-engine/v6-native-types.ts';
import { describeDisplacement, measureComponentTranslations } from './observed-translation.ts';
import { natural, units, ensure, ink, key, name, point, prose, type Command } from './intent-language.ts';

export type Reading = {reason?:string; expectation?:string; result?:string};
export type Sample = {
  command:Command; palette:readonly string[];
  choice:{criterion:string;facts:Record<string,unknown>;evidence:readonly string[]};
  publicBefore:{level:number;frame:Rows;availableActionIds:readonly number[]};
  publicAfter:{frame:Rows;frames:readonly Rows[];availableActionIds:readonly number[]};
  receipt:{changes?:{regionCount:number;samples:{box:number[];pixels:number;stride:number;before:number[][];after:number[][]}[]};
    translation?:{from:number[];to:number[];sprite:number[][]};
    nativeCheck:{reason:string;matched:boolean|null;experimentVerdict?:string};
    decision:{steps:{action:string}[];stepIndex:number}};
};
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const pixel=(p:Point)=>'pixel ('+point(p).map(v=>v+1).join(', ')+')';
const parts=geometricComponents;
type Part=ReturnType<typeof parts>[number];
const corner=(c:Part):Point=>[c.bbox[0],c.bbox[1]];
const centre=(c:Part):Point=>[c.bbox[0]+c.bbox[2],c.bbox[1]+c.bbox[3]];
const shape=(c:Part)=>JSON.stringify({area:c.area,normalized_mask:c.normalized,palette_value:c.color,scale:c.scale});
async function signature(c:Part) {
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(shape(c)));
  return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
}
export async function bySignature(rows:Rows,s:string) {
  ensure(/^[a-f0-9]{64}$/.test(s));
  const distinct=new Map(parts(rows).map(p=>[shape(p),p]));
  const keys=await Promise.all([...distinct.values()].map(async p=>[await signature(p),shape(p)] as const));
  return parts(rows).filter(p=>keys.some(([h,k])=>s===h&&k===shape(p)));
}

// Exact mask support and component identity are different measurements.
// A stationary patch can merge into a larger shape on the very first frame.
export function traceSilhouette(before:Rows,frames:readonly Rows[],origin:Point,destination:Point) {
  if(!frames.length||same(origin,destination))return;
  const start=parts(before).filter(c=>same(corner(c),origin));
  if(start.length!==1)return;
  const p=start[0]!, k=shape(p);
  if(parts(before).filter(c=>shape(c)===k).length!==1)return;
  const views=frames.map(rows=>{
    const matches=parts(rows).filter(c=>shape(c)===k);
    const retained=p.mask.filter(([x,y])=>rows[origin[1]+y]?.[origin[0]+x]===p.color).length;
    const joined=retained===p.area&&p.mask.some(([x,y])=>[[0,-1],[0,1],[1,0],[-1,0]].some(([dx,dy])=>{
      const i=origin[0]+x+dx!,j=origin[1]+y+dy!;
      return rows[j]?.[i]===p.color&&before[j]?.[i]!==p.color;
    }));
    return {retained,joined,matches:matches.map(corner)};
  });
  const lost=views.findIndex(v=>!v.matches.length);
  return {area:p.area,views,lost,ambiguous:views.some(v=>v.matches.length>1),
    destinationSeen:views.some(v=>v.matches.some(v=>same(v,destination)))};
}

type Border={step:{op:string;stage:string};landing:Point;goal:{actor:string;rim:Point;width:number;territory:[number,number][]};
  previousReturn:{actor:Point;actorMatched:boolean;crossed:boolean;success:boolean};
  choiceBasis:{criterion:string;facts:{sameShape:boolean;peerAnchor:Point}}};
async function boundary(x:Sample) {
  const {step,goal,landing,previousReturn:p,choiceBasis:b}=x.choice.facts as unknown as Border;
  ensure(step.stage==='land'&&step.op===key(x.command)&&p.actorMatched&&p.success&&!p.crossed);
  ensure(b.criterion==='reachable_marker_analogy'&&b.facts.sameShape&&goal.width===x.publicBefore.frame[0]?.length);
  const inside=([x,y]:Point)=>goal.territory.some(([first,length])=>x+y*goal.width>=first&&x+y*goal.width<first+length);
  ensure(inside(landing)&&!inside(goal.rim)&&!inside(p.actor));
  const old=await bySignature(x.publicBefore.frame,goal.actor);
  ensure(old.length===1&&same(corner(old[0]!),p.actor));
  const intent:Reading={
    reason:prose('the last step brought the piece to '+pixel(p.actor)+' on this side of the walking boundary',
      'a marker of the same shape near '+pixel(b.facts.peerAnchor)+' suggests a crossing',
      'try '+name(step.op)+' to reach the far side near '+pixel(landing)),
    expectation:prose('look for the piece beyond the boundary near '+pixel(landing),
      'a return to the edge at '+pixel(goal.rim)+' would mean this attempt failed')};
  const now=await bySignature(x.publicAfter.frame,goal.actor);
  if(now.length===1&&same(corner(now[0]!),goal.rim)&&x.receipt.nativeCheck.experimentVerdict==='refuted')
    intent.result=prose('the piece moved from '+pixel(p.actor)+' to the edge at '+pixel(goal.rim),
      'it stayed on the original side, so this attempt failed to reach '+pixel(landing));
  return intent;
}
type Preview={command:string;from:Point;indicated:Point;peers:Point[];witness:{subjectForm:string;indicatorForm:string}};
const half=([x,y]:Point)=>'column '+(x/2+1)+', row '+(y/2+1);
async function preview(x:Sample) {
  const p=x.choice.facts.preview as Preview;
  ensure(p.command===key(x.command));
  const {frame:before}=x.publicBefore,{frame:after,frames}=x.publicAfter;
  const [actors,markers,left]=await Promise.all([bySignature(before,p.witness.subjectForm),
    bySignature(before,p.witness.indicatorForm),bySignature(after,p.witness.subjectForm)]);
  const a=actors.find(c=>same(centre(c),p.from)), m=markers.find(c=>same(centre(c),p.indicated));
  ensure(a&&m&&actors.length===p.peers.length+1&&p.peers.every(q=>actors.some(c=>same(centre(c),q))));
  const where=p.peers.length?' and whether the other matching shapes stay in place':'';
  const answer:Reading={expectation:prose('check whether '+name(p.command).replace(/^Click at /,'clicking at ')+' takes the piece from '+half(p.from)+
    ' onto the marker at '+half(p.indicated)+where)};
  if(x.receipt.nativeCheck.experimentVerdict!=='undecided'||left.length||p.peers.length)return answer;
  const changed=(rows:Rows)=>a.mask.filter(([u,v])=>rows[a.bbox[1]+v]?.[a.bbox[0]+u]!==a.color).length;
  const first=frames.findIndex(r=>changed(r)>0);
  const mark=m.mask.map(([u,v])=>after[m.bbox[1]+v]![m.bbox[0]+u]!).filter(k=>k!==m.color);
  const why=mark.length===0?'the marker pixels at '+half(p.indicated)+' retain their colors':
    (mark.length===m.area?'all '+units(mark.length,'pixel'):mark.length+' of '+m.area+' pixels')+
      ' of the marker at '+half(p.indicated)+' changed'+(new Set(mark).size===1?' to '+ink(mark[0]!,x.palette):'');
  answer.result=prose(first>=0&&'the outline at '+half(p.from)+' first changed in frame '+(first+1),
    !changed(after)?'all '+a.area+' pixels of the starting shape at '+half(p.from)+' retain their colors in the final view':
      (changed(after)===a.area?'all '+a.area:changed(after)+' of its '+a.area)+' pixels differ in the final view',why.replace('all 1 pixel of','the single pixel of'),
    'SIC could not match the piece, so its arrival at the marker remains unconfirmed');
  return answer;
}
function regionalReturn(x:Sample,probe:string) {
  const {translation:t,changes:c}=x.receipt, patch=c?.samples[0];
  if(!c||!patch||patch.stride!==1||c.regionCount<2)return;
  const crop=(r:Rows,box:number[])=>r.slice(box[1],box[3]!+1).map(row=>row.slice(box[0],box[2]!+1));
  const b=x.publicBefore.frame,d=x.publicAfter.frame;
  const start=(box:number[])=>pixel([box[0]!,box[1]!]);
  const finish=(box:number[])=>pixel([box[2]!,box[3]!]);
  ensure(same(crop(b,patch.box),patch.before)&&same(crop(d,patch.box),patch.after));
  const first=patch.before.flat(),last=patch.after.flat();
  ensure(new Set(first).size===1&&new Set(last).size===1&&first[0]!==last[0]&&patch.pixels===last.length);
  if(t)ensure(same(crop(b,t.from),t.sprite)&&same(crop(d,t.to),t.sprite)&&!same(crop(d,t.from),t.sprite));
  return prose(t&&'the shape at '+start(t.from)+' has a match at '+start(t.to),
    'the '+patch.pixels+'-pixel patch from '+start(patch.box)+' to '+finish(patch.box)+' changed from '+
    ink(first[0]!,x.palette)+' to '+ink(last[0]!,x.palette),units(c.regionCount-1,'other region')+
    ' also changed. The planned '+probe+' test is still pending');
}
function comparisons(x:Sample,repeat:boolean):Reading {
  const {publicBefore:b,publicAfter:d,command,palette}=x, cmd=name(key(command));
  const guard=x.receipt.nativeCheck, facts=x.choice.facts;
  const first=x.choice.criterion==='controls.first_unmeasured';
  const prior=x.choice.criterion==='controls.compare_observed_motion';
  const input=x.choice.criterion.startsWith('input.');
  ensure((input||first||prior)&&command.id!==6);
  const c=facts.comparison as {probe:string};
  const depth=Number(facts.depth);
  const answer:Reading={};
  if(input&&depth>0&&command.id<5){
    answer.expectation=prose('check that '+cmd+' restores the board and controls seen on the earlier visit','this step retraces the route to the pending '+name(c.probe)+' test');
  }else if(input&&c.probe===key(command)&&command.data?.x===undefined&&command.id<5){
    answer.expectation=prose('compare the shapes before and after '+cmd,
      'check which outlines shift or change and whether the same commands are still available');
  }
  if((first||prior)&&facts.command===key(command)){
    answer.expectation=prose('compare the outlines before and after '+cmd,
      prior?'check whether the same shape shifts, another one responds or all stay in place':
        'if a shape moves, measure its direction and distance');
  }
  if(!['observed_public_input_return','control_changed_interface','control_left_interface_unchanged','observe_response_to_available_input'].includes(guard.reason))return answer;
  const size=b.frame.length*b.frame[0]!.length;
  const matches=measureComponentTranslations(b.frame,d.frame,p=>p.area>=4&&p.area*4<size);
  if(!matches.length||!input&&!first||depth>0&&!repeat)return answer;
  const groups=new Map<string,typeof matches>();
  for(const v of matches){const id=v.displacement.join(',');groups.set(id,[...groups.get(id)??[],v]);}
  const describe=(v:typeof matches[number])=>'the '+ink(v.from.color,palette)+' outline at '+pixel(corner(v.from))+
    ' has a match '+describeDisplacement(v.displacement)+', at '+pixel(corner(v.to));
  const group=[...groups.values()].find(s=>s.length>1&&s.length===matches.length-1);
  const distinct=group?matches.find(v=>!group.includes(v)):matches.length===1?matches[0]:undefined;
  const comparison=distinct?describe(distinct):groups.size===1?
    (matches.length===2?'both':'all '+matches.length)+' matched outlines shifted '+describeDisplacement(matches[0]!.displacement):
    matches.length+' outlines show '+groups.size+' different shifts. '+[...groups.values()].slice(0,2).map(g=>describe(g[0]!).replace(/^the/,'The')).join('. ');
  answer.result=prose(depth>0&&'the board and controls match the earlier return from '+cmd,
    depth>0&&(depth===1?'the '+name(c.probe)+' test is still pending':
    units(depth-1,'known step')+(depth===2?' remains':' remain')+' before the '+name(c.probe)+' test'),comparison,group&&group.length+' other outlines shifted '+describeDisplacement(group[0]!.displacement)+' together',
    !(depth>0)&&same(b.availableActionIds,d.availableActionIds)&&'the available commands stayed the same',
    'these matches cannot tell us which shape '+cmd+' controls directly');
  return answer;
}
type Setup={
  phase:string;a:string;b:string;offset:number;expected:string;prepEffect:string;
  cue:{origin:Point;site:Point;newDisplay:boolean;independent:number};moved:number;stationary:number;
  selected:{at:Point};otherSites:number;selection:{repeatedInput:boolean;withoutMeasuredDirection:boolean};
  cause:{tag:string;zoneSize:number;cycle?:{word:string[]}};
  step:{op:string;stage:string;p:Point;c:Point;to:Point;placed:Point;from:Point};
  guard:{actor:Point;piece:Point};nextTest:Setup['step'];next:Setup['step'];landing:Point;
  choiceBasis:{criterion:string;facts:{sameShape:boolean;peerAnchor:Point}};
};
// These questions refer only to the chosen experiment at issue time.
export function preparedQuestion(k:string,c:Command,f:Setup):Reading|undefined {
  const op=key(c),cmd=name(op);
  if(k==='prepared.measure_untried_mobility'&&f.phase==='testMechanismMobility'){
    ensure(f.a===op&&f.selection.repeatedInput===false&&f.selection.withoutMeasuredDirection);
    const cycle=f.cause.tag==='stagnation_repeated_cycle'&&f.cause.cycle?.word;
    ensure(cycle&&cycle.length||f.cause.tag==='stagnation_same_zone'&&f.cause.zoneSize>0);
    return {reason:prose(cycle?'the sequence '+cycle.map(name).join(', ')+' brought the piece back to the same arrangement':
      'the last moves kept the piece in the same region',
      cmd+' is untested here and has no measured walking direction, so SIC tries it on nearby parts'),
      expectation:prose('after '+cmd+', compare the part at '+half(point(f.selected.at))+' and the '+
      units(f.otherSites,'other tracked part')+' with their starting positions')};
  }
  if(k==='prepared.compare_visible_indicator'&&f.phase==='unreadIndicator'){
    const {cue}=f;
    ensure(f.a===op&&cue.newDisplay&&natural(cue.independent)>0&&!same(cue.origin,cue.site));
    return {reason:prose('the piece at '+half(point(cue.origin))+' moved before without a marker',
      'now a marker is visible at '+half(point(cue.site))+', so try '+cmd+' in this new arrangement'),
      expectation:prose('check whether '+cmd+' takes the piece from '+half(cue.origin)+' to the marker at '+
        half(cue.site)+' or leaves it somewhere else')};
  }
  if(k==='prepared.approach_mechanism_test'&&f.phase==='reconfigureMechanism'){
    const {step:s,nextTest:t,guard}=f;
    ensure(s.stage==='move'&&s.op===op&&same(guard.actor,s.p)&&same(guard.piece,s.c)&&same(s.placed,s.c));
    const test=t.stage==='write'&&same(s.to,t.p)&&same(s.c,t.c)&&!same(t.placed,s.c);
    return {expectation:prose('check that '+cmd+' takes the controlled piece from '+half(point(s.p))+' to '+
      half(point(s.to))+' while the other part stays at '+half(point(s.c))),
      reason:test?prose(cmd+' should finish the approach at '+half(s.to),
        'from there, a separate '+name(t.op)+' can test whether the part at '+half(s.c)+' moves to '+half(point(t.placed))):undefined};
  }
  if(k==='prepared.boundary_interact'&&f.phase==='territorialAccess'){
    const {step:s,next:t,choiceBasis:b}=f;
    ensure(s.op===op&&s.stage==='interact'&&t.stage==='land'&&b.criterion==='reachable_marker_analogy'&&b.facts.sameShape);
    return {reason:prose('a matching marker near '+pixel(b.facts.peerAnchor)+' suggests a way across the walking boundary at '+pixel(s.from),
      'try '+cmd+' to make contact before testing a landing near '+pixel(f.landing)+' with '+name(t.op)),
      expectation:prose('watch for contact near '+pixel(s.to)+' and movement of the nearby part',
        'check whether the region around '+pixel(f.landing)+' becomes reachable')};
  }
  if(k==='prepared.comparison_confirmA'&&f.phase==='confirmA'&&op===f.a&&f.prepEffect.startsWith('edit:'))
    return {expectation:prose('before testing '+name(f.b)+', check that '+cmd+' reproduces the earlier pattern of changes')};
  if(k==='prepared.comparison_confirmB'&&f.phase==='confirmB'&&op===f.b){
    const m=/^move:[a-f0-9]{64}\/(-?\d+)\/(-?\d+)$/.exec(f.expected);
    if(!m)return;
    const delta=describeDisplacement([Number(m[1]),Number(m[2])]);ensure(delta);
    return {reason:prose(name(f.a)+' has prepared the board','repeat '+cmd+' to see whether the earlier movement recurs'),
      expectation:prose('look for the same outline '+delta+' from its position just after '+name(f.a))};
  }
}

export async function returnEvidence(x:Sample,repeat=false):Promise<Reading|undefined>{
  try{
    const {criterion:k,facts:f}=x.choice;
    if(k==='prepared.boundary_land'&&f.phase==='territorialAccess')return await boundary(x);
    if(k==='prepared.recheck_witnessed_preview')return await preview(x);
    if(k==='prepared.transfer_approach'&&f.phase==='configuredTransfer'){
      const step=f.step as {op:string;from:Point;to:Point;stage:string};
      ensure(step.stage==='approach'&&key(x.command)===step.op&&x.receipt.nativeCheck.experimentVerdict==='undecided');
      const t=traceSilhouette(x.publicBefore.frame,x.publicAfter.frames,step.from,step.to);
      ensure(t&&t.lost>=0&&!t.ambiguous&&!t.destinationSeen&&t.views.slice(t.lost).every(v=>!v.matches.length));
      const last=t.views.at(-1)!;
      return {result:prose('the outline at '+pixel(step.from)+' stopped matching in frame '+(t.lost+1)+' after '+name(step.op),
        t.views[t.lost]!.joined&&'an adjacent pixel took the same color, joining the outline to a larger patch',
        (last.retained===t.area?'all '+t.area:last.retained+' of its '+t.area)+' pixels retain their original color in the final view',
        'SIC cannot confirm that the piece moved to '+pixel(step.to))};
    }
    if(k==='prepared.return_to_open_experiment'||k==='prepared.probe_known_arrangement'){
      const next=(f.frontier as {question:{probe:string}}).question.probe;
      const op=name(key(x.command)),probe=name(next);
      if(f.phase==='frontierProbe'&&next===key(x.command))return {
        reason:prose('SIC has reached this arrangement before, but has yet to test '+op+' here'),
        expectation:prose('compare piece positions and the available controls before and after '+op)};
      if(f.phase==='frontierRoute')return {
        result:regionalReturn(x,probe),
        reason:prose('repeat '+op+' to retrace a known step toward the arrangement where '+probe+' still needs a test'),
        expectation:prose('check whether '+op+' restores the earlier arrangement and the same controls before testing '+probe)};
    }
    if(f.phase==='confirmControl'&&f.expected==='still'&&f.b===key(x.command)){
      const cmd=name(f.b as string);
      return {reason:prose('try '+cmd+' alone again to check the baseline for the prepared sequence'),
        expectation:prose('compare the settled boards to check that '+cmd+' alone still leaves the board unchanged'),
        result:x.receipt.nativeCheck.experimentVerdict==='supported'&&same(x.publicBefore.frame,x.publicAfter.frame)?
          prose('the board settled back to the same image','this repeats the earlier result for '+cmd+' alone and supports using it as the baseline'):undefined};
    }
    return preparedQuestion(k,x.command,f as unknown as Setup)??comparisons(x,repeat);
  }catch(e){if(e instanceof RangeError||e instanceof TypeError)return;throw e;}
}

// Keep prior public transitions within a single episode and level. Never use
// a projected destination or a later action as a substitute for a receipt.
export function createReturnReader(){
  let level:number|undefined;
  const seen=new Map<string,string>();
  return (x:Sample)=>{
    const {publicBefore:b,publicAfter:d}=x;
    if(b.level!==level){seen.clear();level=b.level;}
    const k=JSON.stringify([b.frame,b.availableActionIds,x.command]);
    const result=JSON.stringify([d.frame,d.availableActionIds]);
    const repeated=seen.get(k)===result;
    seen.set(k,result);
    return returnEvidence(x,repeated);
  };
}
