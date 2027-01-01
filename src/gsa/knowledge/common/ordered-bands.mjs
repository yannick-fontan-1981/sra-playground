// Public rows and columns of anonymous repeated signs. A mobile outline
// around an end cell supplies an estimate of pitch and reading direction.
// Other surfaces must preserve the stencil of every sign after recolouring.
const seq=n=>Array.from({length:n},(_,i)=>i);
const read=(s,[x,y])=>s.rows[y]?.[x];
const across=(p,d,u,v)=>[p[0]+d[0]*u-d[1]*v,p[1]+d[1]*u+d[0]*v];
function border(s,p,d,r,g){
  if(!g.spend('comparisons',8*r+4))return;
  const values=new Set();
  for(let t=1-r;t<r;t++)for(const h of [-r,r]){
    values.add(read(s,across(p,d,t,h)));values.add(read(s,across(p,d,h,t)));
  }
  return values.size===1?values.values().next().value:undefined;
}

// Keep only the interior pattern, independent of its current foreground
// and ground. A plain interior can terminate a band but cannot be a sign.
export function inspectGlyph(s,p,d,r,g){
  const h=r-1;
  const paper=border(s,p,d,h,g);
  if(paper===undefined||!g.spend('inspected',(2*h+1)**2))return;
  const rows=[];
  let mark;
  for(let j=1-h;j<h;j++){
    let bits='';
    for(let i=1-h;i<h;i++){
      const v=read(s,across(p,d,i,j));
      if(v===undefined||v!==paper&&mark!==undefined&&mark!==v)return;
      bits+=v===paper?'0':'1';
      if(v!==paper)mark=v;
    }
    rows.push(bits);
  }
  return {paper,mark,key:mark===undefined?null:rows.join('/')};
}
function outlined(s,u,g){
  const dx=u.r-u.x,dy=u.s-u.y;
  if(dx===dy||Math.min(dx,dy)<8||dx%2||dy%2||u.area!==2*(dx+dy))return;
  if(!g.spend('inspected',2*(dx+dy+2)))return;
  for(let i=u.x;i<=u.r;i++)if(s.rows[u.y][i]!==u.color||s.rows[u.s][i]!==u.color)return;
  for(let j=u.y;j<=u.s;j++)if(s.rows[j][u.x]!==u.color||s.rows[j][u.r]!==u.color)return;
  const d=dx>dy?[1,0]:[0,1];
  const h=Math.min(dx,dy)/2;
  const p=[u.x+h,u.y+h];
  const room=Math.max(dx,dy)-2*h;
  const candidates=[];
  for(const sign of [1,-1]){
    const first=sign>0?p:across(p,d,room,0),direction=d.map(x=>x*sign);
    pitches:for(let r=3;r<h;r++){
      if(room%(2*r))continue;
      const n=1+room/(2*r);
      const cursor=border(s,first,direction,r,g);
      if(cursor===undefined)continue;
      const source=[];
      let trailing=false,plain;
      for(const index of seq(n)){
        const at=across(first,direction,index*2*r,0),glyph=inspectGlyph(s,at,direction,r,g);
        if(!glyph||glyph.paper===cursor||index&&glyph.paper!==plain||
          trailing&&glyph.key)continue pitches;
        if(!index)plain=glyph.paper;
        if(!glyph.key){trailing=true;continue}
        source.push({at,key:glyph.key});
      }
      if(source.length>=2&&source[0].at.join()===first.join())
        candidates.push({source,d:direction,r,plain});
    }
  }
  if(candidates.length===1)return candidates[0];
}

export function readBands(s,strips,g){
  const positions=[];
  for(const {source,d,r,plain}of strips){
    let t=0;
    for(const [i,{at,key}]of source.entries()){
      const glyph=inspectGlyph(s,at,d,r,g);
      if(!glyph||glyph.key!==key)return;
      if(glyph.paper!==plain){
        if(i!==t)return;
        t++;
      }
    }
    if(t<source.length){
      const cursor=border(s,source[t].at,d,r,g);
      if(cursor===undefined||cursor===plain)return;
    }
    positions.push(t);
  }
  return positions;
}

export function recognizeBands(s,menu,g){
  const cmds=menu.filter(k=>Number.isInteger(k)&&k>0&&k<6);
  if(cmds.length<2||!g.spend('inspected',s.all.length))return;
  const strips=[];
  for(const u of s.all){
    const a=outlined(s,u,g);
    if(!a)continue;
    if(!g.spend('formed',a.source.length,1))return;
    strips.push(a);
  }
  if(!strips.length||g.stats.cuts.length)return;
  const marks=strips.flatMap(t=>t.source.map(v=>v.key));
  const signs=[...new Set(marks)];
  if(signs.length<2||signs.length>cmds.length||!g.spend('links',marks.length*signs.length))return;
  const words=strips.map(t=>t.source.map(v=>signs.indexOf(v.key)));
  const positions=readBands(s,strips,g);
  if(!positions||positions.some(Boolean)||g.stats.cuts.length)return;
  return {cmds,strips,signs,words,positions};
}
