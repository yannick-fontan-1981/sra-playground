// Generative reading of touching or partly hidden signs. The vocabulary
// is local to the observer. A complete reading assigns every observed
// dot to one occurrence. A whole unseen letter may fit behind a screen.
// Keep that possibility open until a necessary cell has been inspected.
// Never turn truncated enumeration into a confident reading.
import {allocations} from './material-flow.mjs';
import {stencil} from './glyph-sight.mjs';

function* assignments(roles,inks){
  const holes=roles.flatMap((v,i)=>v==null?[i]:[]);
  if(!holes.length){yield roles.slice();return}
  const available=[...inks].filter(c=>!roles.includes(c));
  if(available.length<holes.length)return;
  for(const fill of allocations(holes.map(()=>available),available)){
    const complete=roles.slice();
    holes.forEach((i,j)=>complete[i]=fill[j]);
    yield complete;
  }
}

function* placements({board,inks,ground},v,scale){
  const w=board[0].length,h=board.length;
  const {width,height,pixels,glyph}=v;
  if(glyph.slots.length>inks.size)return;
  const mask=[];
  for(const [j,i]of pixels)for(let y=0;y<scale;y++)for(let x=0;x<scale;x++)
    mask.push([j%width*scale+x,Math.floor(j/width)*scale+y,i]);
  for(let y=0;y<=h-height*scale;y++)for(let x=0;x<=w-width*scale;x++){
    const bindings=Array(glyph.slots.length).fill(null);
    let visible=0,fit=true;
    for(const [u,z,i]of mask){
      const c=board[y+z][x+u];
      if(c===ground){fit=false;break}
      if(!inks.has(c))continue;
      visible++;
      if(bindings[i]===c)continue;
      if(bindings[i]!=null||bindings.includes(c)){fit=false;break}
      bindings[i]=c;
    }
    if(!fit)continue;
    if(!visible){
      yield {concealed:true,cells:mask.map(([u,z])=>(y+z)*w+x+u)};
      continue;
    }
    for(const roles of assignments(bindings,inks)){
      const points=mask.map(([u,z,i])=>[x+u,y+z,roles[i]]);
      const mark={l:x,u:y,r:x+scale*width-1,b:y+scale*height-1,form:glyph.shape,roles,points};
      const cells=points.map(([a,b])=>b*w+a);
      yield {mark,cells};
    }
  }
}

export function readPhrase(surface,alphabet,{scales=[1],limit=256,budget=16384,assumeVisible=false}={}){
  const {board,inks,ground}=surface;
  const w=board[0]?.length,h=board.length;
  if(!w||board.some(r=>r.length!==w)||inks.has(ground)||inks.has(null)||
     !scales.every(k=>Number.isSafeInteger(k)&&k>0)||
     ![budget,limit].every(k=>Number.isSafeInteger(k)&&k>=0))throw Error('Invalid reading surface');
  const cells=new Map(),hidden=[];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const c=board[y][x];
    if(inks.has(c))cells.set(y*w+x,[]);
    else if(c!==ground)hidden.push(y*w+x);
  }
  const letters=new Map(alphabet.map(g=>[g.shape,g]));
  const busy=new Set(),stack=[],readings=[],concealed=[],possible=new Set();
  let steps=0,truncated=false;
  const bump=()=>{if(++steps>budget)truncated=true;return truncated};
  if(!cells.size&&!hidden.length)return {status:'empty',readings:[],steps};
  for(const glyph of letters.values()){
    const v=stencil(glyph);
    for(const scale of new Set(scales)){
      if(v.width*scale>w||v.height*scale>h)continue;
      steps+=(w-v.width*scale+1)*(h-v.height*scale+1);
      if(steps>budget)return {status:'limit',readings:[],steps};
      for(const p of placements(surface,v,scale)){
        if(bump())return {status:'limit',readings:[],steps};
        if(p.concealed){if(!assumeVisible)concealed.push(p)}
        else for(const k of p.cells)cells.get(k)?.push(p);
      }
    }
  }
  // Resolve the most constrained visible location first. Disjoint
  // foreground permits a neighbouring letter in an empty corner.
  const order=[...cells.keys()].sort((a,b)=>cells.get(a).length-cells.get(b).length);
  function visit(){
    if(bump())return;
    if(stack.length>256){truncated=true;return}
    const k=order.find(j=>!busy.has(j));
    if(k==null){
      if(readings.length>=limit){truncated=true;return}
      for(const p of concealed)if(!p.cells.some(k=>busy.has(k)))possible.add(p);
      const marks=stack.slice().sort((a,b)=>a.l-b.l||a.u-b.u);
      const assumed=new Map(marks.flatMap(t=>t.points.map(([x,y,c])=>[y*w+x,c])));
      readings.push({marks,missing:hidden.map(i=>[i%w,Math.floor(i/w),assumed.get(i)??ground])});
      return;
    }
    for(const p of cells.get(k)){
      if(bump())return;
      if(p.cells.some(i=>busy.has(i)))continue;
      for(const i of p.cells)busy.add(i);
      stack.push(p.mark);
      visit();
      stack.pop();
      for(const i of p.cells)busy.delete(i);
      if(truncated)return;
    }
  }
  visit();
  if(truncated)return {status:'limit',readings:[],steps};
  if(possible.size){
    const support=new Map();
    for(const p of possible)for(const k of p.cells)support.set(k,1+(support.get(k)??0));
    const [i,count]=[...support].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0];
    return {status:'concealed',readings:[],steps,
      question:{x:i%w,y:Math.floor(i/w),support:count,possible:possible.size}};
  }
  if(!cells.size)return {status:'empty',readings:[],steps};
  return {status:readings.length?'read':'unknown',readings,steps};
}

// Group competing segmentations by the consequence they predict. A
// measurement that separates drawings but cannot change the forecast
// has no decision value. Unsupported hypotheses can never vote a tie.
export function interpretPhrase(analysis,evaluate){
  const choices=analysis.readings.map(({marks,missing})=>({missing,value:evaluate(marks)}));
  const n=choices.length;
  if(!n)return {status:analysis.status,question:analysis.question};
  if(choices.some(q=>q.value==null))return {status:'unmeasured'};
  const ids=choices.map(t=>JSON.stringify(t.value));
  const alternatives=new Set(ids).size;
  if(alternatives===1)return {status:'determined',value:choices[0].value};
  const distinct=[];
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(ids[i]!==ids[j])distinct.push([i,j]);
  const questions=choices[0].missing.flatMap(([x,y],k)=>{
    const support=distinct.filter(([i,j])=>choices[i].missing[k][2]!==choices[j].missing[k][2]).length;
    return support?[{x,y,support,pairs:distinct.length}]:[];
  });
  questions.sort((a,b)=>b.support-a.support);
  return {status:'ambiguous',alternatives,question:questions[0]};
}
