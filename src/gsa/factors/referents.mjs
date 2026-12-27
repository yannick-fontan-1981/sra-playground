import {by} from './scene.mjs';
// Equally spaced marks differing by an attribute form a possible
// index. Distance and order are read afresh on every presentation.
export function palettes(s){
 const out=[];
 for(const set of s.shapes.values()){
   if(set.length<2||set[0].a<2||set[0].b<2)continue;
   for(let axis=0;axis<2;axis++)for(const line of by(set,t=>t.p[1-axis]).values()){
     if(line.length<2||new Set(line.map(t=>t.color)).size!==line.length)continue;
     line.sort((p,q)=>p.p[axis]-q.p[axis]);
     const stride=line[1].p[axis]-line[0].p[axis];
     if(line.some((t,i)=>i&&t.p[axis]-line[i-1].p[axis]!==stride))continue;
     const colors=line.map(t=>t.color);
     const near=line[0].p[1-axis];
     const far=color=>s.inks.get(color).filter(t=>Math.abs(t.p[1-axis]-near)>line[0].scale);
     const signs=[line[0].rectangular,line.every(t=>far(t.color).length),line.every(t=>t.container),
       line.every(t=>t.copies===1),line.every(t=>t.margin<t.scale*2),
       line.every(t=>t.encloses.length>0),line.length>2,
       line.every(t=>s.inks.get(t.color).some(u=>u.area<t.area))];
     out.push({line,axis,stride,colors,signs:signs.map(Number)});
   }
 }
 return out;
}

// Each component is an opportunity, even when no index was selected.
// Never send scene colours, locations or single trajectories.
const bins=8;
const empty=()=>({total:0,hits:0,possible:0,seen:0,features:Array.from({length:bins},()=>[0,0])});
export function nominate(s,p){
 const group=palettes(s);
 const row=empty();
 const items=s.objects.filter(t=>t.area>1);
 if(!items.length||!p)return row;
 const chosen=s.label(p);
 row.total=items.length;
 row.seen=Number(!!chosen?.bounded&&chosen.area>1);
 const roles=new Map();
 for(const q of group)for(const t of q.line){
   const features=roles.get(t)??q.signs.slice();
   roles.set(t,features.map((b,i)=>b||q.signs[i]));
 }
 for(const [t,features]of roles){
   const hit=+(chosen===t);
   row.possible++;row.hits+=hit;
   for(let i=0;i<bins;i++)if(features[i]){
     row.features[i][0]+=hit;
     row.features[i][1]++;
   }
 }
 return row;
}
export function mergeReferences(rows){
 const out=empty();
 for(const row of rows){
   for(const k of ['total','hits','possible','seen'])out[k]+=row[k];
   row.features.forEach((q,i)=>{out.features[i][0]+=q[0];out.features[i][1]+=q[1]});
 }
 return {op:'reference',...out};
}
const bounded=(v,max)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
export function validReferences(m){
 if(!m||m.op!=='reference'||Object.keys(m).length!==6||!bounded(m.total,1e8)||
    !bounded(m.possible,m.total)||!bounded(m.seen,m.total)||
    !bounded(m.hits,Math.min(m.possible,m.seen))||m.seen-m.hits>m.total-m.possible)return false;
 return Array.isArray(m.features)&&m.features.length===bins&&m.features.every(a=>
   Array.isArray(a)&&a.length===2&&bounded(a[0],m.hits)&&bounded(a[1],m.possible)&&
   a[0]<=a[1]&&m.hits-a[0]<=m.possible-a[1]);
}
// Log evidence over an unmarked object. Shared features are correlated,
// so temper their joint vote. No counts means a neutral likelihood.
export function estimate(q,m){
 const ratio=(x,y,X,Y)=>Math.log2((x+1)/(X+2)*(Y+2)/(y+1));
 let base=ratio(m.hits,m.possible,m.seen,m.total);
 let terms=m.features.map(([a,b],i)=>q.signs[i]?ratio(a,b,m.hits,m.possible):ratio(m.hits-a,m.possible-b,m.hits,m.possible));
 return {base,terms,value:base+terms.reduce((a,b)=>a+b,0)/Math.sqrt(terms.length)}
}

export class References{
 constructor(memory){
   this.prior=mergeReferences(memory.filter(t=>t.op==='reference'));
   this.learned=mergeReferences([]);
 }
 see(s,c,changed){
   if(c.d!==6||!c.p||!changed)return;
   const sample=nominate(s,c.p);
   if(sample.hits)this.learned=mergeReferences([this.learned,sample]);
 }
 score(q){
   const a=estimate(q,this.prior),b=estimate(q,this.learned);
   return {prior:a.value,local:b.value,value:a.value+b.value};
 }
}
