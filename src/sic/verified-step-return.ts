import type { NativePoint, NativeRows, NativeBox } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import type { Board } from './physical-returns/index.ts';
import { measureRegulatedAdjustment, type RegulatedChoice } from './regulated-transient-contact.ts';
import { completionAnimationOnOldBoard } from './observed-role-completion.ts';
import { action, color, count, isReasoningClause, noun, reference, sentences, site, such, type Clause } from './reasoning-english.ts';

type Reading = { facts: object; clause: Clause };
const coord = (v: unknown): v is NativePoint => Array.isArray(v) && v.length === 2 && v.every(n => Number.isSafeInteger(n) && n >= 0);
const same = (a: unknown,b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const point = ([x,y]: NativePoint, unit: 'cell'|'pixel'='cell') => site(x+1,y+1,unit);
const pixel = (p: NativePoint) => point(p,'pixel');
const actor = noun('piece',{modifier:'controlled'});
const movement = (from: NativePoint, to: NativePoint, unit: 'cell'|'pixel'='cell') =>
  action('move',{subject:actor,tense:'past',origin:point(from,unit),destination:{preposition:'to',term:point(to,unit)}});
type Address = {floor:string;cell:NativePoint};
function address(a:unknown): a is Address {
  const q=a as Address|undefined;
  return !!q && typeof q.floor==='string' && q.floor.length>0 && coord(q.cell);
}
function box(v:unknown,rows:NativeRows):v is NativeBox {
  return Array.isArray(v)&&v.length===4&&v.every(n=>Number.isSafeInteger(n)&&n>=0)&&v[2]>=v[0]&&v[3]>=v[1]&&rows[v[3]]?.[v[2]]!==undefined;
}
const cut = (rows:NativeRows,[l,t,r,b]:NativeBox)=>rows.slice(t,b+1).flatMap(line=>line.slice(l,r+1));
const center = ([l,t,r,b]:NativeBox):NativePoint=>[Math.floor((l+r)/2),Math.floor((t+b)/2)];
const boundary=(b:Board)=>({level:b.level,level_epoch:b.level,levels_completed:b.levelsCompleted});
const oldFrames=(a:Board,b:Board)=>completionAnimationOnOldBoard(boundary(a),boundary(b),a.frame,b.frame,b.frames);
const complete=(level:number)=>action('complete',{subject:such('SIC'),object:reference('level',level),tense:'past'});
const during=(index:number,clause:Clause)=>action('show',{subject:reference('frame',index+1),content:clause});

/** A matched guard here has a narrow, family-specific meaning. The surface guard
 * checks both the measured floor signature and cell. The survival guard checks
 * the actor and the independent counter together. Never generalise "matched". */
function read(choice:CapturedChoiceRationale, r:DirectionalReturn, a:Board,b:Board):Reading|undefined {
  const f=choice.facts, key=choice.criterion, guard=r.nativeCheck, first=a.frame, last=b.frame;
  const won=b.levelsCompleted===a.levelsCompleted+1;
  if(!guard || r.gameOver || !b.frames.length || !same(b.frames.at(-1),last) || !first[0]?.length ||
     !won && (a.level!==b.level || b.state!=='NOT_FINISHED')) return;
  if(!won && key.startsWith('surfaces.') && f.kind==='move' && guard.matched===true &&
     guard.reason==='observed_surface_step' && address(f.from) && address(f.expected) &&
     address(f.target) && f.expected.floor===f.from.floor && same(f.expected.cell,f.target.cell)) {
    const from=f.from.cell, to=f.expected.cell;
    const d=([[0,-1],[0,1],[-1,0],[1,0]] as const)[r.command-1];
    if(!d || from[0]+d[0]!==to[0] || from[1]+d[1]!==to[1] || same(first,last))return;
    return {facts:{from,to,floor:f.from.floor,guard:guard.reason},
      clause:action('reach',{subject:noun('piece',{modifier:'controlled',location:point(from)}),tense:'past',
        object:point(to),destination:{preposition:'on',term:noun('surface',{modifier:'same'})}})};
  }
  if(!won && key.startsWith('survival.') && f.kind==='exposure' && f.input==='ACTION'+r.command &&
     guard.matched===true && guard.reason==='position_and_round_confirmed' && coord(f.actor) && coord(f.to) &&
     !same(f.actor,f.to) && typeof f.turns==='number' && Number.isSafeInteger(f.turns) && f.turns>1) {
    return {facts:{from:f.actor,to:f.to,roundsBefore:f.turns,roundsAfter:f.turns-1,guard:guard.reason},
      clause:sentences(movement(f.actor,f.to),action('show',{subject:noun('counter'),object:count('round',f.turns-1,undefined,'remaining'),tense:'past'}))};
  }
  if(!won && key.startsWith('replay.') && f.kind==='recorded' && f.input==='ACTION'+r.command &&
     guard.matched===true && guard.reason==='recorded_contribution_reconciled' && coord(f.current)&&coord(f.expected) && r.translation) {
    const {from,to,sprite}=r.translation;
    if(!same(from.slice(0,2),f.current) || !same(to.slice(0,2),f.expected) || same(f.current,f.expected) ||
       !same(cut(first,from),sprite.flat()) || !same(cut(last,to),sprite.flat())) return;
    return {facts:{from,to,guard:guard.reason},clause:movement(f.current,f.expected,'pixel')};
  }
  if(!won && key.startsWith('animation_contact.') && box(f.source,first) && box(f.peer,first) && box(f.meter,first) &&
     typeof f.count==='number' && (guard.reason==='magnitude_adjustment_observed' || guard.reason==='magnitude_adjustment_unconfirmed')) {
    const meter=noun('gauge',{location:pixel([f.meter[0],f.meter[1]])});
    const delta=measureRegulatedAdjustment(f as unknown as RegulatedChoice,first,last);
    if(delta===null) {
      if(guard.matched!==false || !same(cut(first,f.source),cut(last,f.source)) || !same(cut(first,f.peer),cut(last,f.peer)))return;
      return {facts:{meter:f.meter,source:f.source,peer:f.peer,delta},
        clause:sentences(action('remain',{subject:noun('piece',{modifier:'both',plural:true}),tense:'past',state:'unchanged'}),
          action('be',{subject:noun('change',{of:meter}),tense:'past',state:'unconfirmed'}))};
    }
    if(!delta || guard.matched!==true)return;
    return {facts:{meter:f.meter,source:f.source,peer:f.peer,before:f.count,after:f.count+delta},
      clause:sentences(action('change',{subject:meter,origin:count('pixel',f.count),destination:{preposition:'to',term:count('pixel',f.count+delta)},tense:'past'}),
        action('remain',{subject:noun('piece',{modifier:'both',plural:true}),tense:'past',state:'unchanged'}))};
  }
  if(!won && key.startsWith('legend-recolor.') && !f.selecting && guard.matched===true &&
     guard.reason==='legend_color_effect_observed' && coord(f.regionAnchor) && same(f.click,r.clickPosition) &&
     Array.isArray(f.regionCells) && f.regionCells.length && f.regionCells.every(coord) && box(f.field,first) &&
     box(f.regionBounds,first) && typeof f.target==='number' && f.target===f.active) {
    const cells=f.regionCells as NativePoint[], target=f.target;
    const mask=new Set(cells.map(p=>p.join(',')));
    if(mask.size!==cells.length || !mask.has(f.regionAnchor.join(',')) ||
       !cells.every(([x,y])=>last[y]?.[x]===target && first[y]?.[x]!==undefined && first[y]?.[x]!==target))return;
    const [l,t,right,bottom]=f.field;
    for(let y=t;y<=bottom;y++)for(let x=l;x<=right;x++)
      if(!mask.has([x,y].join(',')) && first[y]?.[x]!==last[y]?.[x])return;
    const clipped=f.partialTopology===true && f.regionBounds[3]===bottom && cells.some(p=>p[1]===bottom);
    const region=noun('region',{containing:pixel(f.regionAnchor),...(clipped?{modifier:'clipped' as const}:{})});
    const clauses:Clause[]=[action('become',{subject:region,object:color(target),tense:'past'})];
    if(clipped)clauses.push(action('reach',{subject:region,object:noun('edge',{modifier:'lower',of:noun('field')}),tense:'past'}));
    clauses.push(action('remain',{subject:noun('region',{modifier:'other',plural:true}),state:'unchanged',tense:'past'}));
    return {facts:{anchor:f.regionAnchor,clipped,count:mask.size,target,field:f.field},clause:sentences(...clauses)};
  }
  if(won && key.startsWith('lit-route.') && guard.reason==='official_boundary' && coord(f.origin) &&
    coord(f.target) && same(f.target,f.goal) && !same(f.origin,f.target)) {
    const stripe=(f.scene as {stripe?:number[]})?.stripe;
    if(!stripe || stripe.length!==2 || stripe[0]===stripe[1])return;
    const from=f.origin, to=f.target;
    // Match the two orthogonal signatures measured by the route planner.
    const striped=(rows:NativeRows,[x,y]:NativePoint,vertical=false)=>{
      for(let j=0;j<4;j++)for(let i=0;i<4;i++)
        if(rows[y+j]?.[x+i]!==stripe[(vertical?i:j)%2])return false;
      return true;
    };
    if(!striped(first,from)||!striped(first,to,true))return;
    const index=oldFrames(a,b).findIndex(rows=>striped(rows,to)&&!striped(rows,from));
    if(index<0)return;
    const arrival=action('cover',{subject:noun('stripe',{modifier:'horizontal',plural:true,of:actor}),
      object:noun('stripe',{modifier:'vertical',plural:true,of:noun('exit',{location:pixel(to)})})});
    return {facts:{from,to,index,stripe},clause:sentences(during(index,arrival),complete(a.level))};
  }
  if(!won || guard.matched!==true || guard.reason!=='official_boundary')return;
  if(key.startsWith('surface-copy.') && box(f.referenceBox,first) && box(f.workBox,first) && Array.isArray(f.goal)) {
    const goal=f.goal, work=f.workBox, ref=f.referenceBox;
    if(!same(cut(first,ref),goal) || (work[2]-work[0])!==(ref[2]-ref[0]) || work[3]-work[1]!==ref[3]-ref[1])return;
    const mismatch=cut(first,work).filter((x,i)=>x!==goal[i]).length;
    if(!mismatch || mismatch!==f.beforeMismatch)return;
    const index=oldFrames(a,b).findIndex(rows=>rows.length && same(cut(rows,ref),goal) && same(cut(rows,work),goal));
    if(index<0)return;
    return {facts:{index,mismatch,work,ref,size:goal.length},clause:sentences(
      during(index, action('match',{subject:count('pixel',goal.length,goal.length),
        object:noun('reference',{location:pixel(center(ref))}),destination:{preposition:'in',term:noun('surface',{location:pixel(center(work))})}})),
      action('disappear',{subject:count('mismatch',mismatch,undefined,'remaining'),tense:'past'}),complete(a.level))};
  }
  if(key.startsWith('facets.') && f.compound && Array.isArray(f.expectedColoredPixels) && f.expectedColoredPixels.length &&
    same(f.click,r.clickPosition) && box(f.worldBox,first)) {
    const samples=f.expectedColoredPixels as number[][], [l,t,right,bottom]=f.worldBox;
    if(!samples.every(([x,y,c])=>Number.isInteger(x)&&Number.isInteger(y)&&Number.isInteger(c)&&x!>=l&&x!<=right&&y!>=t&&y!<=bottom))return;
    const missing=samples.filter(([x,y,c])=>first[y!]?.[x!]!==c);
    const index=oldFrames(a,b).findIndex(rows=>rows.length && samples.every(([x,y,c])=>rows[y!]?.[x!]===c));
    if(!missing.length || index<0)return;
    const [x,y,c]=missing[0]!;
    return {facts:{index,missing:missing.length,anchor:[x,y],color:c,verified:samples.length},clause:sentences(
      during(index,action('become',{subject:pixel([x!,y!]),object:color(c!)})),
      action('match',{subject:count('pixel',samples.length,samples.length),object:noun('pattern',{modifier:'planned'}),tense:'past'}),complete(a.level))};
  }
}

export function verifiedStep(choice:CapturedChoiceRationale, r:DirectionalReturn, a:Board,b:Board) {
  try {
    const out=read(choice,r,a,b);
    return out && isReasoningClause(out.clause) ? out : undefined;
  } catch(error) {
    if(error instanceof TypeError || error instanceof RangeError)return;
    throw error;
  }
}
