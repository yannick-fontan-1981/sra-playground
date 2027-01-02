// A repeated *fragment* can be a separator rather than an entity.
// Reconstruct the missing exterior cells by translating the intervals
// between internal cuts. A continuous perpendicular stroke must separate
// each consecutive pair. No designated ink, screen origin or fixed scale.
import {by,midpoint} from '../../factors/scene.mjs';
const range=n=>Array.from({length:n},(_,i)=>i);
const xy=(flip,u,v)=>flip?[v,u]:[u,v];
const key=t=>t.join('/');

function* spans(values,width,lead){
  // Each gap that still has visible support can start a new series.
  for(let i=0;i+1<values.length;){
    const a=values[i],step=values[i+1]-a;
    if(step<=width||step>width*2+lead){i++;continue}
    const begin=i;
    do{i++}while(values[i+1]-values[i]===step);
    yield [a,step,i-begin+1];
  }
}
function restore(s,g,axis,row,v0,dy,amount){
  const {flip,bar,len,thin}=axis,[u0,dx,n]=row;
  const height=dy-thin,v=v0-height,m=amount+1;
  const x=u0+(n-1)*dx+len,y=v+(m-1)*dy+height;
  if(v<0||x>(flip?s.h:s.w)||y>(flip?s.w:s.h)||n*m>256)return;
  if(!g.spend('constraints',(n-1)*(dx-len)*(y-v)+n*m))return;
  // Independent verification on the perpendicular stroke.
  const ink=s.rows[flip?u0+len:v][flip?v:u0+len];
  if(ink===bar)return;
  for(let i=1;i<n;i++)for(let u=u0+(i-1)*dx+len;u<u0+i*dx;u++)
    for(let w=v;w<y;w++)if(s.rows[flip?u:w][flip?w:u]!==ink)return;
  const sites=range(m*n).map(i=>{
    const a=u0+(i%n)*dx,b=v+Math.floor(i/n)*dy;
    const box=[...xy(flip,a,b),...xy(flip,a+len-1,b+height-1)];
    return {box,p:midpoint(box)};
  });
  return {sites,n:flip?m:n,m:flip?n:m,flip,ink,bar,unit:len*height};
}

export function recover(s,g){
  if(!g.spend('inspected',s.objects.length*2))return;
  const entries=[];
  for(const group of s.kinds.values()){
    const a=group[0];
    if(group.length<4||!a.rectangular||a.a===a.b)continue;
    const flip=a.b>a.a,len=Math.max(a.a,a.b),thin=Math.min(a.a,a.b);
    const axis={flip,len,thin,bar:a.color};
    if(!g.spend('comparisons',group.length*(2+Math.ceil(Math.log2(group.length)))*2))return;
    const us=by(group,p=>flip?p.x:p.y),catalogue=new Map();
    for(const [v,peers]of us){
      const cols=peers.map(p=>flip?p.y:p.x).sort((a,b)=>a-b);
      for(const desc of spans(cols,len,0)){
        if(!catalogue.has(key(desc)))catalogue.set(key(desc),{desc,rows:[]});
        catalogue.get(key(desc)).rows.push(v);
      }
    }
    for(const {desc,rows}of catalogue.values()){
      rows.sort((a,b)=>a-b);
      for(const [y,step,n]of spans(rows,thin,len*2)){
        const q=restore(s,g,axis,desc,y,step,n);
        if(q)entries.push(q);
      }
    }
  }
  if(g.stats.cuts.length)return;
  const families=by(entries,t=>key([t.n,t.m,t.flip,t.ink,t.bar,t.unit]));
  if(families.size!==1)return;
  const [field]=families.values(),seen=new Set();
  if(!g.spend('links',field.length*field[0].sites.length))return;
  for(const q of field)for(const {p}of q.sites){
    if(seen.has(key(p)))return;
    seen.add(key(p));
  }
  return field;
}

export function sample(s,fields,g){
  const {n,m,unit,flip}=fields[0];
  if(!g.spend('inspected',fields.length*n*m*(unit+1)))return;
  const readings=[];
  for(const f of fields){
    const row=[];
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      const {box:[x,y,r,t]}=f.sites[flip?i*m+j:j*n+i];
      const values=new Map();
      for(let b=y;b<=t;b++)for(let a=x;a<=r;a++){
        const c=s.rows[b][a];
        values.set(c,(values.get(c)??0)+1);
      }
      const who=[...values].find(([,count])=>count*2>unit);
      if(!who)return;
      row.push(who[0]);
    }
    readings.push(row);
  }
  return readings;
}
export function footprint(field){
  const {n,m,flip,ink,bar}=field;
  return {n,m,flip,ink,bar};
}
export const center=(q,i)=>q.sites[q.flip?(i%q.n)*q.m+Math.floor(i/q.n):i].p;
