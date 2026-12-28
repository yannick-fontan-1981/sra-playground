// Active prefixes are positions in a product of finite words. Before
// seeing an interference, seek a plan robust even to interruption.
// A conflict can then discriminate retention from loss of the prefix.
import {framed} from './ribbons.mjs';
import {inside,taxicab} from './scene.mjs';
import {componentWords} from './glyphs.mjs';
import {injections} from './permutation.mjs';

export function phrases(s){
  const out=[];
  for(const t of s.all){
    const k=framed(s,t);if(!k||k.blank!=null||t.a===t.b)continue;
    const all=componentWords(s,k.box);
    const items=all.filter(u=>!all.some(v=>inside(v.bbox,u.bbox)));
    const pairs=items.flatMap(u=>all.filter(v=>inside(u.bbox,v.bbox)&&taxicab(u.p,v.p)<=u.scale).map(v=>[u,v]));
    if(items.length<2||pairs.length!==1)continue;
    const [cue,outline]=pairs[0],d=+(t.b>t.a);
    if(!items.every(u=>Math.abs(u.p[1-d]-cue.p[1-d])<=u.scale))continue;
    items.sort((u,v)=>u.p[d]-v.p[d]);
    if(items.at(-1)===cue)items.reverse();
    if(items[0]!==cue)continue;
    const spaces=items.slice(1).map((a,i)=>Math.abs(a.p[d]-items[i].p[d]));
    if(Math.max(...spaces)-Math.min(...spaces)>cue.scale)continue;
    // A putative cursor must be transportable to each member of
    // the series. Alignment alone cannot establish a common role.
    const reachable=items.every(u=>{
      const shifted=outline.bbox.map((x,k)=>x+u.p[k%2]-cue.p[k%2]);
      return inside(shifted,t.bbox)&&inside(u.bbox,shifted)&&
        items.every(v=>u===v||!inside(v.bbox,shifted));
    });
    if(!reachable)continue;
    const marker=outline.members.flatMap(i=>{const o=s.all[i];return o.mask.map(([x,y])=>[x+o.x-cue.p[0],y+o.y-cue.p[1]])});
    out.push({items,marker,ink:outline.ink,box:t.bbox,word:items.map(t=>t.orbit)});
  }
  return out.filter(a=>!out.some(b=>inside(b.box,a.box)));
}
export function completed(s,g){
  const {items,marker,ink}=g;
  const focus=items.flatMap((t,i)=>marker.every(([x,y])=>s.rows[t.p[1]+y]?.[t.p[0]+x]===ink)?[i]:[]);
  if(focus.length)return focus.length===1?focus[0]:undefined;
  // An absent cursor can also mean that the whole group vanished.
  // Require the word to remain readable in its changed appearance.
  for(const t of items){
    const [x,y,r,b]=t.bbox,values=new Map();
    if(!t.tokens)return;
    for(let j=y;j<=b;j++)for(let i=x;i<=r;i++){
      const z=Math.floor((j-y)/t.scale)*t.a+Math.floor((i-x)/t.scale);
      const mark=t.tokens[z]>=0,v=s.rows[j][i];
      if(values.has(mark)&&values.get(mark)!==v)return;
      values.set(mark,v);
    }
    if(values.size!==2||values.get(true)===t.ink||values.get(true)===values.get(false))return;
  }
  return items.length;
}
export function advance(words,Q,v,interrupt=true){
  const applies=words.some((w,i)=>w[Q[i]]===v);
  return words.map((w,i)=>Q[i]===w.length?Q[i]:w[Q[i]]===v?Q[i]+1:applies&&interrupt?0:Q[i]);
}
export function finish(words,Q,interrupt=true,left=Infinity,limit=20000){
  const open=[{at:Q,path:[]}],seen=new Set([String(Q)]);
  for(const {at,path} of open){
    if(at.every((n,i)=>n===words[i].length))return path;
    if(path.length>=left||seen.size>=limit)continue;
    const alphabet=new Set(words.map((w,i)=>w[at[i]]).filter(x=>x!=null));
    for(const x of alphabet){
      const next=advance(words,at,x,interrupt),id=String(next);
      if(seen.has(id))continue;
      seen.add(id);open.push({at:next,path:path.concat(x)});
    }
  }
}
// Infer a partial bijection. Retain a binding only when it explains
// a transition. Other assignments remain open, including untried
// actions that were forced by elimination on the current alphabet.
export function assignments(alphabet,moves,required,bindings,failed){
  if(alphabet.length>moves.length)return [];
  const candidates=alphabet.map(sym=>moves.filter(d=>
    (!bindings.has(sym)||bindings.get(sym).d===d)&&!failed.get(sym)?.has(d)));
  const i=alphabet.indexOf(required);
  if(i<0||new Set(moves).size!==moves.length)return [];
  const fit=injections(candidates.map(row=>moves.map(d=>row.includes(d)?0:Infinity)));
  return fit?moves.filter((_,j)=>Number.isFinite(fit.extra[i][j])):[];
}
