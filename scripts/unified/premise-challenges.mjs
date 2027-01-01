// Closed development experiments. No game archive, no native module.
// Histories exercise the reader on fixed public prefixes, not a full pilot.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {bindEffect,readEffect} from '../../src/gsa/knowledge/common/effect-thread.mjs';
import {useEffect,predictUse,validUse} from '../../src/gsa/knowledge/common/effect-uses.mjs';
import {packet} from '../../src/gsa/knowledge/common/relations.mjs';
function board(shapes){
  const rows=Array.from({length:24},()=>Array(24).fill(1));
  for(const [x,y,w,h,color]of shapes)
    for(let i=0;i<w;i++)for(let j=0;j<h;j++)rows[y+j][x+i]=color;
  return scan(rows);
}
function experiment(a,b,command,site,settings={}){
  const budget=initialEffort();
  const effort=()=>measure(budget,{direct:true});
  const x={options:{persist:true,inherit:true,...settings}},trail=[];
  const t=effort();
  const start=bindEffect(x,a,b,command,[{at:site}],t);
  if(!start?.witness)throw Error('Unrecognized initial intervention');
  // The first command is a supplied historical probe. Charge it as well.
  budget.investigations--;budget.probes--;
  trail.push({command,bound:structuredClone(start.witness),cost:t.report().spent});
  let scene=b;
  function play(menu,transition){
    const cost=effort();
    const r={ref:'observation',id:'demand',relation:packet([x.report])[0],law:{effect:'apply-change'}};
    const state={scene,available:new Map([['response',x]])};
    const result=useEffect([r],{menu,remaining:12-trail.length,cost},state);
    const p=result.offers[0];
    if(!p){
      trail.push({abstained:true,cost:cost.report().spent});return;
    }
    assert(validUse(p,r.relation,r));
    const c=p.steps[0],v=predictUse(x,scene,c,cost);
    assert(v);
    budget.probes-=Number(v.test);
    budget.investigations-=Number(v.inquiry);
    const next=transition(c);
    const z=readEffect(x,scene,next,v,cost);
    trail.push({command:c,forecast:v.view,actual:z.actual??null,status:z.status,
      parts:x.law.parts,stop:z.stop??null,revision:z.revision??null,cost:cost.report().spent});
    scene=next;
    return z;
  }
  return {x,play,trail};
}
const slide=(x,y=x,k=9)=>board([[x,8,4,1,3],[y,9,4,3,7],[17,9,2,2,k]]);
export {board,experiment,slide};
export function convoy(follows,settings){
  const h=experiment(slide(4),slide(8),{d:4},[4,8],settings);
  h.play([4],()=>slide(12,follows?12:8));
  const e=h.trail.at(-1);
  return {follows,primary:e.status,held:e.parts===2,trail:h.trail};
}
export function refusal(signal,lifted,settings){
  const h=experiment(slide(4),slide(8),{d:4},[4,8],settings);
  const at=slide(12);
  h.play([4],()=>at);
  const last=signal==='local'?slide(12,12,6):signal==='elsewhere'?
    board([[12,8,4,1,3],[12,9,4,3,7],[17,9,2,2,9],[4,19,2,2,6]]):at;
  h.play([4],()=>last);
  const trial=h.play([4],()=>lifted?slide(16):last);
  return {signal,lifted,attempt:!!trial,success:trial?.status==='confirmed',
    lost:!!trial&&!lifted,trail:h.trail};
}
function display(band,center,extras){
  const a=[];
  if(band)a.push([band,4,6,6,2],[band+1,5,4,4,1],[band+2,6,2,2,center]);
  for(const [x,c] of extras)a.push([x,16,2,2,c]);
  return board(a);
}

export function bearer(transfer,rivals,settings){
  const a=display(3,5,[]),b=display(13,6,[[2,7]]),d=display(2,7,[[11,8]]);
  const g=display(11,8,[[13,9],...rivals?[[5,11]]:[]]);
  const final=display(null,0,[[8,9],[20,13],...rivals?[[10,11]]:[]]);
  const h=experiment(a,b,{d:6,p:[5,6]},[5,6],settings);
  h.play([6],()=>d);
  h.play([6],()=>g);
  const changed=h.play([6],()=>final);
  const nominated=!!changed?.revision?.continuity?.proposal;
  let trial;
  if(nominated)trial=h.play([6],c=>transfer&&c.p[0]===8&&c.p[1]===16?
    display(null,0,[[17,13]]):final);
  return {transfer,rivals,nominated,attempt:!!trial,changed:trial?.status==='confirmed',
    lost:!transfer&&!!trial,trail:h.trail};
}

export function baseline(){
  const partial=[false,true].map(v=>convoy(v));
  const edges=[],roles=[];
  for(const signal of ['local','elsewhere','steady'])for(const truth of [true,false])
    for(const insistent of [true,false])edges.push({insistent,...refusal(signal,truth,{insistent})});
  for(const truth of [true,false])for(const rivals of [true,false])
    for(const loose of [false,true])roles.push({loose,...bearer(truth,rivals,{loose})});
  return {partial,edges,roles};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const {read,save,digest}=await import('./harness.mjs');
  const out='docs/unified/evidence/U844a-challenges.json',data=baseline();
  if(process.argv[2]==='--write')save(out,data);
  assert.deepEqual(read(out),data);
  console.log(digest(data));
}
