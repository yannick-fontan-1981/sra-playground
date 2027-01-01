// Synthetic C only. The world owns the controls, displays and acceptance
// predicate. None of these structures is passed to the tested agents.
import assert from 'node:assert/strict';

const glyphs=[[4],[1,4,7],[0,3,6,7,8],[1,3,4,5,7],[0,1,2,3,5,6,7,8]];
const identity=[7,8,9,10,11];
const transpose=[11,9,8,7,10];
export const views=['horizontal','vertical'];
const delta=(a,b)=>(a%b+b)%b;
const keys=seq=>seq.join('.');
const equal=(x,y)=>keys(x)===keys(y);
const word=(type,letters)=>({type,letters:letters.slice()});
export function start({edges,input,output,active=0,modifies='output',cycle=3,reverse=false,
  size=5,control='inverse',shift=0}){
  assert(edges.length>=2&&edges.length<=6);
  assert([5,7].includes(size)&&Number.isInteger(cycle)&&cycle>=2&&cycle<=glyphs.length);
  assert(['inverse','same','halt','lag','frozen','mixed','value','tide','opposed','compound','long'].includes(control));
  const pairs=edges.map(([k,x,y])=>[word(k,x),word(k+1,y)]);
  const end=1+Math.max(...edges.map(t=>t[0]));
  assert(end<identity.length&&new Set(edges.map(t=>t[0])).size===end);
  const source=word(0,input),target=word(end,output);
  assert(['output','examples'].includes(modifies));
  const variable=modifies==='examples';
  const cells=variable?pairs.flat():[target];
  const sites=variable?cells.map((t,i)=>({i,slots:t.letters.map((_,j)=>j)})):
    output.map((_,j)=>({i:0,slots:[j]}));
  assert(Number.isInteger(active)&&active>=0&&active<sites.length);
  for(const item of pairs.flat().concat(source,target)){
    assert(item.letters.length>0);
    assert(item.letters.every(n=>Number.isInteger(n)&&n>=0&&n<cycle));
  }
  return {pairs,source,target,cells,sites,active,cycle,control,reverse,size,shift};
}

// Independently concatenate matching blocks at every possible cut. No
// route finder, projection, learned table or solver-side code is reused.
export function images(input,entries){
  const table=Array.from({length:input.length+1},()=>new Map());
  table[0].set('',[]);
  for(let i=0;i<input.length;i++)for(const [x,y]of entries){
    if(!equal(x,input.slice(i,i+x.length)))continue;
    for(const value of table[i].values()){
      const next=value.concat(y);
      table[i+x.length].set(keys(next),next);
    }
  }
  return [...table.at(-1).values()];
}
export function conclusions(s){
  let outputs=[s.source.letters];
  for(let k=0;k<s.target.type;k++){
    const entries=s.pairs.filter(([a])=>a.type===k).map(([a,b])=>[a.letters,b.letters]);
    const all=new Map();
    for(const input of outputs)for(const seq of images(input,entries))all.set(keys(seq),seq);
    outputs=[...all.values()];
  }
  return outputs.filter(t=>t.length===s.target.letters.length);
}
export function solved(s){
  const predictions=conclusions(s);
  if(predictions.length!==1||!equal(predictions[0],s.target.letters))return false;
  if(s.cells[0]===s.target)return true;
  const table=new Map();
  for(const [a,b]of s.pairs){
    const side=a.type+'|'+keys(a.letters);
    if(table.has(side)&&!equal(table.get(side),b.letters))return false;
    table.set(side,b.letters);
  }
  return true;
}
export function change(s,d,view){
  assert([1,2,3,4].includes(d)&&views.includes(view));
  const order=view===views[0]?[1,2,3,4]:[3,4,1,2];
  const op=order[d-1];
  const slot=s.sites[s.active];
  const initial=s.cells[slot.i].letters[slot.slots[0]];
  const delayed=s.control==='lag'||s.control==='mixed'&&s.active%2===1||
    (s.control==='value'||s.control==='tide')&&initial===1||
    s.control==='compound'&&(initial+s.active)%2===1;
  if(op<=2){
    if(s.control==='long'&&s.pending!==op+2){
      s.pending=s.pending===op?op+2:op;
      return;
    }
    if(delayed&&s.pending!==op){s.pending=op;return}
  }
  s.pending=0;
  if(s.control==='frozen'&&op<=2)return;
  if(op>2){
    const sign=(op===4?1:-1)*(s.reverse?-1:1);
    s.active=delta(s.active+sign,s.sites.length);
  }else{
    const {i,slots}=s.sites[s.active],w=s.cells[i];
    const flip=['opposed','compound'].includes(s.control)&&s.active%2===1;
    const sign=(op===1||s.control==='same'?1:-1)*(flip?-1:1);
    for(const j of slots)w.letters[j]=s.control==='halt'||s.control==='tide'?Math.max(0,Math.min(s.cycle-1,w.letters[j]+sign)):
      delta(w.letters[j]+sign,s.cycle);
  }
}

export function frame(s,view){
  assert(views.includes(view));
  const vertical=view===views[1],colors=vertical?transpose:identity;
  const plane=Array.from({length:64},()=>Array(64).fill(0));
  const rect=(x,y,w,h,c)=>{
    assert(x>=0&&y>=0&&x+w<=64&&y+h<=64);
    for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++)plane[j][i]=c;
  };
  const {i,slots}=s.sites[s.active],g=s.size;
  function draw(w,x,y){
    w.letters.forEach((n,k)=>{
      const u=x+g*k;
      rect(u,y,g,g,colors[w.type]);
      const q=(g-3)/2;
      for(const p of glyphs[n])rect(u+q+p%3,y+q+Math.floor(p/3),1,1,vertical?4:3);
    });
    if(w===s.cells[i]){
      const u=x+slots[0]*g+1,width=slots.length*g-2;
      for(const v of [y-1,y+g])rect(u,v,width,1,13);
    }
  }
  const pitch=g+2,top=Math.floor((64-(pitch*s.pairs.length-2))/2);
  assert(top>=g+4);
  for(const [j,[a,b]]of s.pairs.entries()){
    const y=top+pitch*j,x=30+s.shift;
    draw(a,x-a.letters.length*g,y);
    draw(b,x+4,y);
    rect(x,y+(g-1)/2,4,1,12);
  }
  for(const [w,y]of [[s.source,2],[s.target,62-g]])
    draw(w,Math.floor(32-w.letters.length*g/2)+s.shift,y);
  return vertical?plane[0].map((_,j)=>plane.map(t=>t[j])):plane;
}

export function stamp(s){
  return [s.active,s.pending??0,...s.cells.map(c=>keys(c.letters))].join('|');
}

// Independent finite host search, used by the examiner only. Record
// exhaustion separately from a proof that no state satisfies the goal.
export function optimum(spec,ceiling=60000){
  const w=start(spec);
  const store=()=>[w.active,w.pending??0,...w.cells.map(c=>c.letters.slice())];
  const restore=record=>{
    w.active=record[0];w.pending=record[1];
    for(const [i,c]of w.cells.entries())c.letters=record[2+i].slice();
  };
  const queue=[[store(),0]],seen=new Set([stamp(w)]);
  let expanded=0;
  if(solved(w))return {steps:0,expanded};
  for(const [from,n]of queue){
    if(expanded>=ceiling)return {cut:true,expanded};
    expanded++;
    for(const d of [1,2,3,4]){
      restore(from);change(w,d,views[0]);
      const key=stamp(w);
      if(seen.has(key))continue;
      if(solved(w))return {steps:n+1,expanded};
      queue.push([store(),n+1]);seen.add(key);
    }
  }
  return {unreachable:true,expanded};
}
