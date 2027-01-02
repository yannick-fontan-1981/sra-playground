// Two mutually constraining representations of a sequence, one flat
// and one carried in the field. Read their order toward the controls.
// A run of a single ink in the side strip alone does not establish
// the number of repeated tokens in it.
import {at,key,mode} from '../../factors/scene.mjs';
import {grids} from './affine-frames.mjs';
import {variants,align} from './inscribed-controls.mjs';
const ink=(s,[x,y])=>s.rows[y]?.[x];
const same=(a,b)=>a.length===b.length&&a.every((c,i)=>c===b[i]);
const unit=[[0,0],[1,0],[-1,0],[0,1],[0,-1]];

function border(s,{axis,across,base,height,background,out},board,g){
  const sizes=[s.w,s.h],width=sizes[axis];
  if(!g.spend('inspected',s.all.length+board.sites.length))return;
  const inside=board.sites.map(t=>t.p[axis]);
  const l=Math.min(...inside),r=Math.max(...inside);
  const walls=s.all.filter(t=>t.color===background&&[t.a,t.b][across]>sizes[across]/2&&
    (t.bbox[axis+2]<l||t.bbox[axis]>r));
  if(walls.length!==1)return;
  const wall=walls[0],left=wall.p[axis]<l;
  const start=left?0:width-1;
  const middle=Math.floor((start+wall.bbox[axis+(left?0:2)])/2);
  if(middle===start)return;
  const origin=at(base,out,-(height+1)/2);
  origin[axis]=middle;
  const strip=[],ticks=[];
  if(!g.spend('links',sizes[across]*2))return;
  for(let i=0;i<sizes[across];i++){
    const point=at(origin,out,-i);
    if(ink(s,point)==null)break;
    strip.push(point);
    const other=point.slice();
    other[axis]=start;
    if(ink(s,other)===background)ticks.push(i);
  }
  const bound=ticks.length>1&&ticks.every((v,i)=>v===ticks[0]+i*(ticks[1]-ticks[0]))?ticks.length:0;
  return {strip,bound};
}

function entries(s,strip,alphabet){
  const items=[];
  for(let i=0;i<strip.length;){
    const c=ink(s,strip[i]);
    let j=i+1;
    while(j<strip.length&&ink(s,strip[j])===c)j++;
    if(alphabet.has(c))items.push({c,at:strip[(i+j-1)>>1]});
    i=j;
  }
  return items;
}

function bases(s,{sites,alphabet,controls},g){
  const {contact,out,background}=controls;
  if(!g.spend('inspected',sites.length*6))return;
  const seen=[];
  for(const [site,{p}] of sites.entries()){
    const c=ink(s,at(p,out));
    if(c==null||c===background||alphabet.has(c))continue;
    const side=[1,-1].map(k=>ink(s,at(p,contact,k))).filter(v=>v!=null);
    if(!side.length||side.some(v=>v!==c)||[2,-2].some(k=>ink(s,at(p,contact,k))===c))continue;
    seen.push({c,site,p});
  }
  return seen;
}

function readWord(s,{alphabet,controls},p,g){
  const {contact,out}=controls,word=[];
  for(let i=1;i<=Math.max(s.w,s.h);i++){
    if(!g.spend('inspected',3))return;
    const q=at(p,out,-i),token=ink(s,at(q,out));
    const sides=[-1,1].map(k=>ink(s,at(q,contact,k))).filter(c=>c!=null);
    if(!alphabet.has(token)||!sides.length||sides.some(v=>v!==token))break;
    word.push(token);
  }
  return word;
}

function bind(s,board,controls,retained,g){
  const line=border(s,controls,board,g);
  if(!line||!g.spend('links',line.strip.length+board.sites.length*5+retained.length+controls.cards.length+controls.extras.length))return;
  const cards=[...controls.cards,...controls.extras];
  const alphabet=new Map(cards.map(t=>[t.color,t]));
  // Missing from the current interface can still be present on another
  // actor. Such a binding cannot supply a command.
  for(const t of retained)if(!alphabet.has(t.color)&&![controls.accent,controls.background].includes(t.color))
    alphabet.set(t.color,{...t,passive:true});
  const context={...board,controls,alphabet,...line,cards};
  const found=bases(s,context,g);
  if(!found||found.length<2||found.length>8)return;
  const own=found.filter(t=>t.c===controls.accent);
  if(own.length!==1)return;
  const actors=[own[0],...found.filter(t=>t!==own[0])];
  const words=actors.map(t=>readWord(s,context,t.p,g));
  if(words.some((w,i)=>!w||i>0&&!w.length))return;
  const visible=entries(s,line.strip,alphabet);
  if(!same(visible.map(t=>t.c),words[0]))return;
  const capacity=Math.max(line.bound,visible.length);
  if(!capacity||!cards.every(t=>ink(s,t.at)===t.color))return;
  const ground=board.sites.map(({p})=>{
    const c=ink(s,at(p,controls.contact,2));
    if(ink(s,at(p,controls.contact,-2))===c)return c;
  });
  const floor=mode(ground),start=ground[own[0].site];
  if(floor==null||start==null||start===floor||alphabet.has(start)||
    ground.filter(c=>c===floor).length<=ground.length/2)return;
  const danger=new Set(),edit=new Set();
  for(const [i,c]of ground.entries()){
    if(c===start)edit.add(i);
    else if(c!=null&&c!==floor&&c!==controls.background&&!alphabet.has(c)&&
      ink(s,board.sites[i].p)===c)danger.add(i);
  }
  return {...context,actors,words,capacity,danger,edit,
    state:{sites:actors.map(t=>t.site),sizes:words.map(w=>w.length),word:words[0]},visible};
}

export function readSequence(s,menu,g,retained=[]){
  if(!menu.includes(5)||!menu.includes(6)||!g.spend('inspected',s.kinds.size))return;
  const suitable=[...s.kinds.values()].filter(group=>group.length>=9);
  if(!suitable.length)return;
  const candidates=[];
  for(const marks of variants(s,g))for(const group of suitable){
    if(!g.spend('comparisons'))return;
    if(group[0].color!==marks.background)continue;
    for(const board of grids(group.map(t=>t.p),g)){
      if(board.sites.some(t=>ink(s,t.p)==null))continue;
      const controls=align(marks,board,g);
      if(!controls)continue;
      const x=bind(s,board,controls,retained,g);
      if(x)candidates.push(x);
    }
  }
  if(candidates.length===1)return candidates[0];
}

// A forecast is checked against the public body *and* the external
// inscription. Test only the top pigment at overlapping pixels.
export function verifySequence(s,x,state,g){
  const {sites,sizes,word}=state,{out}=x.controls;
  if(!s||sites[0]<0||!g.spend('comparisons',x.strip.length+sites.length*3+x.cards.length+
    sizes.reduce((n,u)=>n+5*(u+1),0)))return;
  const visible=entries(s,x.strip,x.alphabet);
  const editable=x.cards.every(t=>ink(s,t.at)===t.color);
  if(editable!==x.edit.has(sites[0])||!same(visible.map(t=>t.c),word.slice(0,sizes[0])))return;
  const footprints=bases(s,x,g);
  if(!footprints||footprints.some(t=>!sites.includes(t.site)))return;
  const depth=i=>x.sites[sites[i]].p.reduce((n,c,k)=>n+c*out[k],0);
  const pixels=new Map();
  const live=sites.flatMap((site,i)=>site<0?[]:[i]).sort((i,j)=>depth(i)-depth(j));
  for(const i of live){
    const p=x.sites[sites[i]].p;
    const symbols=[x.actors[i].c,...(i?x.words[i]:word).slice(0,sizes[i])];
    for(const [k,c] of symbols.entries())for(const v of unit){
      const q=at(at(p,out,-k),v);
      pixels.set(key(q),{q,c});
    }
  }
  if(!g.spend('comparisons',pixels.size))return;
  for(const {q,c}of pixels.values())if(ink(s,q)!=null&&ink(s,q)!==c)return;
  return {visible,editable,footprints:footprints.length,pixels:pixels.size};
}
