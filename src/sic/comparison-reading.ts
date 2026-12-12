/** Read only the chosen relation and the public return. A command can
 * confirm one part of a forecast while invalidating the rest of the plan. */
import type { NativeRows as Rows, NativePoint as P, NativeBox as Box } from '../logos-engine/v6-native-types.ts';
import { geometricComponents as parts } from '../logos-engine/v6-native-observer.ts';
import { orderedTransientComponentPathFacts } from '../logos-engine/v6-transient-measurements.ts';
import { supportParts } from '../logos-engine/v6-support-measurements.ts';
import { measureChangedRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { selectedRigidBodyVisible } from '../logos-engine/v6-selected-rigid-geometry.ts';
import { readReactionLayout, readReactionPositions, predictReaction } from './reactive-target.ts';
import { pursuitDirections, type PursuitDirection } from './pursuit-forecast.ts';
import type { BranchAlignmentFacts } from './choice-branch-alignment-rationale.ts';
import type { SlotTransferFacts } from './choice-slot-transfer-rationale.ts';
import type { MaskedPiecesChoice } from './choice-masked-pieces-rationale.ts';
import type { NestedPassageChoiceFacts } from './choice-nested-passage-rationale.ts';
import { at, ensure, ink, key, name, natural, point, prose, units } from './intent-language.ts';
import { observeSurvivalTrialCompletion } from './observed-survival.ts';
import { measure as readLegend } from '../logos-engine/v6-topological-recolor-geometry.ts';
import { normalized } from '../logos-engine/v6-inventory-contrast.ts';
import { detect_components } from '../logos-engine/v6-inventory-measurements.ts';
import type { Sample, Reading } from './return-evidence.ts';

type Example=Sample & {officialCompletion:boolean;sequence:number};
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const pos=(p:P)=>'('+point(p).join(', ')+')';
const complete='the game confirmed level completion';
function crop(a:Rows,[l,t,r,b]:Box){
  ensure(l>=0&&t>=0&&r>=l&&b>=t&&b<a.length&&r<a[0]!.length);
  return a.slice(t,b+1).flatMap(row=>row.slice(l,r+1));
}
function only<T>(a:T[]){ ensure(a.length===1); return a[0]!; }
function direction(from:P,to:P){
  const dx=to[0]-from[0],dy=to[1]-from[1];
  ensure(Math.abs(dx)+Math.abs(dy)===1);
  return pursuitDirections.find(([,u,v])=>u===dx&&v===dy)?.[0];
}

type Fit=MaskedPiecesChoice & {movingIndex:number;before:P[];from:P;to:P;finalFit:boolean;remainingMoves:number};
/** Use only pre-command geometry for both questions. */
function fit(x:Example,f:Fit):Reading{
  const {scene:{bodies,geometry,receptacle:goal},movingIndex:i,from,to}=f, body=bodies[i];
  ensure(f.kind==='move'&&body&&body.key===goal.key&&f.command===key(x.command)&&f.finalFit&&f.remainingMoves===1);
  ensure(same(from,f.before[i])&&same(goal.position,to)&&same(goal.mask,body.mask)&&direction(from,to)===f.command);
  const step=f.route[f.stepIndex];
  ensure(step&&step[0]===i&&same(step[2][i],to)&&same(step[1],[to[0]-from[0],to[1]-from[1]]));
  ensure(bodies.length>1&&f.before.length===bodies.length&&bodies.every((b,j)=>selectedRigidBodyVisible(x.publicBefore.frame,geometry,b,f.before[j]!)));
  const who=ink(body.color,x.palette)+' piece', where='the marked opening at '+at(to);
  const previous=f.route[f.stepIndex-1];
  ensure(previous&&same(previous[2],f.before)&&natural(x.sequence)>1);
  return {reason:prose('action '+(x.sequence-1)+' left the '+who+' at '+at(from)+' as planned','its outline matches '+where,
    name(f.command)+' should fit '+(body.mask.length===2?'both cells':units(body.mask.length,'cell'))+' into the opening in one move'),
    expectation:prose('check that the entire '+who+' ('+units(body.mask.length,'cell')+') fits '+where+' while the other pieces stay in place',
      'does the game then confirm completion').replace(/\.$/,'?')};
}

type Chase={before:{actor:P;peer?:P;peers?:P[]};projected:{actor:P;peer:P};contact:boolean;beforePeers:number;
  forecast:{hypotheses:{matches:number;order:PursuitDirection[]}[]}};
function pursuit(x:Example,f:Chase){
  const a=x.publicBefore.frame,b=x.publicAfter.frame,g=x.receipt.nativeCheck;
  const start=f.before.actor,target=f.before.peer??only(f.before.peers!);
  const d=pursuitDirections.find(([k])=>k===key(x.command));
  ensure(d&&f.beforePeers===1);
  if(f.contact){
    ensure(x.officialCompletion&&g.matched&&same(f.projected.actor,target)&&g.reason==='official_boundary');
    const distance=Math.abs(start[0]-target[0])+Math.abs(start[1]-target[1]);
    ensure(distance>0&&same(target,[start[0]+distance*d[1],start[1]+distance*d[2]]));
    const locate=(p:P)=>only(parts(a).filter(o=>o.bbox[0]===p[0]&&o.bbox[1]===p[1]));
    const actor=locate(start),peer=locate(target);
    ensure(actor.color!==peer.color&&same(actor.mask,peer.mask));
    const frame=x.publicAfter.frames.slice(0,-1).findIndex(t=>{
      const all=parts(t);
      const matches=all.filter(o=>o.color===actor.color&&same(o.mask,actor.mask));
      return matches.length===1 && same(matches[0]!.bbox,peer.bbox) && !all.some(o=>o.color===peer.color&&same(o.mask,peer.mask));
    });
    ensure(frame>=0);
    return prose('in frame '+(frame+1)+', the controlled piece from '+pos(start)+' occupies the last target’s tile at '+pos(target),
      'the target is no longer visible separately, so the image alone cannot distinguish removal from overlap',complete);
  }
  ensure(!x.officialCompletion&&g.reason==='sprite_response_diverged_replan'&&g.matched===false&&g.experimentVerdict==='refuted');
  const before=parts(a),layout=readReactionLayout(a,before);
  ensure(layout);
  const now=readReactionPositions(parts(b),layout), prior=readReactionPositions(before,layout);
  ensure(prior&&same(prior.actor,start)&&same(prior.peer,target)&&now&&same(now.actor,f.projected.actor)&&!same(now.peer,f.projected.peer));
  ensure(same(now.actor,[start[0]+d[1]*layout.pitch,start[1]+d[2]*layout.pitch]));
  const alternatives=f.forecast.hypotheses, best=natural(alternatives[0]!.matches);
  const leaders=alternatives.filter(h=>h.matches===best);
  ensure(alternatives.every(h=>natural(h.matches)<=best)&&leaders.every(h=>h.order.length===pursuitDirections.length&&
    pursuitDirections.every(t=>h.order.some(s=>same(t,s)))));
  const forecasts=leaders.map(h=>predictReaction(layout,now.actor,target,h.order));
  ensure(same(forecasts[0],f.projected.peer)&&forecasts.every(p=>!same(p,now.peer)));
  return prose(name(key(x.command))+' moved the controlled piece from '+pos(start)+' to '+pos(now.actor)+' as planned',
    'the target moved from '+pos(target)+' to '+pos(now.peer)+' instead of '+pos(f.projected.peer),
    'even the best-supported predictions missed this reply, so SIC replans from the observed positions');
}

function endpoint(x:Example,f:{source:Box;peer:Box;sourceCandidate:string;projected:P}){
  const a=x.publicBefore.frame,b=x.publicAfter.frame,g=x.receipt.nativeCheck,{frames}=x.publicAfter;
  ensure(key(x.command)==='ACTION6:'+f.projected.join(',')&&!x.officialCompletion&&g.matched===false&&g.reason==='projected_trajectory_did_not_complete_contact');
  const q=orderedTransientComponentPathFacts(a,frames.slice(0,-1),b,'ACTION6',x.command.data);
  ensure(q.unique_moving_transient_component_path_present&&q.unique_transient_path_source_candidate_count===1&&
    q.unique_transient_path_source_component_ref===f.sourceCandidate&&q.transient_terminal_unique_restored_persistent_component_present&&
    q.transient_terminal_restored_persistent_contact_present);
  const all=supportParts(a);
  const bounds=(id:string):Box=>{
    const {left,top,right,bottom}=only(all.filter(s=>s.component_id===id)).bbox;
    return [left,top,right,bottom];
  };
  const other=bounds(q.transient_terminal_restored_persistent_component_ref);
  ensure(same(bounds(f.sourceCandidate),f.source)&&!same(other,f.source)&&!same(other,f.peer));
  const [l,t,r,bottom]=other,area=natural(q.transient_terminal_restored_persistent_component_overlap_area);
  ensure(area>0);
  return prose('the path starts at the tested piece near '+at([Math.round((f.source[0]+f.source[2])/2),Math.round((f.source[1]+f.source[3])/2)]),
    'its last visible position overlaps '+units(area,'pixel')+' of the obstacle centered at board position '+pos([Math.round((l+r)/2),Math.round((t+bottom)/2)]),
    'the obstacle is visible again after the animation','contact with the target remains unconfirmed and the level stayed open');
}

type Layout={origin:P;pitch:number;highlight:number;rooms:{color:number;walls:P[]}[]};
type Position={rooms:P[];selected:number};
type Passage=NestedPassageChoiceFacts&{before:{layout:Layout;position:Position};projected:Position;connection:{projection:{cells:P[]}}};
function passage(x:Example,f:Passage){
  const {room,before:{layout:L,position:start},projected:end}=f;
  const g=x.receipt.nativeCheck;
  ensure(g.matched&&f.command===key(x.command).split(':')[0]&&end.selected===room.index&&natural(L.pitch)>0);
  const walls=(rows:Rows,p:Position)=>L.rooms.length>1&&L.rooms.every((r,i)=>r.walls.length&&r.walls.every(([u,v])=>{
    const [cx,cy]=p.rooms[i]!, c=rows[L.origin[1]+(v+cy)*L.pitch]?.[L.origin[0]+(u+cx)*L.pitch];
    return c!=null&&(p.selected===i ? c===L.highlight : r.color===L.highlight ? c!==L.highlight : c===r.color);
  }));
  ensure(walls(x.publicBefore.frame,start));
  const size=room.width+' × '+room.height+' room';
  if(x.officialCompletion){
    ensure(g.reason==='official_boundary'&&f.routeLength===1);
    const line=f.connection.projection.cells.map(([u,v]):P=>[L.origin[0]+L.pitch*u+Math.floor(L.pitch/2),L.origin[1]+L.pitch*v+Math.floor(L.pitch/2)]);
    ensure(line.length>1&&same(line[0],f.source.after)&&same(line.at(-1),f.exit));
    const [sx,sy]=f.source.after,[ex,ey]=f.exit;
    const frame=x.publicAfter.frames.slice(0,-1).findIndex(t=>{
      const c=t[sy]?.[sx];
      return c!=null&&c!==L.highlight&&!L.rooms.some(r=>r.color===c)&&t[ey]?.[ex]===c&&
        line.every(([u,v])=>t[v]?.[u]===c)&&walls(t,end)&&parts(t).some(s=>s.color===c&&
          [f.source.after,f.exit].every(([px,py])=>s.mask.some(([i,j])=>s.bbox[0]+i===px&&s.bbox[1]+j===py)));
    });
    ensure(frame>=0);
    return prose('in frame '+(frame+1)+', a continuous line runs from the source at '+at(f.source.after)+' through the aligned openings to the exit at '+at(f.exit),
      'the walls match the planned layout',complete);
  }
  ensure(walls(x.publicAfter.frame,end));
  if(f.kind==='select'){
    ensure(g.reason==='room_selection_observed'&&same(start.rooms,end.rooms)&&start.selected!==end.selected);
    const d=x.command.data;
    ensure(d?.x!=null&&d.y!=null&&d.x>=room.before[0]&&d.x<=room.before[2]&&d.y>=room.before[1]&&d.y<=room.before[3]);
    return prose('the '+size+' now has the highlight after the click at '+at([d.x,d.y]),'all tracked walls stayed in place',
      'the next move can test whether this room slides independently');
  }
  if(f.kind==='clear_room'&&f.clearance&&f.laterRoom){
    const [l,t,r,b]=f.clearance.footprint, [u,v,w,z]=room.after, [x0,y0]=f.clearance.conflict;
    ensure(g.reason==='room_walls_at_predicted_positions'&&f.carried>0&&f.carried===f.carriedRooms.length);
    const dx=u-room.before[0],dy=v-room.before[1];
    ensure(Math.abs(dx)+Math.abs(dy)===L.pitch&&(w<l||u>r||z<t||v>b)&&x0>=l&&x0<=r&&y0>=t&&y0<=b);
    ensure([room.index,...f.carriedRooms].every(i=>same(end.rooms[i],[start.rooms[i]![0]+dx/L.pitch,start.rooms[i]![1]+dy/L.pitch])));
    return prose('the walls of the '+size+' and '+(f.carried===1?'its enclosed room':units(f.carried,'enclosed room'))+' shifted one cell '+name(key(x.command)).toLowerCase()+' as planned',
      'the overlap at '+at([x0,y0])+' is gone, leaving space for the '+f.laterRoom.width+' × '+f.laterRoom.height+' room');
  }
}

type Route={origin:P;target:P;goal:P;scene:{stripe:number[];tiles:{point:P}[];actor:P;goal:P}};
function route(x:Example,f:Route){
  const a=x.publicBefore.frame,b=x.publicAfter.frame,g=x.receipt.nativeCheck;
  const {origin:p,target:q,scene:s}=f;
  ensure(same(s.actor,p)&&same(f.goal,s.goal)&&!same(p,q)&&s.stripe.length===2&&s.stripe[0]!==s.stripe[1]);
  const spacing=(k:number)=>[...new Set(s.tiles.map(t=>t.point[k]!))].sort((u,v)=>u-v).map((v,i,w)=>i?v-w[i-1]!:Infinity);
  const side=natural(Math.min(...spacing(0),...spacing(1)));
  ensure(side>=2);
  const stripe=(r:Rows,[u,v]:P)=>crop(r,[u,v,u+side-1,v+side-1]).every((c,j)=>c===s.stripe[Math.floor(j/side)%2]);
  ensure(stripe(a,p)&&!stripe(a,q));
  if(x.officialCompletion){
    ensure(g.reason==='official_boundary'&&g.matched&&same(q,s.goal)&&s.stripe.every((c,j)=>a[q[1]]?.[q[0]+j]===c));
    const i=x.publicAfter.frames.slice(0,-1).findIndex(t=>stripe(t,q)&&!stripe(t,p));
    ensure(i>=0);
    return prose('in frame '+(i+1)+', the horizontal stripes from '+at(p)+' replace the vertical exit stripes at '+at(q),complete);
  }
  ensure(g.reason==='path_refused_or_interrupted'&&g.matched===false&&same(a,b));
  const i=x.publicAfter.frames.findIndex(t=>!same(a,t));ensure(i>=0);
  const {regions}=measureChangedRegions(a,x.publicAfter.frames[i]!);
  const area=only(regions.filter(r=>r.box[0]===p[0]&&r.box[1]===p[1]));
  ensure(regions.length>1);
  return prose('in frame '+(i+1)+', '+units(area.pixels,'connected pixel')+' changed from '+at(p)+' to '+at([area.box[2],area.box[3]])+
    ', along with '+units(regions.length-1,'other region'),
    'the board returned to its starting state','the striped piece ended at '+at(p)+' instead of the planned stop at '+at(q),
    'the return leaves the cause open');
}

function control(x:Sample,f:BranchAlignmentFacts){
  const step=f.step,p=step?.piece;
  ensure(f.phase==='move'&&step?.command===key(x.command)&&p?.landing&&(p.shape==='horizontal'||p.shape==='vertical'));
  ensure(!same(p.from,p.landing)&&same(p.landing,p.target)&&f.total>1&&f.projected!=null&&natural(f.projected)<natural(f.total)&&!f.emitting&&!f.deflecting);
  return {expectation:prose('check that '+name(step.command)+' moves the '+p.shape+' bar from '+at(p.from)+' to '+at(p.landing),
    'from there, the model predicts flow to '+f.projected+' of '+f.total+' openings','test this prediction when the flow is released')};
}

function token(x:Sample,f:SlotTransferFacts){
  const {source:i,slot:j,sourceBox:s,slotBox:b}=f;
  ensure((!f.expectedContents||same(f.contents,f.expectedContents))&&f.stage==='select_matching_token'&&i!=null&&j!=null&&s&&b&&f.expectedActive===i&&f.available?.[i]&&f.contents[j]===null&&
    same(f.matchingSources,[i])&&f.active!==i&&f.targets.length===f.contents.length);
  const color=f.targets[j];
  ensure(typeof color==='number'&&x.command.id===6&&x.command.data?.x!=null&&x.command.data.y!=null);
  const {x:u,y:v}=x.command.data;
  ensure(u>=s[0]&&u<=s[2]&&v>=s[1]&&v<=s[3]);
  const ref=f.referenceBoxes?.[j],before=x.publicBefore.frame;
  const target=at([Math.floor((b[0]+b[2])/2),Math.floor((b[1]+b[3])/2)]);
  const label=ink(color,x.palette);
  let reason:string|undefined;
  if(ref&&f.contents.indexOf(null)===j&&before[v]?.[u]===color){
    const [l,t,r,d]=ref;
    let border=l>=0&&t>=0&&r>l+1&&d>t+1&&r<(before[0]?.length??0)&&d<before.length;
    for(let y=t;border&&y<=d;y++)for(let x=l;x<=r;x++){
      if((x===l||x===r||y===t||y===d)!==(before[y]?.[x]===color)){border=false;break;}
    }
    if(border)reason=prose('slot '+(j+1)+' at '+target+' is the first empty slot',
      'the reference square at '+at([l,t])+' has '+(/^[aeiou]/i.test(label)?'an ':'a ')+label+' border',
      'select the token at '+at([u,v])+', the only available match');
  }
  return {reason,expectation:prose('look for the selection border on the '+ink(color,x.palette)+' token at '+at([u,v]),
    'all '+units(f.contents.length,'slot')+' should stay unchanged, including slot '+(j+1)+', still empty at '+at([Math.floor((b[0]+b[2])/2),Math.floor((b[1]+b[3])/2)]))};
}
type Copy={workBox:Box;referenceBox:Box;goal:number[];beforeMismatch:number;afterMismatch:number;command:{action_ref:string};agreed:boolean;models:number};
function copy(x:Example,f:Copy){
  const a=x.publicBefore.frame,b=x.publicAfter.frame;
  ensure(!x.officialCompletion&&f.command.action_ref===key(x.command)&&f.agreed&&natural(f.models)>1&&x.receipt.nativeCheck.matched);
  const begin=crop(a,f.workBox),end=crop(b,f.workBox),goal=crop(a,f.referenceBox);
  ensure(same(goal,f.goal)&&same(goal,crop(b,f.referenceBox))&&begin.length===goal.length);
  const errors=(l:number[])=>l.filter((v,i)=>v!==goal[i]).length;
  const from=errors(begin),to=errors(end),delta=begin.filter((v,i)=>v!==end[i]).length;
  ensure(from===f.beforeMismatch&&to===f.afterMismatch&&from>to&&delta>0);
  return prose(units(delta,'pixel')+' changed on the copy','the mismatch count fell from '+from+' to '+to+' out of '+goal.length+
    ', as all '+units(f.models,'remaining model')+' predicted');
}


type Facet={exampleBox:Box;faceBox:Box;faceColor:number;side:boolean;empty:boolean;compound:boolean;click:P;rise:number|null};
function face(x:Example,f:Facet){
  const a=x.publicBefore.frame,g=x.receipt.nativeCheck;
  ensure(!f.compound&&!f.side&&g.matched&&key(x.command)==='ACTION6:'+f.click.join(','));
  const before=parts(a),top=only(before.filter(v=>same(v.bbox,f.faceBox)&&v.color===f.faceColor));
  const [l,t,r,b]=f.faceBox;
  ensure(f.click[0]>=l&&f.click[0]<=r&&f.click[1]>=t&&f.click[1]<=b);
  if(f.empty){
    ensure(!x.officialCompletion&&g.reason==='face_effect_observed');
    const now=only(parts(x.publicAfter.frame).filter(v=>same(v.bbox,f.faceBox)&&v.color!==top.color));
    const [u,v,w,z]=f.exampleBox;
    only(before.filter(p=>p.color===now.color&&same(p.mask,now.mask)&&p.bbox[0]>=u&&p.bbox[1]>=v&&p.bbox[2]<=w&&p.bbox[3]<=z));
    return prose('a '+ink(now.color,x.palette)+' top face appeared at '+at(f.click),
      'its '+units(now.area,'pixel')+' match the outline and color of the example at '+at([u,v]),
      'another click can now test how the sides grow');
  }
  const supports=before.filter(p=>p.bbox[0]>=l&&p.bbox[0]<=r&&p.bbox[1]>=b-1&&p.bbox[1]<=b&&p.bbox[3]>b&&p.area>top.area/2);
  ensure(supports.length===2&&supports[0]!.color!==supports[1]!.color);
  const frames=x.officialCompletion?x.publicAfter.frames.slice(0,-1):[x.publicAfter.frame];
  for(const [i,frame] of frames.entries()){
    const all=parts(frame);
    const has=(p:typeof top,dy:number)=>all.some(v=>v.color===p.color&&same(v.mask,p.mask)&&v.bbox[0]===p.bbox[0]&&v.bbox[1]===p.bbox[1]-dy);
    const raised=all.filter(p=>p.bbox[0]===l&&p.bbox[1]<t&&p.color===top.color&&same(p.mask,top.mask)&&
      !before.some(v=>same(v.bbox,p.bbox)&&v.color===p.color));
    if(raised.length!==1)continue;
    const rise=t-raised[0]!.bbox[1];
    if(has(top,0)||!supports.every(p=>has(p,0)&&has(p,rise)&&!before.some(q=>same(q.mask,p.mask)&&q.color===p.color&&q.bbox[0]===p.bbox[0]&&q.bbox[1]===p.bbox[1]-rise)))continue;
    ensure(f.rise==null||rise===f.rise);
    return prose((x.officialCompletion?'in frame '+(i+1)+', the ':'the ')+ink(top.color,x.palette)+' top rose '+units(rise,'pixel')+(f.rise?' as predicted':''),
      'both sides extended upward by the same amount, keeping their original widths and bases',
      x.officialCompletion?complete:'this gives SIC a measured height to test on the next extension');
  }
}

type Probe={target:{command:{data:{x:number;y:number}};box:Box}};
function patch(x:Example,f:Probe){
  const a=x.publicBefore.frame,frames=x.publicAfter.frames.slice(0,-1),d=x.command.data;
  ensure(x.officialCompletion&&x.receipt.nativeCheck.reason==='official_boundary'&&d?.x!=null&&d.y!=null&&same(d,f.target.command.data)&&frames.length>1);
  const {regions}=measureChangedRegions(a,frames[0]!);
  const [x0,y0,x1,y1]=f.target.box;
  ensure(d.x>=x0&&d.x<=x1&&d.y>=y0&&d.y<=y1);
  const q=only(regions.filter(({box:[l,t,r,b],pixels})=>pixels===(r-l+1)*(b-t+1)&&l<r&&t<b&&
    Math.max(x0-r,l-x1,0)+Math.max(y0-b,t-y1,0)<=Math.max(x1-x0,y1-y0)));
  const [l,t,r,b]=q.box,from=a[t]![l]!,to=frames[0]![t]![l]!;
  ensure(from!==to&&crop(a,q.box).every(c=>c===from)&&frames.every(t=>crop(t,q.box).every(c=>c===to)));
  return prose('near the click at '+at([d.x,d.y])+', a '+(r-l+1)+' × '+(b-t+1)+' pixel patch at '+at([l,t])+' changed from '+ink(from,x.palette)+' to '+ink(to,x.palette),
    'the new color remained visible for '+units(frames.length,'frame')+' before completion','which change mattered for winning remains unclear');
}

function round(x:Example,f:{input?:string;to?:P;actor?:P}){
  ensure(x.officialCompletion&&x.receipt.nativeCheck.reason==='official_boundary'&&(!f.input||f.input===key(x.command)));
  if(f.to)ensure(f.actor&&direction(f.actor,f.to)===key(x.command));
  const proof=observeSurvivalTrialCompletion({available_action_refs:x.publicBefore.availableActionIds.map(v=>'ACTION'+v)},key(x.command),x.publicBefore.frame,x.publicAfter.frames);
  ensure(proof);
  const {frameIndex:i}=proof.resolutionCompletion;
  const dest=f.to?' to '+at(f.to):'';
  return prose('in frame '+(i+1)+', the controlled piece moved one square '+name(key(x.command)).toLowerCase()+dest,
    'the last visible round marker changed to its completed state in that same frame',complete);
}


type Inventory={kind:string;interaction:boolean;target:P;sourceState:{here:P};input:string;objectColor?:number};
type Component={value:number;area:number;pixels:number[][];bbox:{left:number;top:number}};
function inventory(x:Example,earlier:Rows,f:Inventory){
  const before=x.publicBefore.frame, after=x.publicAfter.frame,g=x.receipt.nativeCheck;
  ensure(!x.officialCompletion&&g.reason==='compare_carrier_and_inventory_return'&&g.matched!==false&&f.interaction&&
    ['source','reuse'].includes(f.kind)&&same(f.sourceState.here,f.target)&&key(x.command)===f.input);
  // Inventory measurement components use [row,column], unlike native [x,y].
  const components=(t:Rows):Component[]=>detect_components(t,8).components;
  const added=only(components(after).filter(c=>c.area>1&&c.pixels.every(([v,u])=>before[v!]![u!]!==c.value)));
  ensure(f.objectColor==null||added.value===f.objectColor);
  const source=only(components(earlier).filter(c=>c.value===added.value&&same(normalized(c.pixels),normalized(added.pixels))));
  const wasVisible=source.pixels.filter(([v,u])=>before[v!]![u!]===source.value);
  ensure(wasVisible.length>0&&wasVisible.length<source.area&&source.pixels.every(([v,u])=>after[v!]![u!]!==source.value));
  ensure(added.bbox.top>source.bbox.top&&added.pixels.every(([v,u])=>earlier[v!]![u!]!==added.value));
  return prose('before the piece moved onto the object at '+at([f.target[1],f.target[0]])+', its full outline was visible',
    'the inventory slot at '+at([added.bbox.left,added.bbox.top])+' now shows the same '+added.area+'-pixel '+ink(added.value,x.palette)+' shape',
    'the matching outline supports a transfer');
}

type Paint={selecting:boolean;target:number;click:P;regionCells:P[];legend:Box;unfinished:number};
function legend(x:Example,initial:Rows,f:Paint){
  const before=x.publicBefore.frame,g=x.receipt.nativeCheck;
  ensure(x.officialCompletion&&g.matched&&g.reason==='official_boundary'&&!f.selecting&&key(x.command)==='ACTION6:'+f.click.join(','));
  const scene=readLegend(initial,{},[],{examples:true}) as {legend:Box;bodies:{cells:P[];target:number}[]}|null;
  ensure(scene&&same(scene.legend,f.legend)&&same(crop(initial,f.legend),crop(before,f.legend)));
  const {bodies}=scene;
  const matches=(t:Rows,r:typeof bodies[number])=>r.cells.length&&r.cells.every(([u,v])=>t[v]?.[u]===r.target);
  const remaining=bodies.filter(r=>!matches(before,r));
  ensure(remaining.length===f.unfinished&&remaining.length>1&&remaining.every(r=>r.target===f.target));
  only(remaining.filter(r=>r.cells.some(p=>same(p,f.click))&&same(r.cells,f.regionCells)));
  const i=x.publicAfter.frames.slice(0,-1).findIndex(t=>bodies.every(r=>matches(t,r))&&same(crop(initial,f.legend),crop(t,f.legend)));
  ensure(i>=0);
  return prose('in frame '+(i+1)+', the pocket at '+at(f.click)+' and '+units(remaining.length-1,'other unfinished region')+' are '+ink(f.target,x.palette),
    'all '+bodies.length+' regions measured before painting now match their examples','the legend stayed unchanged',complete);
}

function dispatch(x:Example,previous?:Example,initial?:Rows):Reading{
  ensure(x.choice?.evidence?.length&&x.receipt.nativeCheck&&x.publicAfter.frames.length&&same(x.publicAfter.frames.at(-1),x.publicAfter.frame));
  const f:unknown=x.choice.facts,k=x.choice.criterion;
  if(k.startsWith('inventory-access.')&&previous)return {result:inventory(x,previous.publicBefore.frame,f as Inventory)};
  if(k.startsWith('legend-recolor.')&&initial)return {result:legend(x,initial,f as Paint)};
  if(k.startsWith('facets.'))return {result:face(x,f as Facet)};
  if(k.startsWith('input.')&&x.command.id===6)return {result:patch(x,f as Probe)};
  if(k.startsWith('survival.')||k.startsWith('input.'))return {result:round(x,f as Parameters<typeof round>[1])};
  if(k.startsWith('masked-pieces.'))return fit(x,f as Fit);
  if(k.startsWith('branch-alignment.'))return control(x,f as BranchAlignmentFacts);
  if(k==='slots.select_matching_token')return token(x,f as SlotTransferFacts);
  if(k.startsWith('surface-copy.'))return {result:copy(x,f as Copy)};
  if(k.startsWith('reactive-target.'))return {result:pursuit(x,f as Chase)};
  if(k.startsWith('animation_contact.'))return {result:endpoint(x,f as Parameters<typeof endpoint>[1])};
  if(k.startsWith('nested-passage.'))return {result:passage(x,f as Passage)};
  if(k.startsWith('lit-route.'))return {result:route(x,f as Route)};
  return {};
}
export function createComparisonReading(){
  let previous:Example|undefined,initial:Rows|undefined;
  return (x:Example):Reading=>{
    const prior=previous;
    const continuous=prior&&!prior.officialCompletion&&prior.sequence+1===x.sequence&&
      prior.publicBefore.level===x.publicBefore.level&&same(prior.publicAfter.frame,x.publicBefore.frame);
    if(!continuous)initial=x.publicBefore.frame;
    previous=x;
    try{return dispatch(x,continuous?prior:undefined,initial);}
    catch(e){if(e instanceof RangeError||e instanceof TypeError)return {};throw e;}
  };
}
