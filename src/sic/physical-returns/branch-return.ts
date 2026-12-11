/** Public branch reading. No admission, replay or planner dependency. */
import type { NativeBox, NativePoint, NativeRows } from '../../logos-engine/v6-native-types.ts';
import type { BranchModel } from '../../logos-engine/v6-branch-routing-geometry.ts';
import { commandTerm } from '../choice-input-rationale.ts';
import type { BranchAlignmentFacts } from '../choice-branch-alignment-rationale.ts';
import { directedBranchBox, directedBranchOpenings, type DirectedBranchLayout } from '../directed-branch-layout.ts';
import { stackedBranchBox, type StackedBranchLayout } from '../stacked-branch-layout.ts';
import { completionAnimationOnOldBoard } from '../observed-role-completion.ts';
import { action, count, noun, reference, relate, sentences, site, such, type Clause } from '../reasoning-english.ts';

type Board = { frame: NativeRows; frames: readonly NativeRows[]; level: number; levelsCompleted: number };
type Point = NativePoint;
type Shape = NonNullable<NonNullable<BranchAlignmentFacts['step']>['piece']>['shape'];
type Track = { anchor: Point; cells: Point[]; shape: Shape; resting?: number; cap?: Point };
type Reading = { unit: number; origin: Point; stride: number; highlight: number; background?: number;
  capInk?: number; tracks: Track[]; openings: { box: NativeBox; direction: Point }[]; sources: NativeBox[] };
const same = (a: Point,b: Point) => a[0] === b[0] && a[1] === b[1];
const add = ([x,y]: Point,[dx,dy]: Point): Point => [x+dx,y+dy];
const square = (x: number,y: number,u: number): NativeBox => [x,y,x+u-1,y+u-1];
const uniform = (rows: NativeRows,[l,t,r,b]: NativeBox) => {
  const color=rows[t]?.[l];
  if (color === undefined || r<l || b<t) return;
  for(let y=t;y<=b;y++) for(let x=l;x<=r;x++) if(rows[y]?.[x]!==color) return;
  return color;
};

// Consume only the captured geometry. Positions of a turning piece refer to
// its bounding box, whereas the viewer follows its first occupied square.
function geometry(f: BranchAlignmentFacts, before: NativeRows): Reading | undefined {
  if (!Array.isArray(f.positions) || !f.model) return;
  if (f.variant==='directed') {
    const m=f.model as DirectedBranchLayout, pos=f.positions as number[];
    if (!m.pieces || !m.sources || !m.targets || m.pieces.length!==pos.length || !pos.every(Number.isInteger)) return;
    const tracks=m.pieces.map((p,i):Track=>{
      const at=pos[i]!, corner:Point=[at%m.width,Math.floor(at/m.width)];
      const cells=p.offsets.map(d=>add(corner,d));
      return {anchor:cells[0]!,cells,resting:p.ink,cap:p.emitter&&add(corner,p.emitter),
        shape:p.emitter?'marked':p.turn?'turn':p.offsets.every(([x])=>!x)?'vertical':
          p.offsets.every(([,y])=>!y)?'horizontal':'bar'};
    });
    return {unit:m.unit,origin:m.origin,stride:m.unit,highlight:m.focusInk,background:m.background,
      capInk:m.capInk,tracks,openings:directedBranchOpenings(m),sources:m.sources.map(s=>directedBranchBox(m,s.at))};
  }
  const pos=f.positions as Point[];
  if (!pos.every(p=>Array.isArray(p)&&p.length===2)) return;
  if (f.variant==='stacked') {
    const m=f.model as StackedBranchLayout;
    if (!m.bars || m.bars.length!==pos.length || !m.targets || !m.source ||
      !m.bars.every(b=>Number.isSafeInteger(b.length) && b.length>0 && b.length<=before[0]!.length)) return;
    const tracks=m.bars.map((bar,i):Track=>{
      const anchor=pos[i]!,cells=Array.from({length:bar.length},(_,n)=>add(anchor,[n,0]));
      return {anchor,cells,resting:m.restingInk,shape:i===m.carried?'marked':'horizontal',
        cap:i===m.carried?cells[Math.floor(bar.length/2)]:undefined};
    });
    return {unit:m.unit,origin:m.origin,stride:m.unit,highlight:m.focusedInk,background:m.background,
      capInk:m.capInk,tracks,sources:[stackedBranchBox(m,m.source,1)],
      openings:m.targets.map(x=>({box:stackedBranchBox(m,[x,m.terminal],1),direction:[0,1]}))};
  }
  if (f.variant!=='linear') return;
  const m=f.model as BranchModel;
  if (!m.bars || m.bars.length!==pos.length || !m.goal_boxes || !m.sources ||
    !m.bars.every(b=>Number.isSafeInteger(b.length) && b.length>0 && b.length<=Math.max(before.length,before[0]!.length))) return;
  const inactive=new Set(m.bars.map(b=>b.hue).filter(h=>h!==m.highlight));
  if(inactive.size>1) return;
  const tracks=m.bars.map((bar,i):Track=>{
    const anchor=pos[i]!,cells=Array.from({length:bar.length},(_,n)=>add(anchor,m.tangent?[0,n*m.unit]:[n*m.unit,0]));
    return {anchor,cells,shape:m.tangent?'vertical':'horizontal',resting:[...inactive][0]};
  });
  // A linear model gives only the tangential source index. Restrict this
  // adapter to an aligned cap followed by one full source tile at the edge.
  const length=m.axis?before.length:before[0]!.length;
  const normal=m.sign>0?m.unit:length-2*m.unit;
  const sources=m.sources.map(i=>m.axis?square(i*m.unit,normal,m.unit):square(normal,i*m.unit,m.unit));
  return {unit:m.unit,origin:[0,0],stride:1,highlight:m.highlight,tracks,sources,
    openings:m.goal_boxes.map(box=>({box,direction:m.axis?[0,m.sign]:[m.sign,0]}))};
}

function fill(f: BranchAlignmentFacts,g: Reading,before: Board,after: Board) {
  if(g.openings.length<2 || g.openings.length!==f.total || !g.sources.length ||
    new Set(g.openings.map(o=>o.box.join())).size!==g.openings.length) return;
  const ink=uniform(before.frame,g.sources[0]!);
  if(f.variant==='linear'){
    const {axis,sign}=f.model as BranchModel;
    for(const [l,t,r,b] of g.sources) {
      const cap:NativeBox=axis?[l,sign>0?t-1:b+1,r,sign>0?t-1:b+1]:
        [sign>0?l-1:r+1,t,sign>0?l-1:r+1,b];
      const top=uniform(before.frame,cap);
      if(top===undefined || top===ink || top===uniform(before.frame,g.openings[0]!.box)) return;
    }
  }
  if(ink===undefined || g.sources.some(box=>uniform(before.frame,box)!==ink)) return;
  const receivers=g.openings.map(({box,direction:[dx,dy]})=>{
    const [l,t,r,b]=box;
    const mouth:NativeBox=square(l-dx*g.unit,t-dy*g.unit,g.unit);
    const walls:NativeBox[]=dx?[[l,t-1,r,t-1],[l,b+1,r,b+1]]:[[l-1,t,l-1,b],[r+1,t,r+1,b]];
    walls.push(dx?[dx>0?r+1:l-1,t,dx>0?r+1:l-1,b]:[l,dy>0?b+1:t-1,r,dy>0?b+1:t-1]);
    return {box,mouth,walls,empty:uniform(before.frame,box)};
  });
  if(receivers.some(({box,empty,walls,mouth})=>empty===undefined || empty===ink ||
    box[2]-box[0]+1!==g.unit || box[3]-box[1]+1!==g.unit || uniform(before.frame,mouth)!==empty ||
    walls.some(w=>[undefined,empty,ink].includes(uniform(before.frame,w))))) return;
  // Ignore the next scene, even if the new board happens to satisfy the masks.
  const boundary=(b:Board)=>({level_epoch:b.level,level:b.level,levels_completed:b.levelsCompleted});
  const frames=completionAnimationOnOldBoard(boundary(before),boundary(after),before.frame,after.frame,after.frames);
  // A triggered opening can change its outline colour. Require three intact
  // sides and an incoming front in the preceding frame for every first fill.
  const arrivals=new Map<NativeBox,number>();
  for(const [i,frame] of frames.entries()){
    if(!frame.length) break;
    for(const {box,mouth,walls,empty} of receivers) {
      const shade=uniform(frame,box),edge=uniform(frame,walls[0]!);
      if(edge===undefined || edge===ink || edge===empty || !walls.every(w=>uniform(frame,w)===edge)) return;
      if(shade===empty && !arrivals.has(box)) continue;
      if(shade!==ink || uniform(frame,mouth)!==ink) return;
      if(!arrivals.has(box)) {
        if(!i || uniform(frames[i-1]!,mouth)!==ink || uniform(frames[i-1]!,box)!==empty) return;
        arrivals.set(box,i);
      }
    }
    if(arrivals.size!==receivers.length) continue;
    const facts={kind:'fill' as const,frameIndex:i,ink,receivers:receivers.map(r=>({...r,arrival:arrivals.get(r.box)!}))};
    const clause=sentences(action('fill',{subject:noun('flow'),object:count('opening',receivers.length,receivers.length),
      tense:'past',destination:{preposition:'by',term:reference('frame',i+1)}}),
      action('confirm',{subject:noun('game'),tense:'past',object:such('level completion')}));
    return {facts,clause};
  }
}

function focus(rows: NativeRows,ink: number){
  let first:Point|undefined,area=0;
  for(const [y,row] of rows.entries()) for(const [x,color] of row.entries()) if(color===ink){
    first??=[x,y];area++;
  }
  return first && {first,area};
}

// Require the full mask, including caps and every other visible piece.
// Superposed or partially hidden tracks do not establish stationary pieces.
function verifies(g:Reading,rows:NativeRows,active:number,area:number,delta:Point){
  const seen=new Set<string>();
  for (const [i,t] of g.tracks.entries()) for(const p of t.cells){
    const [x,y]=i===active?add(p,delta):p;
    const box=square(g.origin[0]+g.stride*x,g.origin[1]+g.stride*y,g.unit);
    const ink=t.cap&&same(t.cap,p)?g.capInk:i===active?g.highlight:t.resting;
    if(seen.has(box.join()) || ink===undefined || uniform(rows,box)!==ink) return false;
    if(ink===g.highlight) area-=g.unit*g.unit;
    seen.add(box.join());
  }
  return area===0;
}

export function branchReturn(f:BranchAlignmentFacts,before:Board,after:Board){
  if(!f.step || !before.frame[0]?.length || !after.frame[0]?.length) return;
  const g=geometry(f,before.frame);
  if(!g || !Number.isInteger(g.unit) || g.unit<=0 || !Number.isInteger(g.highlight)) return;
  if(f.phase==='launch') return fill(f,g,before,after);
  const piece=f.step.piece;
  if(!piece || before.level!==after.level || before.levelsCompleted!==after.levelsCompleted ||
    before.frame.length!==after.frame.length || before.frame.some((row,y)=>row.length!==after.frame[y]?.length)) return;
  const a=focus(before.frame,g.highlight),b=focus(after.frame,g.highlight);
  if(!a||!b)return;
  const zero:Point=[0,0];
  const starts=g.tracks.flatMap((_,i)=>verifies(g,before.frame,i,a.area,zero)?[i]:[]);
  if(starts.length!==1)return;
  const fromIndex=starts[0]!,source=g.tracks[fromIndex]!;
  const at=([x,y]:Point)=>site(x+1,y+1,f.variant==='linear'?'pixel':'cell');
  const object=(shape:Shape,location?:ReturnType<typeof site>)=>shape==='turn'?
    noun('piece',{with:noun('turn',{article:'a'}),location}):
    noun('bar',{modifier:shape==='bar'?undefined:shape,location});
  const stationary=(n:number)=>action('stay',{subject:count('piece',n,undefined,'other'),tense:'past',manner:'in place'});
  if(f.phase==='select'){
    const ends=g.tracks.filter((_,i)=>verifies(g,after.frame,i,b.area,zero));
    const selected=ends[0];
    if(ends.length!==1||!selected||selected===source||!same(selected.anchor,piece.from)||piece.shape!==selected.shape)return;
    const facts={kind:'selection' as const,from:source.anchor,to:selected.anchor,stationary:g.tracks.length};
    const clause=relate('while',action('move',{subject:noun('highlight'),tense:'past',origin:at(facts.from),
      destination:{preposition:'to',term:object(selected.shape,at(facts.to))}}),
      action('stay',{subject:count('piece',facts.stationary,facts.stationary),tense:'past',manner:'in place'}));
    return {facts,clause};
  }
  if(!same(source.anchor,piece.from)||source.shape!==piece.shape)return;
  const delta:Point=[(b.first[0]-a.first[0])/g.stride,(b.first[1]-a.first[1])/g.stride];
  if(!delta.every(Number.isInteger) || (delta[0]&&delta[1]) || !verifies(g,after.frame,fromIndex,b.area,delta))return;
  // Both leading and trailing edges must exchange foreground and background.
  const floor=new Set<number|undefined>();
  for(const [y,row] of before.frame.entries()) for(const [x,old] of row.entries()){
    const now=after.frame[y]![x]!;
    if(old===g.highlight && now!==g.highlight && now!==g.capInk)floor.add(now);
    if(now===g.highlight && old!==g.highlight && old!==g.capInk)floor.add(old);
  }
  if(floor.size>1 || (g.background!==undefined&&floor.size&&!floor.has(g.background)))return;
  const from=source.anchor,to=add(from,delta),target=piece.target;
  const matched=piece.landing?same(to,piece.landing):undefined;
  const remaining=matched && target && !same(to,target) && f.moves && f.moves>1 ? f.moves-1:undefined;
  const facts={kind:'movement' as const,from,to,target,matched,remaining,stationary:g.tracks.length-1,shape:source.shape};
  const subject=object(source.shape);
  const control=f.phase==='learn'?commandTerm(f.step.command):undefined;
  const clauses:Clause[]=[same(from,to)?action('stay',{subject,tense:'past',destination:{preposition:'at',term:at(to)}}):
    action('move',{subject:control??subject,object:control?subject:undefined,tense:'past',origin:at(from),destination:{preposition:'to',term:matched?
      noun('position',{article:'its',modifier:target&&same(to,target)?'planned':'predicted',location:at(to)}):at(to)}})];
  if(facts.stationary) clauses.push(stationary(facts.stationary));
  if(matched===false && piece.landing) clauses.push(action('predict',{subject:noun('model'),tense:'past',
    object:noun('landing',{article:'a',location:at(piece.landing)})}));
  else if(remaining && target) clauses.push(action('require',{subject:noun('plan'),
    object:count('move',remaining,undefined,'additional'),purpose:action('reach',{object:at(target)})}));
  else if(!target) clauses.push(action('stay',{subject:noun('highlight'),tense:'past',destination:{preposition:'on',term:noun('bar',{modifier:'same'})}}));
  return {facts,clause:sentences(...clauses)};
}
