// Structural role binding on a public raster. Relations are rotation,
// translation and palette independent where the interface permits it.
export function panels(rows){
  const runs=[];
  for(let y=0;y<rows.length;y++){
    const row=rows[y];
    for(let x=0,end;x<row.length;x=end){
      end=x+1;while(row[end]===row[x])end++;
      if(end-x<9)continue;
      for(const a of runs)if(a.x===x&&a.end===end&&a.ink===row[x]&&y-a.y>=6){
        let ok=true;
        for(let j=a.y+1;j<y;j++)if(rows[j][x]!==a.ink||rows[j][end-1]!==a.ink||
          rows[j].slice(x,end).every(v=>v===a.ink)){ok=false;break}
        if(ok)a.bottom=y;
      }
      runs.push({x,end,y,ink:row[x]});
    }
  }
  return runs.filter(a=>a.bottom);
}

// An open chain can only be filled from its marked endpoint. The
// intersection of the two marginal totals constrains every choice jointly.
export function readChains(rows){
  for(const {x,y,end,bottom,ink} of panels(rows)){
    const span=end-x-1;
    if(span!==bottom-y||span<15)continue;
    for(let n=2;n<=8;n++){
      const pitch=span/n;
      if(!Number.isInteger(pitch)||pitch<5)continue;
      const at=(i,j)=>[x+Math.floor((i+.5)*pitch),y+Math.floor((j+.5)*pitch)];
      const cells=Array.from({length:n*n},(_,k)=>at(k%n,Math.floor(k/n)));
      const lines=Array.from({length:n-1},(_,i)=>(i+1)*pitch);
      if(!lines.every(d=>lines.every(b=>rows[y+d][x+b]===ink)))continue;
      const links=cells.map(()=>[]);
      const connect=(k,p)=>{links[k].push(p);links[p].push(k)};
      for(const [k,[u,v]] of cells.entries()){
        if(k%n&&rows[v][u-Math.floor(pitch/2)]!==ink)connect(k,k-1);
        if(k>=n&&rows[v-Math.floor(pitch/2)][u]!==ink)connect(k,k-n);
      }
      if(links.some(a=>a.length>2))continue;
      const components=[],seen=new Set();
      for(const k of links.keys()){
        if(seen.has(k)||links[k].length===2)continue;
        const line=[];
        let p=k;
        while(p!==undefined&&!seen.has(p)){
          seen.add(p);line.push(p);p=links[p].find(i=>!seen.has(i));
        }
        components.push(line);
      }
      if(seen.size!==n*n||components.length<2||components.every(a=>a.length===1))continue;
      // The path outline crosses a separator. Endpoint rings carry another ink.
      const tube=new Set([ink]);
      for(const [i,peers] of links.entries())for(const j of peers)if(j>i){
        const [u,v]=cells[i],[s,t]=cells[j];
        const cx=Math.round((u+s)/2),cy=Math.round((v+t)/2);
        for(let d=-2;d<=2;d++)tube.add(rows[cy+(s===u?0:d)][cx+(s===u?d:0)]);
      }
      const ring=k=>{
        const [u,v]=cells[k],freq=new Map();
        for(let d=-Math.floor((pitch-1)/2);d<=Math.floor((pitch-1)/2);d++)
          for(const c of [rows[v][u+d],rows[v+d][u]])if(!tube.has(c))freq.set(c,(freq.get(c)??0)+1);
        return [...freq].filter(([,a])=>a>=2).map(([c])=>c);
      };
      const heads=components.flatMap(a=>[...new Set([a[0],a.at(-1)])].flatMap(ring));
      const head=heads.find(c=>components.every(a=>Number(ring(a[0]).includes(c))+
        Number(a.length>1&&ring(a.at(-1)).includes(c))===1));
      if(head===undefined)continue;
      const chains=components.map(a=>ring(a[0]).includes(head)?a:a.reverse());
      // Count separated ticks, not pigment area. Zero can have its own glyph.
      const exterior=rows[0][0],marks=new Set();
      const rays=cells.slice(0,n).map(([u])=>rows.slice(0,y).map(r=>r[u]))
        .concat(cells.filter((_,k)=>k%n===0).map(([,v])=>rows[v].slice(0,x)));
      for(const ray of rays)for(const c of ray)if(c!==exterior&&c!==ink)marks.add(c);
      for(const c of marks){
        const counts=rays.map(ray=>ray.filter((v,i)=>v===c&&ray[i-1]!==v).length);
        const cols=counts.slice(0,n),lines=counts.slice(n);
        const sum=a=>a.reduce((s,v)=>s+v,0);
        if(sum(cols)!==sum(lines)||!sum(cols)||counts.some(v=>v>n))continue;
        return {cells,chains,n,cols,lines,tick:c};
      }
    }
  }
}
export function solveChains({cells,chains,n,cols,lines}){
  const left=[...lines,...cols],sizes=[];
  let answer,visits=0;
  function place(i){
    if(answer||++visits>40000)return;
    if(i===chains.length){
      if(left.every(v=>v===0))answer=sizes.flatMap((k,j)=>k?[{target:cells[chains[j][k-1]],prefix:chains[j].slice(0,k)}]:[]);
      return;
    }
    const line=chains[i],taken=[];
    for(let k=0;k<=line.length;k++){
      if(k){
        const p=line[k-1],a=Math.floor(p/n),b=n+p%n;
        if(!left[a]||!left[b])break;
        left[a]--;left[b]--;taken.push(a,b);
      }
      sizes[i]=k;place(i+1);
    }
    for(const v of taken)left[v]++;
  }
  place(0);
  return answer;
}

// Read equal-pitch strings inside closed frames. A contour identifies the
// current symbol, independently of its ink. No glyph dictionary is supplied.
export function readWords(rows){
  const words=[];
  for(const r of panels(rows)){
    const {x,y,end,bottom}=r,w=end-x,h=bottom-y+1;
    if(w<2*h||!(h%2))continue;
    const cy=(y+bottom)/2,bg=rows[y+1][x+1];
    const spans=[];
    for(let u=x+1;u<end-1;u++){
      if(!rows.slice(y+1,bottom).some(line=>line[u]!==bg))continue;
      if(spans.at(-1)?.[1]===u-1)spans.at(-1)[1]=u;else spans.push([u,u]);
    }
    if(spans.length<2||spans.length>12)continue;
    const centers=spans.map(([l,a])=>(l+a)/2),pitch=centers[1]-centers[0];
    if(pitch<4||centers.some((v,i)=>!Number.isInteger(v)||v!==centers[0]+pitch*i))continue;
    const width=spans[1][1]-spans[1][0]+1;
    const radius=(width-1)/2;
    if(!(width%2)||width>=pitch||spans[0][1]-spans[0][0]+1<=width)continue;
    const outline=rows[cy][spans[0][0]];
    const offset=centers[0]-spans[0][0];
    if(outline===bg||rows[cy-offset]?.[centers[0]]!==outline)continue;
    const symbols=centers.map(cx=>rows.slice(cy-radius,cy+radius+1)
      .map(line=>line.slice(cx-radius,cx+radius+1).map(p=>Number(p!==bg)).join('')).join('/'));
    if(symbols.some(s=>!s.includes('1')))continue;
    if(!words.some(v=>v.cy===cy))words.push({centers,cy,offset,outline,symbols});
  }
  return words;
}
export const focus=(rows,w)=>{
  const i=w.centers.findIndex(x=>rows[w.cy-w.offset][x]===w.outline&&rows[w.cy+w.offset][x]===w.outline);
  return i<0?w.symbols.length:i;
};
export function wordStep(words,state,symbol,revoke){
  const accepts=words.map((w,i)=>w.symbols[state[i]]===symbol);
  return state.map((p,i)=>accepts[i]?p+1:revoke&&accepts.some(Boolean)&&p<words[i].symbols.length?0:p);
}
export function jointWord(words,state,revoke,budget){
  const seen=new Set([state.join()]),queue=[{state,via:[]}];
  for(const current of queue){
    const options=new Set(words.map((w,i)=>w.symbols[current.state[i]]).filter(Boolean));
    if(!options.size)return current.via;
    if(current.via.length>=budget||seen.size>12000)continue;
    for(const s of options){
      const pose=wordStep(words,current.state,s,revoke);
      if(seen.has(pose.join()))continue;
      seen.add(pose.join());queue.push({state:pose,via:[...current.via,s]});
    }
  }
}
// A perimeter can assign a different receiving surface to each population.
// Infer the lattice from the repeated holes in compact movable bodies.
// An object may touch a frame with the very same pigment. A corner
// sample then identifies neither thickness nor the end of a band.
// Recover a possible boundary from the whole run and keep the checks
// of both side walls, the opposing edge and the complete interior.
export function readEdges(rows,continuous=false){
  const width=rows[0].length,height=rows.length;
  const bands=[];
  for(let y=1;y<height-1;y++){
    for(let x=1,end;x<width-1;x=end){
      const c=rows[y][x];
      end=x+1;while(end<width&&rows[y][end]===c)end++;
      if(end-x<width/2||end===width)continue;
      if(rows[y+1][x]===c&&(!continuous||rows[y+1].slice(x,end).every(k=>k===c)))continue;
      bands.push({y,x,end,c});
    }
  }
  for(const a of bands)for(let bottom=a.y+10;bottom<height;bottom++){
    const {x,end}=a,y=a.y+1;
    const colors=[a.c,rows[bottom][x],rows[y][x-1],rows[y][end]];
    if(new Set(colors).size!==4||!rows[bottom].slice(x,end).every(v=>v===colors[1])||
      !rows.slice(y,bottom).every(line=>line[x-1]===colors[2]&&line[end]===colors[3]))continue;
    const sample=rows.slice(y,bottom).flatMap(line=>line.slice(x,end));
    const counts=new Map();
    for(const v of sample)counts.set(v,(counts.get(v)??0)+1);
    const bg=[...counts.keys()].sort((u,v)=>counts.get(v)-counts.get(u))[0];
    if(colors.includes(bg))continue;
    for(let pitch=3;pitch<=Math.min(bottom-y,end-x)/3;pitch++){
      if((bottom-y)%pitch||(end-x)%pitch)continue;
      const w=(end-x)/pitch,h=(bottom-y)/pitch,walls=new Set(),pieces=[];
      let good=true;
      for(let i=0;i<w*h;i++){
        const u=x+(i%w)*pitch,v=y+Math.floor(i/w)*pitch;
        const ink=rows[v][u],side=colors.indexOf(ink)+1;
        const fill=rows.slice(v,v+pitch).flatMap(r=>r.slice(u,u+pitch));
        const holes=fill.filter(q=>q!==ink);
        if(side){
          if(!holes.length||holes.length>pitch||fill.at(-1)!==ink)good=false;
          pieces.push({side,p:i,mark:holes[0]});
        }else if(ink!==bg)walls.add(i);
        else if(holes.length)good=false;
      }
      if(good&&new Set(pieces.map(m=>m.side)).size>=2)return {w,h,pitch,walls,pieces,x,y,bg,colors};
    }
  }
}
const beyond=({w,h},p,d)=>[false,p<w,p>=w*(h-1),p%w===0,p%w===w-1][d];
export const contact=(m,x)=>beyond(m,x.p,x.side);
export const places=pieces=>pieces.map(({side,p})=>side+'@'+p).sort().join('/');
export const settled=(m,s)=>s.hold&&s.pieces.every(x=>contact(m,x));
export function slide(m,s,command){
  const toggle=command===5,d=toggle?s.axis:command;
  if(!d)return;
  const axis=[0,-m.w,m.w,-1,1][d],hold=toggle?!s.hold:s.hold;
  const pieces=s.pieces.map(x=>({...x})).sort((a,b)=>Math.sign(axis)*(b.p-a.p));
  const taken=new Set(m.walls);
  for(const x of pieces)if(hold&&contact(m,x))taken.add(x.p);
  for(const x of pieces){
    if(hold&&contact(m,x))continue;
    while(!beyond(m,x.p,d)&&!taken.has(x.p+axis))x.p+=axis;
    taken.add(x.p);
  }
  return {pieces,axis:d,hold};
}
export function edgePlan(m,start,budget,toggle){
  const q=[{s:start,via:[]}],seen=new Set();
  for(const {s,via} of q){
    if(via.length>=budget||seen.size>35000)continue;
    for(let a=1;a<=(toggle?5:4);a++){
      const next=slide(m,s,a);
      if(!next)continue;
      const key=places(next.pieces)+':'+next.axis+':'+next.hold;
      if(seen.has(key))continue;
      if(settled(m,next))return [...via,a];
      seen.add(key);
      q.push({s:next,via:[...via,a]});
    }
  }
}