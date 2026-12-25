import {board,components} from './terrain-panel.mjs';
import {cut,figure,focused,shape,words} from './instruction-panel.mjs';

export const samePlace=(a,b)=>a.x===b.x&&a.y===b.y;
export const pose=s=>s?[s.x,s.y,s.n,s.d,s.ink]:null;
export const stamp=s=>pose(s)?.join();
const contains=(s,i,j)=>i>=s.x&&i<s.x+s.n&&j>=s.y&&j<s.y+s.n;
const test=(m,o)=>m.beams.map(t=>cut(o,t).flat().filter(c=>t.inks.includes(c)).length>=t.w);

function additions(m,g){
  // Find the additions with respect to the exposed field, independently
  // of which instruction should have produced them. A pad can disappear
  // completely beneath the actor, including inside the cut-out.
  const {field:f}=m;
  const inks=new Set([m.s.ink,m.goal.ink,...(m.pigments??[])]);
  const adds=[];
  for(let j=f.y;j<f.y+f.h;j++)for(let i=f.x;i<f.x+f.w;i++){
    const v=g[j][i];
    if(v!==m.under[j][i]&&inks.has(v))adds.push([i,j,v]);
  }
  return adds;
}
export function readBody(m,g,adds=additions(m,g)){
  const {field:f,pitch:p}=m;
  if(!adds.length)return;
  const [a,b,ink]=adds[0];
  if(adds.some(t=>t[2]!==ink))return;
  const hits=[];
  for(let n=p;n<=Math.min(f.w,f.h);n+=p){
    if(n*n<adds.length||n*n>2*(adds.length+p*p))continue;
    for(let x=f.x;x<=a&&x+n<=f.x+f.w;x+=p)for(let y=f.y;y<=b&&y+n<=f.y+f.h;y+=p){
      const z={x,y,n};
      if(!adds.every(([i,j])=>contains(z,i,j)))continue;
      for(let d=0;d<4;d++){
        let ok=true;
        for(let j=0;j<n&&ok;j++)for(let i=0;i<n;i++){
          const v=g[y+j][x+i],t=m.under[y+j][x+i];
          if(shape(n,d,i,j)?v!==ink:(v!==t&&!m.ground.includes(v))){ok=false;break}
        }
        if(ok)hits.push({...z,d,ink});
      }
    }
  }
  if(hits.length===1)return hits[0];
}
function sample(m,g){
  const v=cut(g,m.panel);
  const t=components(v).find(t=>t.ink!==m.panel.ink&&t.w===t.h);
  return t&&figure(v,t);
}
// The code is opaque. The same effect can have distinct spellings.
// Refuse a diagonal, composite or fractional change as an elementary rule.
export function difference(a,b,pitch){
  if(!a||!b)return;
  const dx=(b.x-a.x)/pitch,dy=(b.y-a.y)/pitch,dn=(b.n-a.n)/pitch,
    turn=(b.d-a.d+4)%4,ink=b.ink===a.ink?undefined:b.ink;
  if([dx,dy,dn,turn,ink!=null].filter(Boolean).length>1||
    ![dx,dy,dn].every(Number.isInteger))return;
  if(dx||dy)return {kind:'translate',dx,dy};
  if(dn)return {kind:'resize',dn};
  if(turn)return {kind:'turn',turn};
  if(ink!=null)return {kind:'paint',ink};
  return {kind:'wait'};
}
function uncover(m,frames){
  const {s,pitch:p}=m;
  if(s.n!==p||!m.pads.length||m.pads.some(t=>samePlace(t,s)))return;
  const box={...s,w:p,h:p};
  for(const frame of frames){
    const v=cut(frame,box),a=v[0][0],b=v[0][1];
    if(a===b||![a,b].includes(s.ink)||![a,b].some(t=>m.ground.includes(t)))continue;
    if(!v.every((r,j)=>r.every((t,i)=>t===((i+j)%2?b:a))))continue;
    for(let j=0;j<p;j++)m.under[s.y+j].splice(s.x,p,...v[j]);
    m.pads.push({x:s.x,y:s.y,uncovered:true});
    return;
  }
}
export function examine(m,film,example=false){
  const bank=example?m.examples:m.bank,read=example?sample:readBody;
  const frames=film.map(t=>board(m,t));
  if(!frames.length)return;
  const code=words(m,frames[0],bank);
  if(!example)uncover(m,frames);
  const series=[],times=[],columns=[],unclear=[],fragments=[];
  const start=read(m,frames[0]);
  for(const g of frames.slice(1)){
    const col=focused(m,g,bank);
    if(col<0)break;
    const adds=example?undefined:additions(m,g);
    const body=read(m,g,adds);
    if(!body&&adds?.length){unclear.push(col);fragments.push([col,adds])}
    columns.push(col);series.push(body);times.push(test(m,g));
  }
  if(columns.length!==bank.length||columns.some((c,i)=>c!==i))return;
  const pairs=series.map((s,i)=>({word:code[i],effect:difference(i?series[i-1]:start,s,m.pitch)}));
  return {start,series,code,pairs,columns,times,unclear,fragments};
}
export function induce(m,trace,source,real=false){
  if(!trace)return;
  const accepted=[];
  for(const {word,effect} of trace.pairs){
    if(!effect||word.includes('?'))continue;
    const old=m.book.get(word);
    // A legal displacement can be stopped by an obstacle in the arena.
    if(old?.effect&&real&&effect.kind==='wait'&&old.effect.kind!=='wait')continue;
    if(old?.effect&&JSON.stringify(old.effect)!==JSON.stringify(effect)){
      m.book.delete(word);
      (m.disputed??=new Set()).add(word);
    }
    if(m.disputed?.has(word))continue;
    if(effect.kind==='paint')(m.pigments??=new Set()).add(effect.ink);
    m.book.set(word,{effect,source,count:(old?.count??0)+1});
    accepted.push(word);
  }
  return accepted;
}
