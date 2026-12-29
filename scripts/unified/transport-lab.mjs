// Blind synthetic trial. The pilot receives one measured gesture as
// context, visual copies and a budget. It never receives the simulated
// permutation, answer, faculty assignment or frame transformation.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {TransportStudy} from '../../src/gsa/factors/transport-study.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {save,read,evidence,digest} from './harness.mjs';

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function shift(a,axis,which,n){
  const h=a.length,w=a[0].length;
  return a.map((row,y)=>row.map((k,x)=>{
    if(axis===0&&x===which)return a[(y+h-n)%h][x];
    if(axis===1&&y===which)return a[y][(x+w-n)%w];
    return k;
  }));
}
function render(a,b,u,v,side,ink,external,axis){
  const w=a[0].length,h=a.length;
  const W=w*(u+v+4)+13,H=h*(Math.max(u,v)+2)+7;
  const rows=Array.from({length:H},()=>Array(W).fill(0));
  const draw=(grid,x0,k)=>{
    for(const [y,r]of grid.entries())for(const [x,t]of r.entries()){
      for(let i=0;i<k;i++)for(let j=0;j<k;j++)
        rows[3+y*(k+2)+j][x0+x*(k+2)+i]=ink(t);
    }
  };
  const x0=side?8+w*(v+2):3;
  draw(a,x0,u);draw(b,side?3:8+w*(u+2),v);
  const buttons=[];
  if(external){
    const d=Math.floor((u-1)/2);
    for(let i=0;i<(axis?h:w);i++){
      const p=axis?[x0-3,3+i*(u+2)+d]:[x0+i*(u+2)+d,0];
      rows[p[1]][p[0]]=19;
      buttons.push(p);
    }
  }
  return {s:scan(rows),x0,buttons};
}
export function trial({w,h,axis,mixed,u,v,side,n,center,mode,external=false},enable){
  const size=axis===0?w:h;
  const ink=k=>(7*k+(side?5:3))%17+1;
  const a=Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>
    mixed?(x+2*y+(x===1?2:0))%5:y*w+x));
  const turn=(value,i)=>{
    const direction=(mode==='alternating'||mode==='both')&&i%2===1?-n:n;
    const primary=shift(value,axis,i,direction);
    return mode==='paired'||mode==='both'?shift(primary,axis,(i+1)%size,direction):primary;
  };
  let target=a,commands=0;
  for(let i=0;i<size;i++){
    const times=mode==='uneven'&&i?1+(i%2):1;
    for(let k=0;k<times;k++){target=turn(target,i);commands++}
  }
  // A demonstration which already satisfies the proposed task is
  // uninformative for evaluating another command.
  if(same(target,a)||same(target,turn(a,0)))return;
  const here=grid=>render(grid,target,u,v,side,ink,external,axis);
  const study=new TransportStudy({contrast:enable?.contrast}),menu=[6];
  // No transport beyond witnessed inputs in the comparison arm.
  study.transfer=enable;
  const start=here(a),dist=Math.floor((u-1)/2);
  let value=turn(a,0),view=here(value);
  const xy=(x,y)=>[start.x0+dist+x*(u+2),3+dist+y*(u+2)];
  const c={d:6,p:external?start.buttons[0]:axis?xy(center?Math.floor(w/2):0,0):xy(0,center?Math.floor(h/2):0)};
  study.propose(start.s,menu,size+2);
  study.observe(start.s,view.s,c,false);
  let steps=0,correct=0,proposed=0,contradictions=0,won=false;
  for(let left=commands+1;left>0;left--){
    const t=study.propose(view.s,menu,left);
    if(!t)break;
    const [x,y]=t.command.p;
    const i=external?start.buttons.findIndex(([u,v])=>x===u&&y===v):
      axis?Math.floor((y-3)/(u+2)):Math.floor((x-start.x0)/(u+2));
    const next=i<0||i>=size?value:turn(value,i),seen=here(next);
    const credit=same(next,target);
    steps++;proposed+=Number(!!t.terminal);
    if(t.terminal&&credit)correct++;
    if(!credit&&study.effect(seen.s,t)===false)contradictions++;
    study.observe(view.s,credit?undefined:seen.s,t.command,credit,t);
    if(credit){won=true;break}
    value=next;view=seen;
  }
  return {steps,correct,proposed,contradictions,won:Number(won),bound:Number(!!study.counts.charts)};
}
export function designs(){
  const conditions=[];
  for(const [w,h]of [[2,3],[3,2],[3,3],[3,4],[4,3]])
    for(const axis of [0,1])for(const mixed of [false,true])
      for(const [u,v] of [[2,3],[3,2],[3,3]])
        for(const side of [false,true])for(const n of [1,-1])for(const center of [false,true])
          for(const mode of ['shared','uneven','alternating','paired'])
            conditions.push({w,h,axis,mixed,u,v,side,n,center,mode});
  return conditions;
}
export function measure(){
  const conditions=designs();
  const results=conditions.map(t=>({settings:t,measured:trial(t,false),extended:trial(t,true)}))
    .filter(t=>t.measured&&t.extended);
  const sums=(rows,f)=>Object.fromEntries(Object.keys(rows[0][f]).map(k=>[k,rows.reduce((n,t)=>n+t[f][k],0)]));
  const summary=rows=>({cases:rows.length,measured:sums(rows,'measured'),extended:sums(rows,'extended'),
    gained:rows.filter(x=>x.extended.won>x.measured.won).length,lost:rows.filter(x=>x.extended.won<x.measured.won).length});
  const details={};
  for(const k of ['mode','mixed','side','center','axis','n','u','v'])for(const v of new Set(conditions.map(x=>x[k])))
    details[k+'='+v]=summary(results.filter(x=>x.settings[k]===v));
  return {scope:'synthetic one-step instruction and an unseen layout, no native scores',results:digest(results),
    excluded:conditions.length-results.length,total:summary(results),details};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const r=measure();console.log(JSON.stringify(r.total));
  const file=evidence+'U358b-transport.json';
  if(process.argv.includes('--save'))save(file,r);
  else assert.deepEqual(read(file),r);
}
