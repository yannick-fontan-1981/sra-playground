import { orientations } from './visual-axes.mjs';

// A directed connector has a central shaft, a crossbar and two
// diagonals on the receiving side. The opposite direction is its mirror.
function connectors(rows,r){
  const levels=new Map(),s=2*r+1;
  for(let y=r;y+r<rows.length;y++){
    const row=rows[y],ports=[];
    for(let x=r;x+r<row.length;x++){
      const c=row[x];
      if(row[x-r]!==c||row[x+r]!==c)continue;
      let full=true;
      for(let i=1;i<=r;i++)if(row[x-i]!==c||row[x+i]!==c){full=false;break}
      if(!full)continue;
      for(const dir of [1,-1]){
        let fits=true;
        for(let i=1;i<=r;i++){
          const above=rows[y-dir*i],below=rows[y+dir*i];
          if(above[x]!==c||above[x-i]===c||above[x+i]===c||
            below[x]===c||below[x-i]!==c||below[x+i]!==c){fits=false;break}
        }
        if(fits)ports.push({x,dir,c});
      }
    }
    if(ports.length)levels.set(y,ports);
  }
  return [...levels].filter(([y])=>levels.has(y-2*s)||levels.has(y+2*s));
}

// A framed sign has three readings. Its frame, its writing and its
// inner shape are kept distinct, without assigning absolute ink names.
function badge(rows,x,y,r){
  const c=rows[y-r]?.[x];
  if(c==null)return;
  const m=[];
  let ink;
  for(let j=-r;j<=r;j++){
    const line=rows[y+j];
    let code='';
    for(let i=-r;i<=r;i++){
      const v=line?.[x+i];
      if(v==null)return;
      if(Math.max(Math.abs(i),Math.abs(j))===r){
        if(v!==c)return;
      }else{
        if(v!==c){ink??=v;if(v!==ink)return}
        code+=v!==c?'1':'0';
      }
    }
    if(code)m.push(code);
  }
  if(ink==null)return;
  return {c,ink,mask:m.join('/')};
}

function support(rows,y,x,r,background){
  const s=2*r+1;
  // Pair of outward markers on either side of the moving block.
  function tip(x,dir){
    const line=rows[y],c=line?.[x+dir*r];
    if(c==null||c===background)return;
    for(let i=0;i<=r;i++){
      const v=x+dir*(r-i);
      if(rows[y-i]?.[v]!==c||rows[y+i]?.[v]!==c)return;
      if(i&&(rows[y-i]?.[v+dir]===c||rows[y+i]?.[v+dir]===c))return;
    }
    return c;
  }
  const c=tip(x-s,-1);
  if(c==null)return;
  const cells=[];
  let end=x;
  for(;end<rows[0].length;end+=s){
    const tile=badge(rows,end,y,r);
    if(!tile)break;
    cells.push(tile);
  }
  if(!cells.length||tip(end,1)!==c)return;
  function path(q){
    const t=rows[y-1]?.[q];
    if(t==null||t===background)return false;
    for(let i=-r;i<=r;i++)if(rows[y-1][q+i]!==t||rows[y+1][q+i]!==t)return false;
    return true;
  }
  let lo=x,hi=x;
  while(path(lo-2*s))lo-=s;
  while(path(hi+(cells.length+1)*s))hi+=s;
  return {x,y,lo,hi,cells};
}

const blank=cell=>!cell.mask.includes('0');
const within=(track,x,step)=>track.lo<=x&&x<=track.hi+(track.size-1)*step&&
  (x-track.lo)%step===0;
function parse(rows,levels,r){
  const s=2*r+1;
  if(!levels.length||levels.some(([y],i)=>y!==levels[0][0]+2*i*s)||
    levels[0][0]<s+r||levels.at(-1)[0]+s+r>=rows.length)return;
  const y=levels[0][0]-s,carriers=[],links=[];
  const source=[];
  for(const {x,dir}of levels[0][1]){
    const item=badge(rows,x,y,r);
    if(dir<0||!item||blank(item))return;
    source.push({x,y,cells:[item],lo:x,hi:x});
  }
  const token=source[0].cells[0].c,paper=source[0].cells[0].ink;
  if(!source.every(({cells:[t]})=>t.c===token&&t.ink===paper))return;
  let n=0;
  function register(items,fixed=false){
    const group=[];
    for(const {x,y,lo,hi,cells}of items){
      const size=cells.length;
      group.push(carriers.length);
      carriers.push({y,lo,hi,size,first:n,fixed});
      n+=size;
    }
    return group;
  }
  let prev=register(source,true);
  const forms=new Set(source.map(a=>a.cells[0].mask));
  let neutral;
  for(const [h,arrows]of levels){
    const bodies=[];
    for(let x=s;x+s<rows[0].length;x++){
      const body=support(rows,h+s,x,r,paper);
      if(!body)continue;
      for(const tile of body.cells){
        if(blank(tile)){
          if(tile.ink!==paper||neutral!=null&&neutral!==tile.c)return;
          neutral=tile.c;
        }else forms.add(tile.mask);
      }
      bodies.push(body);
      x+=s*body.cells.length;
    }
    if(!bodies.length)return;
    const next=register(bodies);
    const matching=(group,x)=>group.filter(i=>within(carriers[i],x,s));
    for(const {x,dir}of arrows){
      const a=matching(prev,x),b=matching(next,x);
      if(a.length!==1||b.length!==1)return;
      const [from,to]=dir>0?[a[0],b[0]]:[b[0],a[0]];
      links.push({from,to,x});
    }
    prev=next;
  }
  if(neutral==null||neutral===token)return;
  return {carriers,links,paper,terminals:prev,neutral,token,forms:[...forms],s,n};
}

export function readTransport(rows){
  const candidates=[];
  for(const {local,basis}of orientations(rows)){
    for(let r=2;4*(2*r+1)<=local.length;r++){
      const levels=connectors(local,r);
      const scene=parse(local,levels,r);
      if(!scene)continue;
      const initial=readLoads(rows,{...scene,basis});
      if(!initial)continue;
      const goals=[];
      for(const i of scene.terminals){
        const t=scene.carriers[i];
        for(let k=t.first;k<t.first+t.size;k++){
          const shown=initial.marks[k];
          if(shown)goals.push({k,want:shown});
        }
      }
      if(!goals.length)continue;
      // Prefer a representation independent of handedness or palette.
      const key=JSON.stringify([scene.forms,scene.links,initial.state]);
      candidates.push({key,layout:{...scene,basis,goals}});
    }
  }
  candidates.sort((a,b)=>a.key<b.key?-1:a.key>b.key?1:0);
  return candidates[0]?.layout;
}

export function readLoads(rows,scene,{inFlight=false}={}){
  const {basis,carriers,s,n,neutral,token}=scene,r=(s-1)/2;
  const {local,point}=orientations(rows,basis).next().value;
  const x=[],slots=Array(n).fill(0),marks=slots.slice();
  const forms=scene.forms.slice();
  const form=tile=>{
    if(!forms.includes(tile.mask))forms.push(tile.mask);
    return forms.indexOf(tile.mask)+1;
  };
  for(const {lo,hi,y,first,size,fixed}of carriers){
    if(fixed){
      x.push(lo);
      const item=badge(local,lo,y,r);
      if(item){
        if(item.c!==token||blank(item))return;
        slots[first]=form(item);
      }
      continue;
    }
    let found;
    for(let i=lo;i<=hi;i+=s){
      const body=support(local,y,i,r,scene.paper);
      if(body&&body.cells.length===size){found=body;break}
    }
    if(!found)return;
    x.push(found.x);
    for(const [i,tile]of found.cells.entries()){
      if(blank(tile))continue;
      const v=form(tile);
      if(tile.c!==neutral)slots[first+i]=v;
      marks[first+i]=tile.c===neutral||tile.c===token?v:-1;
    }
  }
  const result={state:{x,slots},forms,marks,point};
  // In an intermediate observation the missing stock may be visible
  // on the connector itself. Read its glyph independently of the donor.
  if(inFlight)result.air=scene.links.flatMap(({from,to,x},id)=>{
    const y=(carriers[from].y+carriers[to].y)/2;
    const t=badge(local,x,y,r);
    return t&&t.c===token&&!blank(t)?[[id,form(t)]]:[];
  });
  return result;
}
