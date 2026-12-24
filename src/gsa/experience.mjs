// Structural experiences available before a return. The portable description
// contains neither a literal colour, a position, a direction, nor a command.
// A live observation retains the pixel mask solely for testing predictions.
export const properties = ['palette','crowding','dominance','repeats','thin','density',
  'area','extent','multiplicity','contrast','boundary','surround','rarity','interior','centre'];
const bin = (n,...cuts) => cuts.reduce((s,k)=>s+Number(n>=k),0);
const menu = (refs) => [
  +refs.some(a=>/^ACTION[1-4]$/.test(a)), +refs.includes('ACTION5'), +refs.includes('ACTION6'),
].join('');
const kinds = {ACTION5:'pulse', ACTION6:'point', ACTION7:'undo'};
export function actionFamily(c) {
  return kinds[c.action_ref] ?? 'axis';
}

export function describe(rows,refs) {
  const width=rows[0].length,height=rows.length,size=width*height;
  const seen=new Int32Array(size).fill(-1), pieces=[], counts=new Map(), groups=new Map();
  const here=i=>rows[Math.floor(i/width)][i%width];
  for(let start=0;start<size;start++) {
    if(seen[start]>=0)continue;
    const ink=here(start), id=pieces.length, pixels=[start], border=new Set();
    let x0=width,y0=height,x1=-1,y1=-1;
    seen[start]=id;
    for(let j=0;j<pixels.length;j++) {
      const i=pixels[j],x=i%width,y=Math.floor(i/width);
      x0=Math.min(x0,x); x1=Math.max(x1,x); y0=Math.min(y0,y); y1=Math.max(y1,y);
      for (const k of [x>0?i-1:-1,x+1<width?i+1:-1,y>0?i-width:-1,y+1<height?i+width:-1]) {
        if(k<0)continue;
        if(here(k)!==ink){border.add(here(k));continue;}
        if(seen[k]===-1){seen[k]=id;pixels.push(k);}
      }
    }
    const w=x1-x0+1,h=y1-y0+1, n=pixels.length;
    const shape=[Math.min(w,h),Math.max(w,h),n].join('/');
    const touches=+(x0===0) + +(x1===width-1) + +(y0===0) + +(y1===height-1);
    pieces.push({ink,pixels,n,w,h,x0,x1,y0,y1,touches,shape,border});
    counts.set(ink,(counts.get(ink)??0)+n);
    groups.set(shape,(groups.get(shape)??0)+1);
  }
  const peak=Math.max(...counts.values());
  const fields=[
    bin(counts.size,4,7,11),bin(pieces.length,8,24,64,128),
    bin(peak/size,.25,.5,.75,.9),bin(groups.size/pieces.length,.1,.33,.67),
    bin(pieces.filter(p=>Math.max(p.w,p.h)>=4*Math.min(p.w,p.h)).length/pieces.length,.1,.4),
    bin(pieces.filter(p=>p.w*p.h===p.n).length/pieces.length,.25,.5,.8,1),
  ];
  const options=menu(refs);
  function sample(c) {
    const kind=actionFamily(c);
    const x=c.data?.x, y=c.data?.y;
    const hit=kind==='point'?pieces[seen[y*width+x]]:undefined;
    if(kind==='point'&&(!hit||x<0||x>=width||y<0||y>=height))throw Error('Not a visible contact');
    const vector=fields.slice();
    if(hit) {
      const {ink,n,w,h,shape,border,touches,x0,x1,y0,y1}=hit;
      const ratio=counts.get(ink)/size;
      vector.push(bin(n/size,.001,.005,.025,.125,.5),bin(Math.max(w,h)/Math.min(w,h),1.2,2,5),
        bin(groups.get(shape),2,4,10),bin(n/(w*h),.25,.6,.9,1),Math.min(touches,2),
        bin(border.size,2,4,7),bin(ratio,.01,.05,.25,.5),bin(n/counts.get(ink),.1,.5,.9,1),
        bin(Math.max(Math.abs(x0+x1-2*x)/w,Math.abs(y0+y1-2*y)/h),.25,.6));
    }
    return {signature:{kind,options,vector},hit};
  }
  return {width,height,sample};
}

export function verdict(before,after,hit) {
  let edit=false,contact=false,remote=false;
  const w=before[0].length;
  if(before.length!==after.length || w!==after[0].length)return;
  const mask=hit?new Set(hit.pixels):undefined;
  for(let y=0;y<before.length;y++)for(let x=0;x<w;x++){
    if(before[y][x]===after[y][x])continue;
    edit=true;
    if(!hit)return {edit};
    if(mask.has(y*w+x))contact=true;
    // Outside the bounding box excludes a recoloured hole in a ring.
    if(x<hit.x0||x>hit.x1||y<hit.y0||y>hit.y1)remote=true;
  }
  return hit?{edit,contact,remote}:{edit};
}

// Source sampling is independent of the solver and all its learned priors.
// Vary the type of gesture and the visible kind of target before repeating.
export function sampleInput(inputs,scene,history) {
  let best,rank;
  const frequencies = new Map();
  for(const e of history) for(const k of [e.kind,e.type,e.point])
    frequencies.set(k,1+(frequencies.get(k)??0));
  for(const command of inputs) {
    const {signature,hit}=scene.sample(command);
    const kind=signature.kind;
    const type=JSON.stringify(signature);
    const point=JSON.stringify(command);
    const cost=[kind,type,point].map(k=>frequencies.get(k)??0);
    const score=cost[0]*10000+cost[1]*100+cost[2];
    if(best&&rank<=score)continue;
    rank=score;
    best={command,signature,hit,key:{kind,type,point}};
  }
  return best;
}
