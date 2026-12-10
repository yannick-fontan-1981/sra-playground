import type { NativePoint, NativeRows, NativeBox } from '../logos-engine/v6-native-types.ts';
import { visualInterior } from '../logos-engine/v6-visual-sequences.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, count, check, noun, pair, reference, sentences, site, such, termList, type Clause } from './reasoning-english.ts';

type Boards = { before: NativeRows; after: NativeRows; frames?: readonly NativeRows[] };
const same = (a: unknown,b: unknown) => JSON.stringify(a)===JSON.stringify(b);
const point = (p: unknown): p is NativePoint => Array.isArray(p) && p.length===2 && p.every(n=>Number.isSafeInteger(n)&&n>=0&&n<64);
const pixel = ([x,y]: NativePoint) => site(x+1,y+1,'pixel');
const cell = ([x,y]: NativePoint) => site(x+1,y+1);
const at = (p: NativePoint) => noun('opening',{location:pixel(p)});
const completed = (level: number) => action('complete',{subject:such('SIC'),object:reference('level',level),tense:'past'});
const middle = ([l,t,r,b]: NativeBox): NativePoint => [Math.floor((l+r)/2),Math.floor((t+b)/2)];

/** The two openings crossed on entry need not be the ones now connected. */
export function passageFinding(r: DirectionalReturn,q: CapturedChoiceRationale,won:boolean,b:Boards):Clause|undefined {
  const c=r.nativeCheck,f=c?.observationFacts;
  if (!c||!f||f.schema!=='sic.paired-passage-return.v1'||f.beforeRef!==q.capturedAt.observationRef||f.afterRef!==c.observationRef
    ||q.criterion!=='paired-passage.visit-coverage-and-pairing-evidence.v2'||c.matched!==true) return;
  const {start,landing,actorInk}=f;
  const actor=q.facts.actor as {point:NativePoint;color:number;side:number};
  const route=q.facts.route as {direction:string[];point:NativePoint;crossing?:{from:{point:NativePoint};to:{point:NativePoint}}}[];
  const crossing=route[0]?.crossing;
  if(!point(start)||!point(landing)||same(start,landing)||!same(start,actor.point)||!same(landing,route[0]?.point)
    || actorInk!==actor.color||!Number.isSafeInteger(actor.side)||actor.side<1||actor.side>64
    ||route[0]?.direction[0]!=='ACTION'+r.command||!same(f.crossing,crossing?{from:crossing.from.point,to:crossing.to.point}:null))return;
  function occupied(board: NativeRows,p:NativePoint) {
    for (let y=0;y<actor.side;y++)for(let x=0;x<actor.side;x++)if(board[p[1]+y]?.[p[0]+x]!==actor.color)return false;
    return true;
  }
  const frame=f.animationArrivalFrame;
  const returned=won ? typeof frame==='number'&&Number.isSafeInteger(frame)&&frame>=0&&b.frames?.[frame] : b.after;
  if(!returned||!occupied(b.before,start)||occupied(b.before,landing)||!occupied(returned,landing)||occupied(returned,start))return;
  const square=noun('square',{ink:actor.color});
  if(won) {
    if(f.completedLevel!==r.fromLevel||!same(f.exit,landing)||typeof frame!=='number'||!same((q.facts.goal as {point:NativePoint}).point,landing))return;
    return sentences(action('move',{subject:square,origin:pixel(start),destination:{preposition:'onto',term:noun('exit',{location:pixel(landing)})},
      tense:'past'}),action('show',{subject:reference('frame',frame+1),object:noun('arrival'),tense:'past'}),completed(r.fromLevel));
  }
  if(f.completedLevel!==null||f.stableBoard!==true||f.landed!==true)return;
  if(!crossing)return f.pairingChanged || f.newPair ? undefined : action('move',{subject:square,origin:pixel(start),
    destination:{preposition:'to',term:pixel(landing)},along:noun('floor',{modifier:'visible'}),tense:'past'});
  if(f.indicatorsConfirmed!==true||typeof f.indicatorsChanged!=='boolean'||!point(crossing.from.point)||!point(crossing.to.point))return;
  const result:Clause[]=[
    action('enter',{subject:square,object:at(crossing.from.point),tense:'past'}),
    action('reach',{subject:such('it'),object:f.pairingChanged ? noun('tile',{modifier:'marked',location:pixel(landing)}) : pixel(landing),
      destination:{preposition:'beyond',term:at(crossing.to.point)},tense:'past'}),
  ];
  if(f.pairingChanged===true){
    if(typeof f.newPair!=='string'||!/^\d+,\d+\/\d+,\d+$/.test(f.newPair)||!same((q.facts.switch as {point: NativePoint})?.point,landing))return;
    const [a,d]=f.newPair.split('/').map(s=>s.split(',').map(Number));
    if(!point(a)||!point(d)||same(a,d)||(q.facts.pairs as {key:string}[]).some(p=>p.key===f.newPair))return;
    result.push(action('share',{subject:pair(at(a),at(d)),object:noun('mark',{modifier:'same'})}));
  } else if(f.newPair!==null)return;
  if(q.facts.neutral)result.push(f.indicatorsChanged ? action('change',{subject:noun('indicator',{plural:true}),tense:'past'})
    : action('stay',{subject:noun('indicator',{plural:true}),state:'unchanged',tense:'past'}));
  return sentences(...result);
}

export function filledCard(r:DirectionalReturn,q:CapturedChoiceRationale,won:boolean,b:Boards):Clause|undefined {
  const c=r.nativeCheck,f=c?.observationFacts;
  if(!f||f.schema!=='sic.filled-card.v1'||f.beforeRef!==q.capturedAt.observationRef||f.afterRef!==c?.observationRef
    ||q.criterion!=='patterns.unique_compatible_option'||!same(f.target,q.facts.target)||r.command!==6||c.matched!==true)return;
  const option=q.facts.option as NativeBox, target=q.facts.target as NativeBox, preserve=f.preserve as NativeBox[];
  const board=won? typeof f.frameIndex==='number'&&b.frames?.[f.frameIndex]:b.after;
  if(!board||!same(middle(option),r.clickPosition)||!preserve.length||!preserve.every(box=>same(visualInterior(b.before,box),visualInterior(board,box)))
    ||same(visualInterior(b.before,target),visualInterior(board,target))||!same(visualInterior(b.before,option),visualInterior(board,target)))return;
  return sentences(action('fill',{subject:noun('card',{modifier:'selected',location:pixel(middle(option))}),object:noun('space',{modifier:'empty',location:pixel(middle(target))}),tense:'past'}),
    action('stay',{subject:noun('card',{modifier:'other',plural:true}),state:'unchanged',tense:'past'}),
    ...(won && typeof f.frameIndex==='number'?[action('show',{subject:reference('frame',f.frameIndex+1),object:noun('placement'),tense:'past'}),completed(r.fromLevel)]:[]));
}

export function lineFinding(r:DirectionalReturn,q:CapturedChoiceRationale,won:boolean,b:Boards):Clause|undefined {
  const c=r.nativeCheck,f=c?.observationFacts;
  if(!c||!f||f.schema!=='sic.mark-and-reply.v1'||f.beforeRef!==q.capturedAt.observationRef||f.afterRef!==c.observationRef
    ||!q.criterion.startsWith('lines.')||r.command!==6||c.matched!==true||!same(q.facts.clickPoint,r.clickPosition)
    ||!point(f.placed)||!same((q.facts.selected as {point:NativePoint}).point,f.placed))return;
  const inks=(q.facts.markRoles as {colors?:Record<string,string>}|undefined)?.colors;
  function distinct(role:string) {
    if (!inks?.empty||!inks[role])return {};
    const rest=inks[role]!.split(',').filter(x=>!inks.empty!.split(',').includes(x));
    return rest.length===1&&/^\d+$/.test(rest[0]!) ? {ink:Number(rest[0]),contrast:true as const}: {};
  }
  const own=action('appear',{subject:noun('mark',{modifier:'controlled',...distinct('own')}),location:cell(f.placed),tense:'past'});
  if(!won) {
    if (point(f.next) && point(f.shape) && f.shape.every(n=>n>0) && f.vacant===true && !same(f.next,q.facts.gridOrigin)
      && c.reason==='field_completed_and_another_field_visible') {
      const grid=noun('grid',{modifier:'separate',location:pixel(f.next)});
      return sentences(own,action('have',{subject:grid,object:pair(count('row',f.shape[1]),count('column',f.shape[0]))}),
        action('have',{subject:such('it'),object:noun('square',{article:undefined,modifier:'free',plural:true})}),
        check(action('keep',{subject:noun('mark',{plural:true}),object:noun('role',{modifier:'same',plural:true}),destination:{preposition:'in',term:noun('grid',{modifier:'new'})}})));
    }
    if(f.next || !point(f.reply)||same(f.placed,f.reply)||f.frameIndex!=null)return;
    return sentences(own,action('appear',{subject:noun('reply',distinct('other')),location:cell(f.reply),tense:'past'}));
  }
  const line=f.line;
  if(!Array.isArray(line)||line.length<2||!line.every(point)||!same(line,q.facts.lineCells)||!line.some(p=>same(p,f.placed))
    ||typeof f.frameIndex!=='number'||!b.frames?.[f.frameIndex])return;
  const [x,y]=line[0]!,dx=line[1]![0]-x,dy=line[1]![1]-y;
  if(Math.max(Math.abs(dx),Math.abs(dy))!==1||!line.every(([a,d],i)=>a===x+i*dx&&d===y+i*dy))return;
  return sentences(own,action('show',{subject:reference('frame',f.frameIndex+1),object:noun('line',{modifier:!dx?'vertical':!dy?'horizontal':'diagonal',
    containing:termList(...line.map(cell))}),tense:'past'}),completed(r.fromLevel));
}
