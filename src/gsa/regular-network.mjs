// Find repeated cells with complementary encodings. A variable body and
// a fixed mark may supply the attribute requested by variable marks on
// common ground. Rival pitches, offsets and editable motifs compete.
function sample(rows,x,y,s){
  const counts=new Map();
  const pixels=[];
  for(let j=0;j<s;j++)for(let i=0;i<s;i++){
    const c=rows[y+j][x+i];
    counts.set(c,(counts.get(c)??0)+1);
    pixels.push(c);
  }
  const [body,ink]=[...counts.keys()].sort((a,b)=>counts.get(b)-counts.get(a));
  const mask=counts.size===2&&counts.get(body)>counts.get(ink)?
    pixels.map((v,i)=>v===ink?i:'').filter(x=>x!=='').join('.'):undefined;
  return {body,ink,mask,n:counts.size,x,y};
}
const group=(m,key,value)=>{
  if(!m.has(key))m.set(key,[]);
  m.get(key).push(value);
};
export const adjacent=p=>[p+1,p-1,p+64,p-64];
function* interpretations(rows,s,x0,y0,complete){
  const cells=new Map(),byShape=new Map(),byType=new Map();
  let p=0;
  for(let y=y0;y+s<=rows.length;y+=s,p+=64){
    for(let x=x0,i=0;x+s<=rows[0].length;x+=s,i++){
      const a=sample(rows,x,y,s);
      a.p=p+i;
      cells.set(a.p,a);
      if(!a.mask)continue;
      group(byShape,a.mask,a);
      group(byType,[a.body,a.ink,a.mask].join(),a);
    }
  }
  for(const marked of byShape.values()){
    if(marked.length<2||new Set(marked.map(x=>x.body)).size<2||
      new Set(marked.map(x=>x.ink)).size!==1)continue;
    for(const goals of byShape.values()){
      if(goals.length<2||marked===goals||new Set(goals.map(x=>x.body)).size!==1||
        new Set(goals.map(x=>x.ink)).size<2)continue;
      const ground=goals[0].body;
      // A mark can have exactly the colour of its body. A contained site
      // surrounded by the same lattice licenses this completion.
      const ink=marked[0].ink;
      const masked=complete&&ink!==ground?[...cells.values()].filter(
        t=>t.n===1&&t.body===ink&&adjacent(t.p).every(p=>cells.has(p))):[];
      const sources=marked.concat(masked);
      if(sources.some(x=>x.body===ground))continue;
      const shared=goals.filter(g=>sources.some(a=>a.body===g.ink)).length;
      if(!shared)continue;
      const labels=new Map([...goals,...sources].map(q=>[q.p,q]));
      for(const editable of byType.values()){
        if(editable.length<labels.size||editable[0].body===ground||labels.has(editable[0].p))continue;
        const gates=new Set(editable.map(t=>t.p));
        const region=new Set([sources[0].p]);
        let exposed=false;
        for(const pos of region){
          for(const k of adjacent(pos)){
            const tile=cells.get(k);
            if(!tile){exposed=true;break}
            if(gates.has(k)||labels.has(k)||(tile.n===1&&tile.body===ground))region.add(k);
          }
          if(exposed)break;
        }
        if(exposed||[...labels.keys(),...gates].some(k=>!region.has(k)))continue;
        const floor=new Set([...region].filter(p=>!gates.has(p)));
        const score=(shared+labels.size)*s*s;
        yield {score,cells,s,ground,sources,goals,gates,floor,region};
      }
    }
  }
}
export function regularNetwork(rows,complete=true){
  const fields=[];
  const bound=Math.min(10,Math.floor(Math.min(rows.length,rows[0].length)/5));
  for(let s=3;s<=bound;s++){
    for(let y=0;y<s;y++)for(let x=0;x<s;x++)fields.push(...interpretations(rows,s,x,y,complete));
  }
  fields.sort((a,b)=>b.score-a.score);
  if(fields[0]&&fields[0].score!==fields[1]?.score)return fields[0];
}
