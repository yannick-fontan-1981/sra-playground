import { palette,region } from './board.mjs';
import { fresh,transition,observe } from './engine.mjs';
import { ready } from '../humain-v2/logic.mjs';

const canvas=document.querySelector('canvas');
const ctx=canvas.getContext('2d',{alpha:false});
ctx.imageSmoothingEnabled=false;
const bitmap=ctx.createImageData(64,64);
const rgb=palette.map(s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)));
let magnified=false;
const fit=()=>{
  const bound=Math.min(window.innerWidth,window.innerHeight);
  const side=magnified?64*Math.max(1,Math.floor(bound/64)):64;
  canvas.style.width=canvas.style.height=side+'px';
};
window.addEventListener('resize',fit);
fit();
function draw(frame) {
  let i=0;
  for(const row of frame) for(const index of row) {
    const c=rgb[index];
    bitmap.data[i++]=c[0];bitmap.data[i++]=c[1];bitmap.data[i++]=c[2];bitmap.data[i++]=255;
  }
  ctx.putImageData(bitmap,0,0);
}
let state=fresh(0,0,window.matchMedia('(prefers-reduced-motion: reduce)').matches);
let busy=false;
function rest(obs) {
  draw(obs.frame);
  busy=false;
  canvas.dataset.level=obs.level;
  canvas.dataset.state=obs.state;
  canvas.dataset.ready=Number(ready(state.round)&&!state.round.won);
  canvas.dataset.busy='0';
}
function play(obs) {
  if(obs.frames.length===1) {rest(obs);return;}
  busy=true; canvas.dataset.busy='1';
  let n=0;
  function show() {
    if(n===obs.frames.length-1) {rest(obs);return;}
    draw(obs.frames[n]);
    const delay=obs.frameDurationsMs[n++];
    setTimeout(show,delay);
  }
  show();
}
function point(e) {
  const b=canvas.getBoundingClientRect();
  return {x:Math.floor(64*(e.clientX-b.left)/b.width),y:Math.floor(64*(e.clientY-b.top)/b.height)};
}
canvas.addEventListener('click',e=>{
  if(busy) return;
  const data=point(e);
  if(data.x<0||data.x>63||data.y<0||data.y>63) return;
  const zoom=region(data.x,data.y,state)==='zoom';
  const next=transition(state,{id:6,data});
  state=next.state;
  if(zoom){magnified=!magnified;fit();}
  play(next.observation);
});
canvas.addEventListener('pointermove',e=>{
  const {x,y}=point(e);
  canvas.style.cursor=!busy&&region(x,y,state)?'pointer':'default';
});
rest(observe(state));
