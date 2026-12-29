import type { GameBackend } from '../../runtime/native-game-dispatcher.ts';
import { board, type Board, type State } from './board.ts';
import { boards } from './levels.ts';

function render(b:Board, state:State) {
  const frame = Array.from({length:64},()=>Array<number>(64).fill(5));
  const size = Math.floor(64/Math.max(b.width,b.height));
  const x = Math.floor((64-size*b.width)/2), y = Math.floor((64-size*b.height)/2);
  function fill(p:number, color:number, inset=0, end=size) {
    const left = x+p%b.width*size, top = y+Math.floor(p/b.width)*size;
    for (let i=inset;i<end;i++) frame[top+i]!.fill(color,left+inset,left+end);
  }
  for (let p=0;p<b.cells.length;p++) {
    if (b.cells[p]==='#') {
      fill(p,2);
      fill(p,3,0,size-1);
    }
    if (!b.floor.has(p)) continue;
    const goal = b.goals.includes(p);
    fill(p,goal?10:4);
    if (goal) fill(p,5,1,size-1);
    if (state.boxes.includes(p)) {
      fill(p,goal?14:12,0,size-1);
      fill(p,goal?10:6,1,size-2);
    }
    if (state.player===p) {
      fill(p,9,1,size-1);
      frame[y+Math.floor(p/b.width)*size+1]![x+p%b.width*size+1]=0;
    }
  }
  return {frame, grid:{columns:b.width,rows:b.height,cellWidthPx:size,cellHeightPx:size,originXPx:x,originYPx:y}};
}

export function createPicoBackend():GameBackend {
  let level=1, practice=false, completed=0;
  let b:Board, state:State;
  const history:State[]=[];
  function load(n:number, single:boolean) {
    if (!Number.isInteger(n) || !boards[n-1]) throw RangeError('Unknown PicoKosmos level');
    level=n;
    practice=single;
    completed=single?0:n-1;
    b=board(boards[n-1]!);
    state=b.start;
    history.length=0;
  }
  return {dispatch(request) {
    const frames:number[][][]=[];
    switch(request.type) {
      case 'load': load(request.level??1,(request.level??1)!==1); break;
      case 'restart': load(1,false); break;
      case 'selectLevel': load(request.level,true); break;
      case 'reset': load(level,practice); break;
      case 'undo':
        if (!b.solved(state)) state=history.pop()??state;
        break;
      case 'action': {
        if (b.solved(state)) break;
        const next=b.step(state,request.actionId);
        if (next!==state) history.push(state);
        state=next;
        if (b.solved(state)) {
          completed++;
          if (!practice && level<boards.length) {
            frames.push(render(b,state).frame);
            load(level+1,false);
          }
        }
        break;
      }
      default: throw Error('Unsupported PicoKosmos request');
    }
    const {frame,grid}=render(b,state);
    frames.push(frame);
    const won=b.solved(state);
    return {gameCode:'PICO',frame,frames,framesOnly:true,frameDurationsMs:frames.length===2?[400,0]:[0],
      state:won?'WIN':'NOT_FINISHED',availableActionIds:won?[]:[1,2,3,4],
      canUndo:!won && history.length>0,canSelectLevel:true,level,levelCount:boards.length,
      levelsCompleted:completed,defaultFps:15,enginePerceptions:{grid}};
  }};
}
