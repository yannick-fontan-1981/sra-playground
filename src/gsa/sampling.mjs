// Infer a lattice shared by observers. A prior describes usual raster
// extents, not the physical scale, palette or an intervention. Rejection
// is lossless: ambiguity or a single inconsistent pixel precludes merging.
function extent(rows){
  const width=rows[0]?.length,height=rows.length;
  if(!width||!rows.every(r=>r.length===width))throw Error('Invalid raster');
  return {width,height};
}
export function commonExtents(samples){
  const groups=new Map();
  for(const {family,width,height}of samples){
    if(![width,height].every(k=>Number.isSafeInteger(k)&&k>0)||family==null)
      throw Error('Unknown sampling evidence');
    const key=width+'/'+height;
    const item=groups.get(key)??{width,height,observed:new Set()};
    item.observed.add(family);
    groups.set(key,item);
  }
  return [...groups.values()].filter(t=>t.observed.size>1)
    .map(({width,height})=>({width,height})).sort((a,b)=>a.width-b.width||a.height-b.height);
}

function partition(n,size){
  if(n<size)return;
  // Inverse image of one cell under floor(i*size/n). Some intervals
  // have one extra sample when the enlargement is non-integral.
  const edges=Array.from({length:size+1},(_,i)=>Math.ceil(i*n/size));
  return {edges,center:i=>{
    if(!Number.isSafeInteger(i)||i<0||i>=size)throw Error('Point outside the inferred lattice');
    return Math.floor((edges[i]+edges[i+1]-1)/2);
  }};
}
function decode(rows,from,to){
  const {width,height}=to;
  const x=partition(from.width,width),y=partition(from.height,height);
  if(!x||!y)return;
  const normalized=[];
  for(let j=0;j<height;j++){
    const row=[];
    for(let i=0;i<width;i++){
      const value=rows[y.edges[j]][x.edges[i]];
      for(let q=y.edges[j];q<y.edges[j+1];q++)for(let p=x.edges[i];p<x.edges[i+1];p++)
        if(rows[q][p]!==value)return;
      row.push(value);
    }
    normalized.push(row);
  }
  return {rows:normalized,from,to,point:p=>({...p,x:x.center(p.x),y:y.center(p.y)})};
}
export function inferLattice(rows,samples){
  const from=extent(rows);
  const matches=[];
  for(const to of samples){
    if(![to.width,to.height].every(k=>Number.isSafeInteger(k)&&k>0))throw Error('Invalid prior');
    if(from.width===to.width&&from.height===to.height)
      return {rows,from,to:from,point:p=>p};
    const answer=decode(rows,from,to);
    if(answer)matches.push(answer);
  }
  if(matches.length===1)return matches[0];
  return {rows,from,to:from,point:p=>p,unresolved:matches.length?'ambiguous':'inconsistent'};
}
// Keep the inverse map only for the observation on which each command
// was based. Even a new frame in the same scene can change scale.
export function receptor(samples,record=()=>{}){
  let current;
  return {
    read(board){
      if(current)throw Error('Unconsumed observation');
      current=inferLattice(board.frame,samples);
      const {rows,from,to,unresolved}=current;
      record({from,to,...(unresolved?{unresolved}:{})},board.frame,rows);
      return {...board,frame:rows};
    },
    send(req){
      if(!current)throw Error('No pending observation');
      const {point}=current;
      current=undefined;
      return req.actionId===6?{...req,data:point(req.data)}:req;
    },
  };
}
