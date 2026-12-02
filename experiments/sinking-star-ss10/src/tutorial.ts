import type { HeroKind, Observation, Point } from './core.js';

type LessonObservation = Pick<Observation, 'level' | 'frame' | 'frames' | 'levelsCompleted'>;
export const lessonIds = ['move','select','warrior-push','chain','thief-pull','single-pull','release','mirror-motion','platform','mirror','gate','goals'] as const;
export type WarehouseLesson = typeof lessonIds[number];

type VisibleHero=Point & {kind:HeroKind;selected:boolean};
type VisiblePiece=Point & {kind:'stone'|'monster'|'support'|'mirror'};
export const sameCell=(a:Point|undefined,b:Point|undefined):boolean=>!!a&&!!b&&a.x===b.x&&a.y===b.y;
/** All tutorial tracking and role selection are derived from the public image. */
export function visibleHeroes(frame:number[][]):VisibleHero[] {
  const heroes:VisibleHero[]=[];
  for(let y=0;y<20;y++)for(let x=0;x<20;x++){
    const px=2+x*3,py=2+y*3,center=frame[py+1]![px+1];
    if(center!==8&&center!==14)continue;
    const arms=[frame[py]![px+1],frame[py+1]![px],frame[py+1]![px+2],frame[py+2]![px+1]];
    if(arms.filter(c=>c===center).length>=3)heroes.push({x,y,kind:center===8?'warrior':'thief',selected:arms.includes(0)});
  }
  return heroes;
}
function visiblePieces(frame:number[][]):VisiblePiece[] {
  const pieces:VisiblePiece[]=[];
  for(let y=0;y<20;y++)for(let x=0;x<20;x++){
    const px=2+x*3,py=2+y*3,center=frame[py+1]![px+1];
    const arms=[frame[py]![px+1],frame[py+1]![px],frame[py+1]![px+2],frame[py+2]![px+1]];
    const corners=[frame[py]![px],frame[py]![px+2],frame[py+2]![px],frame[py+2]![px+2]];
    if(center===5&&arms.every(c=>c===13))pieces.push({x,y,kind:'stone'});
    else if(corners.every(c=>c===10))pieces.push({x,y,kind:'support'});
    else if(center===8&&arms.every(c=>c===5))pieces.push({x,y,kind:'monster'});
    else if(center===0){
      const diagonal=(frame[py]![px]===0&&frame[py+2]![px+2]===0)||(frame[py]![px+2]===0&&frame[py+2]![px]===0);
      if(diagonal&&arms.filter(c=>c===5).length>=2)pieces.push({x,y,kind:'mirror'});
    }
  }
  return pieces;
}
const samePiece=(a:VisiblePiece,b:VisiblePiece):boolean=>a.kind===b.kind&&sameCell(a,b);
function sameLevelFrames(before:LessonObservation,after:LessonObservation):number[][][] {
  return after.level!==before.level?after.frames.slice(0,-1):after.frames;
}
function actionFrame(before:LessonObservation,after:LessonObservation):number[][] {
  return sameLevelFrames(before,after).at(-1)??after.frame;
}
function gateCells(frame:number[][]):Map<number,number> {
  const cells=new Map<number,number>();
  for(let y=0;y<20;y++)for(let x=0;x<20;x++){
    const px=2+x*3,py=2+y*3;
    const corners=[frame[py]![px],frame[py]![px+2],frame[py+2]![px],frame[py+2]![px+2]];
    const center=frame[py+1]![px+1],arms=[frame[py]![px+1],frame[py+1]![px],frame[py+1]![px+2],frame[py+2]![px+1]];
    if(corners.every(c=>c===7)&&(center===3||center===5)&&!arms.includes(13))cells.set(y*20+x,center);
  }
  return cells;
}
function reflected(before:LessonObservation,after:LessonObservation,action:number):boolean {
  if(action!==5||after.frames.length<3)return false;
  const final=actionFrame(before,after);
  return JSON.stringify(visibleHeroes(before.frame).map(h=>[h.kind,h.x,h.y]))!==JSON.stringify(visibleHeroes(final).map(h=>[h.kind,h.x,h.y]))
    || JSON.stringify(visiblePieces(before.frame))!==JSON.stringify(visiblePieces(final));
}
/** The third public frame ends the voluntary movement, before any forced cascade. */
function movementView(before:LessonObservation,after:LessonObservation,action:number):{hero:VisibleHero;later:VisibleHero;dx:number;dy:number;frame:number[][]}|null {
  if(action<1||action>4)return null;
  const hero=visibleHeroes(before.frame).find(h=>h.selected);
  const frame=sameLevelFrames(before,after)[2]??actionFrame(before,after);
  const later=visibleHeroes(frame).find(h=>h.kind===hero?.kind);
  const [dx,dy]=({1:[0,-1],2:[0,1],3:[-1,0],4:[1,0]} as Record<number,[number,number]>)[action]!;
  return hero&&later&&later.x===hero.x+dx&&later.y===hero.y+dy?{hero,later,dx,dy,frame}:null;
}
function pushLength(before:LessonObservation,after:LessonObservation,action:number):number {
  const view=movementView(before,after,action);if(!view||view.hero.kind!=='warrior')return 0;
  const actors:Point[]=[...visiblePieces(before.frame).filter(p=>p.kind!=='support'),...visibleHeroes(before.frame).filter(h=>h.kind!==view.hero.kind)];
  let count=0;
  while(actors.some(p=>p.x===view.hero.x+(count+1)*view.dx&&p.y===view.hero.y+(count+1)*view.dy))count++;
  return count;
}
function pulled(before:LessonObservation,after:LessonObservation,action:number):boolean {
  const view=movementView(before,after,action);if(!view||view.hero.kind!=='thief')return false;
  const from={x:view.hero.x-view.dx,y:view.hero.y-view.dy};
  const piece=visiblePieces(before.frame).find(p=>p.kind!=='support'&&sameCell(p,from));
  if(piece)return visiblePieces(view.frame).some(p=>p.kind===piece.kind&&sameCell(p,view.hero));
  const companion=visibleHeroes(before.frame).find(h=>h.kind!==view.hero.kind&&sameCell(h,from));
  return !!companion&&visibleHeroes(view.frame).some(h=>h.kind===companion.kind&&sameCell(h,view.hero));
}
export function observeLesson(learned:Set<WarehouseLesson>,before:LessonObservation,after:LessonObservation,action:number):void {
  if(before.level!==1)return;
  const final=actionFrame(before,after),initialHeroes=visibleHeroes(before.frame),currentHeroes=visibleHeroes(final);
  const selected=initialHeroes.find(h=>h.selected),newSelected=currentHeroes.find(h=>h.selected);
  if(action>=1&&action<=4&&initialHeroes.some(h=>!sameCell(h,currentHeroes.find(q=>q.kind===h.kind))))learned.add('move');
  if(action===6&&selected&&newSelected&&selected.kind!==newSelected.kind)learned.add('select');
  const pushed=pushLength(before,after,action);
  if(selected?.kind==='warrior'&&pushed>=1)learned.add('warrior-push');
  if(pushed>=2)learned.add('chain');
  if(pulled(before,after,action))learned.add('thief-pull');
  const moveView=movementView(before,after,action);
  if(moveView?.hero.kind==='thief'){
    const pieces=visiblePieces(before.frame).filter(p=>p.kind!=='support'),later=visiblePieces(moveView.frame);
    const rear={x:moveView.hero.x-moveView.dx,y:moveView.hero.y-moveView.dy};
    const further={x:rear.x-moveView.dx,y:rear.y-moveView.dy};
    if(pulled(before,after,action)&&pieces.some(p=>sameCell(p,further))&&later.some(p=>sameCell(p,further)))learned.add('single-pull');
    if(pieces.some(p=>Math.abs(p.x-moveView.hero.x)+Math.abs(p.y-moveView.hero.y)===1
       &&(p.x-moveView.hero.x)*moveView.dx+(p.y-moveView.hero.y)*moveView.dy===0
       &&later.some(q=>samePiece(p,q))))learned.add('release');
  }
  if(moveView){const a=visiblePieces(before.frame).filter(p=>p.kind==='mirror'),b=visiblePieces(moveView.frame).filter(p=>p.kind==='mirror');if(a.length===b.length&&a.some(p=>!b.some(q=>sameCell(p,q))))learned.add('mirror-motion');}
  const initial=visiblePieces(before.frame),gates=gateCells(before.frame);
  for(const frame of sameLevelFrames(before,after)){
    if(visiblePieces(frame).some(p=>p.kind==='support'&&!initial.some(q=>samePiece(p,q))
      &&[0,1,2].some(dy=>[0,1,2].some(dx=>before.frame[2+p.y*3+dy]![2+p.x*3+dx]===9))))learned.add('platform');
    for(const [cell,value] of gateCells(frame))if(gates.has(cell)&&gates.get(cell)!==value)learned.add('gate');
  }
  if(reflected(before,after,action))learned.add('mirror');
  if(after.levelsCompleted>before.levelsCompleted)learned.add('goals');
}

const hints:Record<WarehouseLesson,string>={
  move:'Use the arrow keys to move the actor with the white marker. Watch the footholds and nearby monsters as you move.',
  select:'Click the other actor, press Tab on the board, or use the selection buttons. Selecting leaves gates and monsters in place.',
  'warrior-push':'The red actor pushes forward. Move behind a crate or mirror and push. The whole row moves if the far end is free.',
  chain:'The red actor can push two aligned pieces at once. Check the last cell. A crate pushed into water becomes a fixed foothold.',
  'single-pull':'The green actor pulls the adjacent piece from behind. When two pieces are aligned, the farther one stays in place.',
  release:'After pulling, take a step sideways to leave the crate in place. The red actor can then move it from another direction.',
  'thief-pull':'Stand in front of a crate with the green actor and move into a free cell. The crate follows. Step sideways to release it.',
  'mirror-motion':'Push a mirror with the red actor or pull it with the green actor. Its orientation stays fixed. Light gray marks show the new destinations.',
  platform:'A crate pushed into water becomes a brown foothold with a cyan X. Use it to reach the side of another piece you need to push or pull.',
  mirror:'The nearer occupant crosses. Occupants at equal distances swap places. A light gray cross marks an actor’s destination and an outline marks a crate’s destination. Space activates all mirrors.',
  gate:'A pink cross reacts to the weight of an actor or object. The linked gate can open a passage or push pieces when closing. Pulling a piece off the switch can actuate the press again.',
  goals:'Place both actors on the yellow outlines at the same time. The first actor to arrive can still be selected and help the other.',
};
export function lessonPrompt(learned: ReadonlySet<WarehouseLesson>): string {
  const next = lessonIds.find(id => !learned.has(id));
  return next ? hints[next] : 'All twelve discoveries are complete. Position both actors and choose how to move, pull or cross through a mirror.';
}

export function heroSelection(frame: number[][], kind?: HeroKind): Point | undefined {
  const hero = visibleHeroes(frame).find(candidate => kind ? candidate.kind === kind : !candidate.selected);
  return hero && !hero.selected ? { x: 3 + hero.x * 3, y: 3 + hero.y * 3 } : undefined;
}

export function actionFeedback(before: LessonObservation, next: LessonObservation & { state: string }, action: number): string {
  const selected=visibleHeroes(before.frame).find(h=>h.selected),final=visibleHeroes(actionFrame(before,next)).find(h=>h.kind===selected?.kind);
  const changed=selected&&!sameCell(selected,final);
  return next.state==='GAME_OVER'?'An actor was lost. Press Z to undo the sequence or R to restart the room.'
    :next.levelsCompleted>before.levelsCompleted?'Both destinations are occupied. Room complete!'
    :action===6?'Actor selected. The board and monsters stay in place.'
    :reflected(before,next,action)?'Reflection complete. The nearer occupant crosses. Occupants at equal distances swap places.'
    :action===5?'The reflection was blocked or no occupant was aligned with the white faces. A mirror blocking the route flashes red.'
    :pulled(before,next,action)?'A piece moved into the cell the green actor left. Step sideways to release it.'
    :pushLength(before,next,action)>1?'The red actor pushed the whole row one cell.'
    :pushLength(before,next,action)===1?'The red actor pushed a piece one cell.'
    :!changed?selected?.kind==='thief'?'Clear the green actor’s destination or approach the piece from the other side.':'Movement blocked. Try another side or actor.':'';
}
