// Examiner only. A draw is a description of material, geometry, a
// balance and a transition law. Only pixels, ordinary menu and remaining
// time leave this module. No type code is drawn or supplied to the actor.
import assert from 'node:assert/strict';

const sign=k=>k?1:-1;
export const pictures=['beam','vessel','claw','bracket'];
const ends={beam:[7,1],vessel:[7,6],claw:[7,5],bracket:[7,2]};
const same=(x,y)=>x[0]===y[0]&&x[1]===y[1];
const twist=([x,y],q)=>{
  if(q>=4)x=63-x;
  for(let j=0;j<q%4;j++)[x,y]=[63-y,x];
  return [x,y];
};
function display(spec,state){
  const {drawing,sites}=spec;
  const [field,unit,insert,lock,...colors]=drawing.inks;
  const image=Array.from({length:64},()=>Array(64).fill(field));
  const paint=(x,y,c)=>{
    const [a,b]=twist([x,y],drawing.motion);
    assert(a>0&&b>0&&a<63&&b<63,'off the public surface');
    assert.equal(image[b][a],field,'overlap');
    image[b][a]=c;
  };
  for(const i of state.open){
    const t=sites[i],d=drawing.positions[i];
    const [a,b]=ends[t.surface];
    const pixel=(x,y,c)=>paint(d.x+(d.upright?y:x),d.y+(d.upright?x:y),c);
    for(let x=-a;x<=a;x++)for(let y=-b;y<=b;y++){
      const rim=Math.abs(x)===a||Math.abs(y)===b;
      const solid=t.surface==='beam'||t.surface==='vessel'&&rim||
        t.surface==='claw'&&(Math.abs(x)===a||y===b)||
        t.surface==='bracket'&&(y===-b||x===-a||x===a&&y<0);
      if(solid)pixel(x,y,colors[i]);
    }
    const outside=t.surface==='beam'||t.surface==='bracket';
    const half=t.equal?drawing.half:3-drawing.half;
    const gx=t.aligned?0:sign(d.side);
    const gy=outside?b+2+(t.parallel?0:half):sign(d.raise);
    const c=t.echo?unit:insert;
    for(let k=-half;k<=half;k++)pixel(gx+(t.parallel?k:0),gy+(t.parallel?0:k),c);
    if(t.lock){
      pixel(4,-b-1,lock);
      if(d.cross)pixel(4,-b-2,lock);
      else pixel(5,-b-1,lock);
    }
  }
  for(let i=0;i<state.free;i++)for(let k=-drawing.half;k<=drawing.half;k++){
    const x=7+9*i,y=56;
    paint(x+(drawing.bank?0:k),y+(drawing.bank?k:0),unit);
  }
  const menu=state.pending!=null?[drawing.release]:
    state.history.length&&spec.rollback?[6,7]:[6];
  return {frame:image,menu,remaining:state.left};
}

function succeeds(t,keys){
  // Spend first. A takeover, a second read, or an available tool
  // releases the old unit; an obstructing holder may prevent release.
  const pair=keys.common.every(([p,v])=>t[p]===v);
  const facing=t[keys.pivot[0]]===keys.pivot[1];
  const allows=!t.lock||t.mode==='porous';
  const local=t.surface==='beam'?facing:t.surface==='vessel'?!facing:true;
  const recovered=pair&&local&&allows;
  if(t.mode==='spent')return false;
  if(t.mode==='flipped')return !recovered;
  if(t.mode==='unlimited')return true;
  return recovered;
}
export function apparatus(spec){
  const s={left:spec.horizon,open:spec.sites.map((_,i)=>i),free:spec.quantity,pending:null,history:[]};
  const observation=()=>display(spec,s);
  function settle(j){
    s.open=s.open.filter(i=>i!==j);
    if(succeeds(spec.sites[j],spec.keys))s.free++;
    s.pending=null;
  }
  function send(command){
    assert(s.left>0&&s.open.length);
    s.left--;
    if(s.pending!=null){
      if(command.d===spec.drawing.release)settle(s.pending);
    }else if(command.d===7&&spec.rollback&&s.history.length){
      const t=s.history.pop();
      s.free=t.free;s.open=t.open;
    }else if(command.d===6&&s.free){
      const j=s.open.find(i=>{
        const d=spec.drawing.positions[i];
        return same(twist([d.x,d.y],spec.drawing.motion),command.p);
      });
      if(j!=null){
        s.history.push({free:s.free,open:s.open});
        s.free--;
        if(spec.sites[j].deferred)s.pending=j;
        else settle(j);
      }
    }
    if(!s.open.length)return {credit:true};
    return {...observation(),credit:false};
  }
  return {show:observation,send};
}
