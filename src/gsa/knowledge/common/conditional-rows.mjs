// Induce a finite relation for each family of interchangeable relays.
// The mark, arity and port ordering come from the current frame. Neither
// a row in the relation nor the code for a bit is given in the course.
const sum=a=>a.reduce((n,t)=>n+t,0);
const bits=(a,off)=>a.map(c=>Number(c!==off));
const widths=t=>[t.r-t.u+1,t.s-t.v+1];
const distinct=a=>new Set(a).size;
const fingerprint=(t,patch,k)=>[...widths(t),t.ends.length,
  ...patch.map((p,i)=>i===k?'*':p)].join('/');
const put=(m,k,v)=>{
  if(m.has(k)&&m.get(k)!==v)return false;
  m.set(k,v);return true;
};

// Seek a readable slot. Its code must explain every measured terminal
// on its own lineage and the rest of the stamp must have stayed fixed.
function slot(l,records,j,g){
  const [w,h]=widths(l.middle[0]);
  const n=l.send.length,m=l.middle.length;
  const codes=new Map(),inks=new Set();
  let exposed=0;
  for(const obs of records){
    if(!g.spend('comparisons',m*w*h+l.show.length))return;
    const values=obs.patches.map(p=>p[j]);
    if(obs.patches.some((patch,i)=>patch.some((c,k)=>j!==k&&c!==records[0].patches[i][k])))return;
    for(const c of values)inks.add(c);
    if(inks.size>2||inks.has(l.paper))return;
    for(const [k,d]of l.show.entries()){
      const [i]=l.parents[k+m],bit=+(obs.ends[k]!==l.off);
      if(i<n){if(+(obs.source[i]!==l.off)!==bit)return;continue}
      if(!put(codes,values[i-n],bit))return;
      exposed++;
    }
  }
  if(!exposed||new Set(codes.values()).size!==codes.size)return;
  for(const c of inks)if(!codes.has(c))codes.set(c,1-[...codes.values()][0]);
  const distance=Math.abs((j%w)*2+1-w)+Math.abs(Math.floor(j/w)*2+1-h);
  return {j,codes,distance,size:inks.size};
}
function decode(l,records,g){
  const [w,h]=widths(l.middle[0]);
  if(l.middle.some(t=>widths(t).join()!==[w,h].join()))return;
  const candidates=[];
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    const k=slot(l,records,w*y+x,g);
    if(k)candidates.push(k);
  }
  const [choice,other]=candidates.sort((a,b)=>b.size-a.size||a.distance-b.distance);
  if(!choice||other&&choice.size===other.size&&choice.distance===other.distance)return;
  const rows=[];
  if(!g.spend('links',records.length*(l.emit.length+l.send.length+l.show.length+l.middle.length)))return;
  const colors=l.emit.map(()=>new Map());
  for(const t of records){
    const row=[...bits(t.source,l.off),...t.patches.map(p=>choice.codes.get(p[choice.j]))];
    for(const [i,a]of l.emit.entries()){
      if(!put(colors[i],row[a.index],t.emit[i])||
        distinct(colors[i].values())!==colors[i].size)return;
    }
    rows.push(row);
  }
  return {rows,choice};
}

function tables(samples,options,g){
  if(!g.spend('links',samples.reduce((n,r)=>n+r.tuple.length+1,0)))return;
  const exact=new Map(),counts=new Map();
  let symmetric=!options.orderedOnly;
  for(const {tuple,result}of samples){
    if(!put(exact,tuple.join(''),result))return;
    if(!put(counts,sum(tuple),result))symmetric=false;
  }
  return {exact,counts,symmetric};
}

export function induce(l,records,prior,g,options={}){
  const decoded=decode(l,records,g);
  if(!decoded)return;
  const {rows,choice}=decoded,items=new Map(),tags=[];
  let uncertain=0;
  for(const [i,t]of l.middle.entries()){
    const id=fingerprint(t,records[0].patches[i],choice.j);
    tags.push(id);
    if(!items.has(id))items.set(id,new Map());
    for(const row of rows){
      const tuple=l.parents[i].map(k=>row[k]),result=row[t.index];
      if(!g.spend('comparisons',t.ends.length+l.emit.length))return;
      const supported=t.ends.every((port,k)=>l.rivals[port].every(p=>row[p]===tuple[k]));
      if(!supported){
        uncertain++;
        if(!options.useConjectures)continue;
      }
      items.get(id).set(tuple.join('')+'='+result,{tuple,result});
    }
  }
  const rules=new Map(),saved=new Map();
  let recalled=0,revoked=0;
  for(const [id,a]of items){
    const here=[...a.values()],past=prior?.get(id)??[];
    let law=tables([...past,...here],options,g);
    const refusal=!law;
    if(!law){revoked++;law=tables(here,options,g)}
    if(!law||g.stats.cuts.length)return;
    if(!refusal&&past.length)recalled++;
    saved.set(id,[...new Map([...(refusal?[]:past),...here].map(t=>[t.tuple.join(''),t])).values()]);
    rules.set(id,law);
  }
  const last=records.at(-1);
  if(l.send.some((v,i)=>distinct(records.map(t=>t.source[i]))>2)||
    distinct(records.flatMap(t=>t.ends))>2)return;
  return {readout:choice.j,laws:tags.map(id=>rules.get(id)),saved,recalled,revoked,uncertain,
    source:bits(last.source,l.off),actual:bits(last.ends,l.off),
    indicator:rows.at(-1).slice(l.send.length),entries:[...saved.values()].reduce((n,a)=>n+a.length,0)};
}
