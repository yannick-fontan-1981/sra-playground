import { campaign } from '../tableaux.mjs';
import { begin, route, readProbe, answer, ready, suggest } from '../humain-v2/logic.mjs';
import { palette, raster, region, lead, keyX, pathOf, delivery } from './board.mjs';

export function fresh(level=0,cleared=0,fast=false,step=0) {
  return { level, cleared, fast, step, round:begin(), replay:null, hint:false };
}
const config=s=>campaign[s.level];
const done=s=>s.round.won;
const take=(s,round)=>({...s,round,replay:null});
const track=(from,to)=>pathOf([from,to]);
function animateRead(before,after,emit) {
  const level=config(before), last=after.round.last;
  const {button,side,fault,value}=last;
  const active={press:button,clear:true,from:side};
  const wire=lead(button,side);
  const light=button?11:10;
  const travel=(path,params,interval=29)=>{
    for(let k=0;k<path.length;k+=2) emit(before,{...params,dot:path[k],color:light},interval);
  };
  // Read the OLD connection. No new cable may appear until the echo arrives.
  emit(before,active,80);
  travel(wire.slice().reverse(),active);
  emit(before,{...active,hot:button,focus:side,
    expose:fault?-1:side,sample:value},195);
  travel(wire,{...active,focus:side,hot:button},23);
  travel(track([keyX[button],36],[32,36]),{...active,focus:side},19);
  if(fault==='conflict') {
    emit(before,{focus:side,from:side,signal:0},390);
    emit(before,{focus:side,clear:true},100);
    emit(before,{focus:side,from:side,signal:1},390);
  }
  const response={focus:side,from:side,signal:fault||value};
  emit(before,response,310);
  const changed=[0,1].filter(i=>route(level,before.round,i)!==route(level,after.round,i));
  if(changed.length) {
    // Retract towards each key and extend to its new socket.
    for(const phase of [0,1]) {
      const s=phase?after:before;
      for(let j=1;j<=7;j++) {
        const unplug=[0,0];
        for(const i of changed) {
          const len=lead(i,route(level,s.round,i)).length-1;
          unplug[i]=Math.round(len*(phase?7-j:j)/7);
        }
        emit(s,{...response,unplug,hideChoices:true},32);
      }
    }
  }
  emit(after,{...response,hideChoices:!ready(before.round)},170);
}
function guide(s,emit) {
  const l=config(s), r=s.round;
  const key=ready(r)?(l.mode!=='clear'?1-l.fork:route(l,r,0)===r.answer?0:1):suggest(l,r);
  const line=lead(key,route(l,r,key));
  for(let k=0;k<line.length;k+=2)
    emit(s,{dot:line[k],hot:key,focus:route(l,r,key),highlight:key},32);
  emit(s,{hot:key,focus:route(l,r,key),highlight:key},280);
}
function packet(s,frames=[],ms=[]) {
  const frame=raster(s);
  return {frame,frames:[...frames,frame],frameDurationsMs:[...ms,0],
    gameCode:'PRSM',availableActionIds:done(s)?[]:[6],state:done(s)?'WIN':'NOT_FINISHED',
    level:s.level+1,levelCount:campaign.length,levelsCompleted:s.cleared,
    canUndo:false,canSelectLevel:false,defaultFps:30,palette:[...palette],stepIndex:s.step};
}
export function observe(s) {return packet(s);}
export function transition(s,a) {
  if(a?.id!==6 || Object.keys(a).length!==2 || Object.keys(a.data??{}).length!==2 ||
    ![a?.data?.x,a?.data?.y].every(v=>Number.isInteger(v)&&v>=0&&v<64))
    throw new RangeError('ACTION6');
  const hit=region(a.data.x,a.data.y,s);
  const frames=[], durations=[];
  const emit=(at,effect,duration)=>{
    frames.push(raster(at,{busy:true,...effect}));
    durations.push(s.fast?Math.max(12,Math.round(duration*.32)):duration);
  };
  let t={...s,step:s.step+1};
  if(hit==='reset') t=fresh(done(s)?0:s.level,s.cleared,s.fast,t.step);
  else if(hit==='speed') t.fast=!s.fast;
  else if(hit?.startsWith('board')) t=fresh(Number(hit.slice(-1)),s.cleared,s.fast,t.step);
  else if(hit==='hint') {
    t.hint=!s.hint;
    if(t.hint) guide(t,emit);
  } else if(hit==='replay') {
    animateRead(s.replay.before,s.replay.after,emit);
  } else if(hit?.startsWith('probe')) {
    const i=Number(hit.slice(-1));
    t.round=readProbe(config(s),s.round,i);
    t.hint=false;
    const before=take(s,s.round), after=take(t,t.round);
    t.replay={before,after};
    animateRead(before,after,emit);
  } else if(hit?.startsWith('choice')) {
    const i=Number(hit.slice(-1)), side=s.round.answer;
    const response=answer(config(s),s.round,i);
    const line=delivery(side,i);
    for(let k=0;k<line.length;k+=4) emit(s,{choice:i,dot:line[k],clear:true},20);
    emit(s,{choice:i,clear:true,place:i},185);
    if(!ready(response)) {
      // A wrong answer alone resets this board after a short visible correction.
      emit(s,{choice:i,wrong:true},430);
      emit(s,{choice:i,clear:true,hideChoices:true},105);
      t=fresh(s.level,s.cleared,s.fast,t.step);
    } else if(response.won) {
      // A single command closes the level. The final frame is the next opening.
      const won={...s,round:{...response,won:false}};
      for(let n=0;n<8;n++) emit(won,{reward:true,spark:n%4,hideChoices:true,focus:-1},62);
      t.cleared=Math.max(s.cleared,s.level+1);
      if(s.level+1===campaign.length) {
        t.round=response; t.replay=null; t.hint=false;
      } else t=fresh(s.level+1,t.cleared,s.fast,t.step);
    } else {
      t.round=response;t.hint=false;
      emit(t,{reward:true,focus:-1},260);
    }
  }
  return {state:t,observation:packet(t,frames,durations)};
}

// The host holds private state. The only public output consists of copied frames
// and standard status fields. A disabled/background click never mutates play.
export function game(options={}) {
  let s=fresh(0,0,Boolean(options.fast));
  return {
    observe:()=>observe(s),
    step(action) {
      if(done(s)) throw Error('Reset after WIN');
      const result=transition(s,action);s=result.state;return result.observation;
    },
    reset() {s=fresh(0,0,s.fast);return observe(s);},
  };
}
