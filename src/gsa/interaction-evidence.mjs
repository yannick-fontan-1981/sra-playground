// Public evidence shared by offline induction and online inquiry. No identity,
// fixed palette, level number or absolute position in a learned predicate.
export const kind = id => id===6?'point':id===5?'operate':id===7?'undo':'move';
export function affordances(ids){
  const axes=ids.filter(x=>x>0&&x<5).length;
  return [axes>=4?'axes':axes?'line':'fixed',ids.includes(5)?'switch':'direct',
    ids.includes(6)?'pointer':'keys'].join('/');
}
export function actionRole(id,prev,at){
  const family=kind(id);
  if(!prev) return family;
  if(id===prev.id && (id!==6||prev.at===at))return 'repeat-'+family;
  if(family==='move' && kind(prev.id)==='move')return ((id-1)^1)===prev.id-1?'reverse':'turn';
  return family;
}
export function context(ids,prev){
  return affordances(ids)+'/'+(prev?kind(prev.id)+'/'+(prev.effect==='still'?'still':'changed'):'start');
}
const band=(n,a,b)=>n<=a?'small':n<=b?'medium':'large';
// Describe a proposed intervention before reading its consequence.
export function regions(grid) {
  const counts=new Map(),labels=new Int32Array(grid.length).fill(-1),parts=[];
  for(const v of grid) counts.set(v,(counts.get(v)||0)+1);
  for(let p=0;p<grid.length;p++){
    if(labels[p]>=0)continue;
    const index=parts.length,color=grid[p],q=[p];labels[p]=index;
    let x0=64,x1=0,y0=64,y1=0;
    for(const c of q){
      const x=c%64,y=c>>6;
      x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1);
      for(const n of [c-64,c+64,x?c-1:-1,x<63?c+1:-1]){
        if(labels[n]===-1&&grid[n]===color){labels[n]=index;q.push(n)}
      }
    }
    const width=x1-x0+1,height=y1-y0+1;
    const center=((y0+y1)>>1)*64+((x0+x1)>>1);
    const at=labels[center]===index?center:q[Math.floor(q.length/2)];
    const shape=width>2*height?'wide':height>2*width?'tall':q.length*4<width*height*3?'open':'compact';
    const amount=counts.get(color);
    const size=band(q.length,8,64), frequency=band(amount,48,400);
    const boundary=Math.min(x0,63-x1,y0,63-y1);
    const zone=boundary===0?'edge':boundary<8?'margin':'inside';
    const copies=amount===q.length?'unique':amount<=q.length*4?'few':'many';
    const tags=[shape,size,frequency,zone,copies];
    const features=tags.map((t,i)=>i+'-'+t);
    features.push(shape+'-'+zone,size+'-'+copies,frequency+'-'+zone);
    parts.push({at,features,area:q.length,color,zone});
  }
  const rim=new Set(parts.filter(p=>p.zone==='edge').map(p=>p.color));
  for(const p of parts){
    p.reference=p.zone==='inside'&&rim.has(p.color)&&p.features[2]==='2-small';
    p.features.push(p.reference?'edge-counterpart':'unbound');
  }
  return {parts,labels};
}
export function outcome(before,after,id,at,won){
  if(won)return 'credit';
  let changed=0,near=0,far=0,aligned=0;
  for(let p=0;p<before.length;p++){
    if(before[p]===after[p])continue;
    changed++;
    if(id===6){
      const d=Math.max(Math.abs(p%64-at%64),Math.abs((p>>6)-(at>>6)));
      if(d<=5)near++; if(d>=12)far++;
    }else if(id>=1&&id<=4){
      const axis=[0,-64,64,-1,1][id];
      for(let n=1;n<=8;n++){
        const q=p-n*axis;
        if(Math.abs(axis)===1&&(q>>6)!==(p>>6))break;
        if(before[q]===after[p]&&before[q]!==after[q]){aligned++;break}
      }
    }
  }
  if(!changed)return 'still';
  if(changed>before.length/3)return 'scene';
  if(id===6)return near?(far?'coupled':'local'):'remote';
  return aligned>=changed*.35?'aligned':'transformation';
}
export const expected=id=>id===6?'local':id===5?'transformation':id===7?'scene':'aligned';
export const rival=id=>id===6?'remote':id===5?'scene':id===7?'still':'transformation';
export const flatten=rows=>rows.map(row=>row.map(v=>v.toString(16)).join('')).join('');
export function mode(row,otherwise){
  return Object.keys(row??{}).sort((a,b)=>row[b]-row[a]||a.localeCompare(b,'en'))[0]??otherwise;
}
export function anticipate(memory,ctx,role,id){
  const key=ctx+'/'+role;
  return mode(memory.effects[key],mode(memory.effects[kind(id)],expected(id)));
}
export function featureScore(memory,ctx,part){
  const profile=memory.sites[ctx]??memory.sites['*'];
  if(!profile)return 0;
  return part.features.reduce((s,f)=>s+(profile[f]??0),0)/part.features.length;
}
