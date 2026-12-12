import { sha256Bytes } from '../logos-engine/v6-hash.ts';
import type { NativeBox as Box, NativePoint as Point, NativeRows as Rows } from '../logos-engine/v6-native-types.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import { captureChoiceRationale, type CapturedChoiceRationale as Choice } from './choice-rationale.ts';
import { coupledClarityRationale, type CoupledClarityFacts } from './choice-coupled-clarity.ts';
import { sequentialCarryChoice, type SequentialCarryDisplay } from './choice-sequential-carry-clarity.ts';
import type { CarryChoiceFacts } from './choice-navigation-rationales.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { publicActionLabels } from './public-command-label.ts';
import { colorName } from './contact-discoveries.ts';
import { action, noun, sentences, site, type Clause } from './reasoning-english.ts';

type Boards = {before:Rows; after:Rows; frames?:readonly Rows[]};
type Palette = readonly string[];
type Reading = {
  command:string; click?:Point; reason:string; result:string; finding:Clause;
  family:string; guard:string;
  verify:(before:Rows, after:Rows, frames:readonly Rows[])=>boolean;
};
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const nat=(x:unknown):x is number=>Number.isSafeInteger(x) && Number(x)>=0;
const point=(x:unknown):x is Point=>Array.isArray(x)&&x.length===2&&x.every(nat);
const box=(x:unknown):x is Box=>Array.isArray(x)&&x.length===4&&x.every(nat)&&x[2]!>=x[0]!&&x[3]!>=x[1]!;
const corner=([x,y]:Box):Point=>[x,y];
const xy=([x,y]:Point)=>`(${x+1}, ${y+1})`;
const pixel=([x,y]:Point)=>site(x+1,y+1,'pixel');
const hash=(b:Rows)=>sha256Bytes(new TextEncoder().encode(JSON.stringify(b))).slice(0,16);
const one=<T>(a:T[])=>a.length===1?a[0]:undefined;
const pair=(v:unknown):v is readonly [Point,Point]=>Array.isArray(v)&&v.length===2&&v.every(point);
const delta=([x,y]:Point,[u,v]:Point)=>Math.abs(u-x)+Math.abs(v-y);
const sameSource=(c:Choice,r:ReturnType<typeof coupledClarityRationale>)=>{
  const actual=r && captureChoiceRationale(r,c.capturedAt,c.continuation);
  return actual && actual.criterion===c.criterion && same(actual.clause,c.clause)
    && same(actual.expected,c.expected) && same(actual.goal,c.goal);
};

type Grid = {width:number; height:number; origin?:Point; left:number; top:number; unit:number; pitch:number;
  pairColor:number; paint:number};
type Step = {command?:string; positions?:number[]; pose?:{cell:number; selected:boolean}; heldMember?:number;
  click?:Box; action?:{data?:{x:number;y:number}}; direction?:number; stoppedMember?:number;
  position?:{members:number[];selected:number|null;auxiliaries:number[]}};

// Match two square footprints even if identical paint joins them into a single component.
// A change of selection also has to change the inner square of the movable stop.
function paired(c:Choice,palette:Palette):Reading|undefined {
  const f=c.facts as unknown as CoupledClarityFacts, s=f.sites;
  if(!s || !pair(s.pieces) || !pair(s.projected) || !point(s.meeting) || !s.matchingAppearance ||
    !nat(f.remaining) || f.remaining<2 || !/^ACTION[1-46]$/.test(f.input) || !Array.isArray(s.changes)
    || s.changes.length || !Array.isArray(s.crossings) || s.crossings.length || !Array.isArray(s.occupied))return;
  const [a,b]=s.pieces,[u,v]=s.projected,o=s.obstacle;
  const pressure=f.kind==='pressure', aux=f.kind==='auxiliary', direct=f.kind==='pair';
  const g=f.field as Grid;
  const size=direct?delta(a,u):pressure?g?.unit:g?.pitch;
  const origin:Point=pressure?g?.origin! :aux?[g?.left,g?.top]:[0,0];
  const ink=pressure?g?.paint:g?.pairColor;
  if(!point(origin)||!nat(size)||size<3 || (!direct && (!(pressure||aux)||!nat(g?.width)||!g.width||!nat(ink))))return;
  const at=([x,y]:Point):Point=>direct?[x,y]:[origin[0]+x*size,origin[1]+y*size];
  const pos=(p:Point)=>pressure?`row ${p[1]+1}, column ${p[0]+1}`:xy(at(p));
  const place=(p:Point)=>pressure?site(p[0]+1,p[1]+1):pixel(at(p));
  const paint=direct?'':colorName(ink,palette);
  const move=publicActionLabels[f.input];
  const select=f.select,stop=o?.stoppingUse, clear=o?.clearedUse??s.clearedUse;
  let reason:string, result:string, click:Point|undefined;
  let guard=pressure?'verify_movable_stop_joint_positions_and_passages':'observed_joint_displacement';
  if(direct){
    const path=f.route as {actions:string[];expected:Box[][]}, i=c.capturedAt.stepIndex;
    const points=(boxes:unknown)=>Array.isArray(boxes)&&boxes.length===2&&boxes.every(box)
      &&boxes.every(([y,x,z,w])=>z-y+1===size&&w-x+1===size)?boxes.map(([y,x])=>[x,y]):undefined;
    if(!c.continuation?.matched || c.continuation.observationRef!==c.capturedAt.observationRef ||
      c.continuation.action!==c.capturedAt.sequence || !f.retained || !Array.isArray(path?.expected)
      || path.expected.length!==i+3 || f.remaining!==3 || path.actions?.[i]!==f.input
      || !same(points(path.expected[i-1]),[a,b]) || !same(points(f.previous),[a,b])
      || !same(points(path.expected[i]),[u,v]) || !same(points(f.projected),[u,v])
      || !same(points(path.expected[i+1]),[u,[v[0],u[1]]]) || !same(points(path.expected[i+2]),[a,a])
      || !same(s.meeting,a) || !same(a,[b[0],b[1]-size]) || !same(u,[a[0]+size,a[1]]) || !same(v,[b[0]-size,b[1]])
      || f.gapAfter!==delta(u,v) || f.gapBefore!==delta(a,b) || !publicActionLabels[path.actions[i+1]!]
      || !publicActionLabels[path.actions[i+2]!])return;
    reason=`The squares are stacked. ${move} would split them so ${publicActionLabels[path.actions[i+1]!]} can lift the lower one while the upper one stays at ${xy(u)}. That lines them up for a meeting at ${xy(a)}.`;
    result=`The squares separated to ${xy(u)} and ${xy(v)}. Watch the upper one on ${publicActionLabels[path.actions[i+1]!]} — if it moves too, the rows will still differ.`;
  }else{
    if(!Array.isArray(f.route)||f.route.length!==f.remaining || c.continuation)return;
    const path=f.route as Step[], first=path[0]!, cell=([x,y]:Point)=>y*g.width+x;
    const positions=(t?:Step)=>pressure?t?.positions:t?.position?.members;
    const members=(p:unknown)=>pressure?p:(p as Step['position'])?.members;
    if(!same(members(f.previous),[cell(a),cell(b)]) || !same(members(f.projected),[cell(u),cell(v)])
      || !same(positions(first),[cell(u),cell(v)]) || !same(positions(path.at(-1)),[cell(s.meeting),cell(s.meeting)])
      || (pressure?first.command!==f.input:!select&&'ACTION'+(Number(first.direction)+1)!==f.input))return;
    if(o && (!point(o.before)||!point(o.after)|| (pressure&&first.pose?.cell!==cell(o.after))
      ||(aux&&!first.position?.auxiliaries.includes(cell(o.after)))))return;
    if(stop){
      const t=path[stop.commands-1];
      if(!point(stop.piece)||!point(stop.obstacle)||!t||positions(t)?.[stop.member]!==cell(stop.piece)
        || delta(stop.piece,stop.obstacle)!==1 || (pressure?t.pose?.cell!==cell(stop.obstacle)||t.heldMember!==stop.member
          :t.stoppedMember!==stop.member||!t.position?.auxiliaries.includes(cell(stop.obstacle))))return;
    }
    if(clear && (!point(clear.cell) || !positions(path[clear.commands-1])?.includes(cell(clear.cell))
      || (clear.evidence&&!c.evidence.includes(clear.evidence))))return;
    if(select){
      if(!o || !same(a,u) || !same(b,v) || !same(o.before,o.after) || f.input!=='ACTION6')return;
      const p=at(select==='pair'?a:o.before), half=Math.floor((size-1)/2);
      click=[p[0]+half,p[1]+half];
      if(pressure ? first.action?.data?.x!==click[0] || first.action.data.y!==click[1] ||first.pose?.selected!==(select==='obstacle')
        :!same(first.click,[...p,p[0]+size-1,p[1]+size-1]) || first.position?.selected!==null)return;
      if(aux)guard='observed_directional_focus_transfer';
    }
    const next=path[1]!, label=publicActionLabels[pressure?next.command!:'ACTION'+(Number(next.direction)+1)];
    if(!label)return;
    if(select==='pair' && o){
      const purpose=stop&&same(stop.obstacle,o.before)
        ?`The block at ${pos(o.before)} can now hold one piece at ${pos(stop.piece)}.`
        :clear?.evidence?`The block is out of the way. The pair's route now uses the cleared tile at ${pos(clear.cell)}.`:undefined;
      if(!purpose || !f.knownSelection)return;
      const future=positions(next);
      if(!future || future.length!==2)return;
      const fixed=[a,b].findIndex((p,i)=>cell(p)===future[i]);
      if(same(future,[cell(a),cell(b)]))return;
      reason=`${purpose} Click the first square at ${pos(a)} to give the pair control again.`;
      result=`Both squares turned ${paint}. The block stayed put. ${label} can now test whether ${fixed<0?'both move':`the ${fixed?'first':'second'} moves while the other stays put`}.`;
    }else if(pressure&&o&&stop&&(select==='obstacle'||f.selectedObstacle)){
      if(!point(o.nextStop)||!same(u,a)||!same(v,b)||!next.pose?.selected)return;
      const aim=`The plan needs the block at ${pos(stop.obstacle)} to hold one square at ${pos(stop.piece)}.`;
      if(select==='obstacle'){
        if(next.pose.cell!==cell(o.nextStop)||delta(o.nextStop,o.before)!==1)return;
        reason=`${aim} Click the block at ${pos(o.before)} to move it separately.`;
        result=`The block and both squares changed color in place. ${label} can test whether the block alone moves to ${pos(o.nextStop)}.`;
      }else{
        if(!same(o.nextStop,o.after)||delta(o.after,o.before)!==1||!first.pose?.selected)return;
        reason=`${aim} Now that the block is selected, ${move} should move just the block toward that spot.`;
        result=`The block moved alone to ${pos(o.after)}. Independent control worked, so the plan can continue with ${label}.`;
      }
    }else if(aux&&same(a,u)&&!same(b,v)&&!o&&clear?.evidence&&same(a,clear.cell)&&clear.commands===1
      && b[1]===v[1] && v[0]===b[0]-1 && delta(u,v)<delta(a,b)){
      reason=`The first square is on the cleared tile at ${pos(a)}. ${move} can bring the second one left toward its column while the first stays there.`;
      result=`The first square stayed on ${pos(a)}. The other moved left to ${pos(v)}, closing the gap by one square. The plan calls for ${label} next.`;
    }else if(aux&&o&&same(b,v)&&same(o.before,o.after)&&stop?.member===1&&stop.commands===1&&same(stop.piece,b)
      &&same(o.before,[b[0],b[1]+1])&&same(u,[a[0],a[1]+1])&&b[1]>u[1]&&positions(next)?.[0]===cell([u[0],b[1]])){
      guard='observed_one_piece_stopped_by_auxiliary';
      reason=`The block just below ${pos(b)} should hold the second square there. That lets ${move} bring just the first square closer to its row.`;
      result=`Only the first square moved, to ${pos(u)}. The second stayed above the block. One more ${label} should put both on row ${at(b)[1]+1}.`;
    }else return;
  }
  if(!sameSource(c,coupledClarityRationale(f,c.evidence)))return;
  const reached=(p:Point)=>action('reach',{subject:noun('square'),object:place(p),tense:'past'});
  const finding=sentences(reached(u),reached(v),...(o?[action('reach',{subject:noun('obstacle'),object:place(o.after),tense:'past'})]:[]),
    ...(select?[action('change',{subject:noun('color',{modifier:'selection'}),tense:'past'})]:[]));
  return {reason,result,finding,click,command:f.input,family:'sic_verify_coupled_route',guard,
    verify(before,after,frames){
      if(frames.length!==1)return false;
      const tile=(rows:Rows,p:Point,d=0)=>{
        const [x,y]=at(p);
        if(rows[y+size-1]?.[x+size-1]===undefined)return;
        const patch=rows.slice(y+d,y+size-d).flatMap(row=>row.slice(x+d,x+size-d));
        if(new Set(patch).size===1)return patch[0];
      };
      const start=tile(before,a), end=tile(after,u);
      if(!nat(start)||!nat(end)||tile(before,b)!==start||tile(after,v)!==end || (start!==end)!==!!select
        || (!direct && (select==='pair'?end!==ink:!f.selectedObstacle&&start!==ink)))return false;
      if(!same(a,u)&&tile(after,a)===end || !same(b,v)&&tile(after,b)===end)return false;
      if(o){
        const initial=tile(before,o.before,1), final=tile(after,o.after,1);
        if(!nat(initial)||!nat(final)||(initial!==final)!==!!select || !same(o.before,o.after)&&tile(after,o.before,1)===initial)return false;
      }
      return true;
    }};
}

// During the crossing, the load can touch its matching frame. A bounding
// box of the joined shape would falsely put its top edge at the receiver.
function carry(c:Choice,palette:Palette):Reading|undefined {
  const f=c.facts as unknown as CarryChoiceFacts&{display:SequentialCarryDisplay};
  const {actor,object,frame,phase,command,alignment:align,crossing:cross,pickupOrder:order,held,display:d}=f;
  if(c.continuation||!box(actor)||!box(object)||!box(frame)||!d||!box(d.expectedActor)||!nat(d.ink)||!cross
    ||!order || !c.evidence.includes(order.evidence)||order.options?.length!==2||order.selected!==0
    ||!same(order.options[0]?.object,object)||!d.nextPickup||!same(order.options[1]?.object,d.nextPickup.box)
    ||!box(d.nextPickup.box)||!nat(d.nextPickup.ink)||f.delivered!==0||d.finalDelivery||f.remainingPickups!==2
    ||!sameSource(c,sequentialCarryChoice(f,d,c.evidence)))return;
  const ink=d.ink,name=colorName(ink,palette),other=colorName(d.nextPickup.ink,palette);
  const move=publicActionLabels[command],end=d.expectedActor,[x,y]=actor,[u,v]=end;
  const source=held??object, target=xy(corner(frame)), width=object[2]-object[0], height=object[3]-object[1];
  const step=Math.abs(x-u)+Math.abs(y-v);
  let reason:string,result:string,guard:string,dest:Point;
  if(!move|| !box(source)||!same(end,[u,v,actor[2]+u-x,actor[3]+v-y]))return;
  if(phase==='approach'&&!held&&align?.axis==='row'&&x===u&&step>0&&same(order.from,actor)){
    const first=order.options[0]!.distance, second=order.options[1]!.distance;
    if(first==null||second==null||first!==order.distance||first>second
      ||Math.abs(v-align.target)>=Math.abs(y-align.target)||object[2]>=u)return;
    const why=order.basis==='center'?`The ${name} object is closer vertically than the ${other} one.`:
      first===second?`Both pickup rows are equally close. The plan starts with the upper ${name} object.`:
      `The ${name} object has the nearer pickup row.`;
    reason=`${why} ${move} heads for row ${align.target+1} to collect it for the matching frame at ${target}.`;
    result=`The carrier reached ${xy(corner(end))}. The ${name} object stayed at ${xy(corner(object))}. ${v===align.target?'The row lines up, so try moving left toward it.':`Another ${Math.abs(v-align.target)} pixels vertically will line up the pickup.`}`;
    guard='carrier_at_predicted_position';dest=corner(object);
  }else if(phase==='take'&&!held&&command===f.interaction&&!step&&object[2]>=x&&object[1]>=y&&object[3]<=actor[3]){
    reason=`The carrier now overlaps the right edge of the ${name} object at ${xy(corner(object))}. Try ${move} here to pick it up for the frame at ${target}.`;
    dest=corner(actor);
    result=`The carrier stayed at ${xy(dest)}. The ${name} shape reappeared above it. A move can now test whether it follows.`;
    guard='object_left_source_and_is_bound_to_the_carrier';
  }else if(held&&f.movedTogether&&phase==='align'&&align&&step>0){
    dest=[held[0]+u-x,held[1]+v-y];
    if(align.axis==='row'&&align.returnOverlap&&same(f.nextPickup,d.nextPickup.box)&&x===u&&v>y&&align.target>v){
      reason=`Move down with the ${name} object before crossing. Starting at row ${align.target+1} should leave the carrier within reach of the ${other} object on the return trip.`;
      result=`Both moved down ${step} pixels. The ${name} object followed to ${xy(dest)}, and the carrier still needs ${align.target-v} pixels to reach the crossing row.`;
    }else if(align.axis==='column'&&u===cross.from&&x<u&&v===y&&align.target===u&&command===cross.forward){
      reason=`The carrier is on the crossing row with the ${name} object. ${move} should take it to the departure point at ${xy(corner(end))}.`;
      result=`Both moved right ${step} pixels. The carrier reached the departure point with the load at ${xy(dest)}. Another ${move} can test the crossing.`;
    }else return;
    guard='object_verified_at_the_new_carrier_position';
  }else if(phase==='cross'&&held&&f.movedTogether&&command===cross.forward&&x===cross.from&&u===cross.to&&u>x&&v===y){
    dest=[u+x-held[0],held[1]];
    if(dest[0]>=frame[0]||dest[0]+width<frame[0]||dest[1]+height<=frame[3])return;
    reason=`The carrier is at ${xy(corner(actor))}, where ${move} can cross the gap. Take the ${name} object across to its frame at ${target}.`;
    result=`The carrier crossed to ${xy(corner(end))}. The load switched sides and touches the frame at its lower left. It still extends outside, so delivery remains to be tested.`;
    guard='carrier_crossed_and_object_appeared_at_receiver';
  }else return;
  if(!point(dest))return;
  const finding=sentences(action('reach',{subject:noun('carrier'),object:pixel(corner(end)),tense:'past'}),
    phase==='take'?action('appear',{subject:noun('object',{ink}),destination:{preposition:'beside',term:noun('carrier')},tense:'past'}):
      action('reach',{subject:noun('object',{ink}),object:pixel(dest),tense:'past'}));
  return {reason,result,command,guard,family:'sic_carry_to_frame',finding,
    verify(before,after,frames){
      const previous=geometricComponents(before),last=geometricComponents(after);
      const body=one(previous.filter(p=>same(p.bbox,actor)));
      if(!body||body.color===ink||!one(last.filter(p=>p.color===body.color&&same(p.bbox,end)&&same(p.mask,body.mask))))return false;
      const [l,t,h,k]=frame;
      const rim=(i:number,j:number)=>((i===l||i===h)&&j>t&&j<k)||((j===t||j===k)&&i>l&&i<h);
      const shape=(rows:Rows,[i,j]:Point)=>rows.slice(j,j+height+1).flatMap((row,b)=>
        row.slice(i,i+width+1).flatMap((v,a)=>v===ink?[[a,b] as Point]:[]));
      const load=phase==='take'?one(last.filter(p=>p.color===ink && p.bbox[2]-p.bbox[0]===width && p.bbox[3]-p.bbox[1]===height
        && p.bbox[3]<y && y-p.bbox[3]<=height && p.bbox[2]>=x && p.bbox[0]<x)):undefined;
      if(phase==='take'&&!load)return false;
      const pattern=shape(before,corner(source)), seen=shape(after,load?corner(load.bbox):dest);
      if(!pattern.length || !seen.length || [before,...frames].some(rows=>{
        for(let j=t;j<=k;j++)for(let i=l;i<=h;i++)if(rim(i,j)&&rows[j]?.[i]!==ink)return true;
        return false;
      }))return false;
      if(load)return frames.length===1&&pattern.length<seen.length
        && pattern.every(([a,b])=>after[load.bbox[1]+b]?.[load.bbox[0]+a]===ink&&after[object[1]+b]?.[object[0]+a]!==ink)
        &&seen.every(([a,b])=>[ink,body.color].includes(before[object[1]+b]?.[object[0]+a]??-1));
      if(!one(previous.filter(p=>p.color===ink&&same(p.bbox,source)))||!same(pattern,seen))return false;
      if(phase!=='cross')return frames.length===1&&!!one(last.filter(p=>p.color===ink&&same(p.bbox,[...dest,dest[0]+width,dest[1]+height])));
      if(frames.length<3 || !pattern.some(([a,b])=>rim(dest[0]+a,dest[1]+b)))return false;
      let left=source[0];
      for(const rows of frames.slice(0,-1)){
        const carried=one(geometricComponents(rows).filter(p=>p.color===ink && p.area===pattern.length && same(shape(rows,corner(p.bbox)),pattern)));
        if(!carried || carried.bbox[0]<=left || carried.bbox[0]>=dest[0])return false;
        left=carried.bbox[0];
      }
      return pattern.every(([a,b])=>after[source[1]+b]?.[source[0]+a]!==ink);
    }};
}

function reading(c:Choice,palette:Palette){
  const here=c.capturedAt;
  if(!here || c.invalid || !c.facts || !Array.isArray(c.evidence)
    || !c.evidence.includes(here.observationRef)&&!c.continuation)return;
  if(c.criterion?.startsWith('coupled_clarity.'))return paired(c,palette);
  if(c.criterion?.startsWith('sequential_carry_detail.'))return carry(c,palette);
}

export function routeReading(c:Choice,field:'reason'|'expectation',palette:Palette=[]):string|undefined {
  if(field==='reason')return reading(c,palette)?.reason;
}
export function routeReturn(c:Choice,r:DirectionalReturn,b:Boards):Clause|undefined {
  const p=reading(c,[]), g=r.nativeCheck, {before,after,frames}=b;
  if(!p||g?.family!==p.family||g.matched!==true||g.reason!==p.guard|| (g.experimentVerdict && g.experimentVerdict!=='supported')||r.restart||r.gameOver
    ||'ACTION'+r.command!==p.command||!same(r.clickPosition,p.click)||r.fromLevel!==r.toLevel||r.fromLevel!==c.capturedAt.level
    ||r.sequence!==c.capturedAt.sequence+1||!frames?.length||frames.length!==r.frameCount||!same(frames.at(-1),after)
    ||!before?.[0]?.length||[before,...frames].some(rows=>!Array.isArray(rows)||rows.length!==before.length
      ||rows.some(row=>!Array.isArray(row)||row.length!==before[0]!.length||!row.every(nat))))return;
  const ref=r.sessionId+':epoch:'+r.fromLevel+':revision:';
  const n=Number(/:revision:(\d+):frame:/.exec(c.capturedAt.observationRef)?.[1]);
  if(!nat(n)||c.capturedAt.observationRef!==ref+n+':frame:'+hash(before)
    ||g.boardFingerprint!==hash(after)||g.observationRef!==ref+(n+1)+':frame:'+g.boardFingerprint)return;
  if(p.verify(before,after,frames))return p.finding;
}
export function routeResultText(c:Choice,clause:Clause,palette:Palette=[]):string|undefined {
  if(clause?.kind!=='sentences')return;
  const p=reading(c,palette);
  if(p&&same(p.finding,clause))return p.result;
}
