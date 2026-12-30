// Detect a reference frame by the response of compact, potentially rotating
// parts. Keep every candidate with positive evidence for a translated part.
// The physical command, the apparent translation and the assignment of
// control to a part are separate observations.
import {unit,move,key,at,by,displacements,vector} from './scene.mjs';
import {tiles} from './tiling.mjs';

export function pitches(s,n,c){
  if(!move(c.d)||s.w!==n.w||s.h!==n.h)return [];
  const [a,b]=unit[c.d],max=Math.floor(Math.min(s.h,s.w)/3);
  const ranks=new Float64Array(max+1);
  // A translation of a mask can be visible even where the whole component
  // isn't conserved. Search along the axis *inferred from this action*.
  for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++){
    const tone=s.rows[y][x];
    if(tone===n.rows[y][x])continue;
    for(let d=2;d<=max;d++){
      const v=y+b*d,u=x+a*d;
      if(n.rows[v]?.[u]===tone&&s.rows[v][u]!==tone)ranks[d]++;
    }
  }
  for(const {old,now} of displacements(s,n).pairs){
    const [x,y]=vector(old.p,now.p),d=x*a+y*b;
    if(d>=2&&d<=max&&a*d===x&&b*d===y&&old.scale<=d)ranks[d]+=old.area;
  }
  return Array.from(ranks,(v,d)=>({v,d})).filter(t=>t.v>=2).sort((p,q)=>q.v-p.v||p.d-q.d);
}
export function orbit(mask,w){
  const parts=[];
  let m=mask.slice();
  for(let i=0;i<4;i++){
    parts.push(m.slice().sort((a,b)=>a-b).join('.'));
    m=m.map(z=>(z%w)*w+w-1-Math.floor(z/w));
  }
  return parts.sort()[0];
}
export function shapeParts(lines){
  const colors=by(lines.flat().map((v,i)=>({v,i})),t=>t.v);
  const result=[];
  for(const [tone,b]of colors){
    const mask=b.map(t=>t.i),n=mask.length;
    const form=orbit(mask,lines.length);
    result.push({tone,n,form,tag:tone+'/'+form,mask});
  }
  return result;
}
export function emblems(m){
  const codes=new Map();
  const signs=new Map();
  for(const t of m.cells){
    if(!codes.has(t.code))codes.set(t.code,shapeParts(t.lines));
    t.fragments=codes.get(t.code);
    for(const q of t.fragments){
      if(!signs.has(q.tag))signs.set(q.tag,[]);
      signs.get(q.tag).push(t);
    }
  }
  return Object.assign(m,{signs});
}
export function correspond(s,n,c,d,phase){
  const m=emblems(tiles(s,d,phase)),q=emblems(tiles(n,d,m.phase));
  return mapEdits(m,q,c);
}
export function mapEdits(m,q,c){
  const fields=[];
  for(const [tag,old] of m.signs){
    const list=q.signs.get(tag);
    if(!list||old.length!==list.length)continue;
    const diff=old.filter(t=>!q.at(t.p)?.fragments.some(p=>p.tag===tag));
    const extra=list.filter(t=>!m.at(t.p)?.fragments.some(p=>p.tag===tag));
    if(!diff.length||diff.length!==extra.length)continue;
    const f=diff[0].fragments.find(p=>p.tag===tag);
    const shifted=diff.every(t=>extra.includes(q.at(at(t.p,unit[c.d]))));
    fields.push({tag,n:f.n,before:diff,after:extra,count:old.length,direct:shifted});
  }
  return {m,q,fields};
}
// Common evidence for a part occupying n of the total pixels of its
// colour. Large parts are useful when their colour is also local.
export const specificity=(n,total)=>n*n/total;
export function identify(s,n,c){
  const voted=pitches(s,n,c);
  if(!voted.length)return [];
  const ink=new Map();
  for(const [v,parts] of s.inks)ink.set(v,parts.reduce((n,t)=>n+t.area,0));
  const out=[];
  for(const {d,v} of voted.slice(0,3)){
    const r=correspond(s,n,c,d);
    const witnesses=r.fields.filter(t=>t.direct&&t.before.length===1);
    if(!witnesses.length)continue;
    const votes=new Map();
    for(const t of witnesses){
      const a=t.before[0],z=votes.get(a)??{score:0,a,b:t.after[0],labels:[]};
      const pigment=Number(t.tag.split('/')[0]);
      z.score+=specificity(t.n,ink.get(pigment));
      z.labels.push(t.tag);
      votes.set(a,z);
    }
    for(let t of votes.values()){
      const confidence=t.score*(1+Number(r.m.estimates.every(e=>e.margin>0)));
      if(t.score<=1)continue;
      out.push({...t,confidence,d,v,ink,...r});
    }
  }
  return out.sort((a,b)=>b.confidence-a.confidence||b.v-a.v||a.d-b.d);
}
export const unique=(m,k)=>m.signs.get(k)?.length===1?m.signs.get(k)[0]:undefined;

// The largest label can be a hole in the background. Candidate
// fragments must have shared more than one displacement and remain
// unambiguous. Different positions are grounds for abstention.
export function jointParts(m,q,a,b){
  return a.fragments.filter(t=>unique(m,t.tag)===a&&unique(q,t.tag)===b).map(t=>t.tag);
}
export function witnessParts(samples,tags,observation){
  for(const tag of tags){
    if(!samples.has(tag))samples.set(tag,new Set());
    samples.get(tag).add(observation);
  }
}
export function repeatedParts(samples){
  return [...samples].filter(([,positions])=>positions.size>=2).map(([tag])=>tag);
}
export function locateParts(m,ref){
  const labels=[ref.tag,...ref.alternates??[]];
  let id,actor;
  for(const tag of labels){
    const t=unique(m,tag);if(!t)continue;
    if(actor&&actor!==t)return;
    id??=tag;actor=t;
  }
  if(actor)return {actor,tag:id};
}

const parseTag=g=>+g.split('/')[0];
export const id=t=>key(t.p);
export function signature(m,tiles){
 const candidates=tiles[0].fragments.filter(t=>{
   const q=m.signs.get(t.tag);
   return q.length===tiles.length&&tiles.every(x=>q.includes(x));
 });
 const score=t=>{
   let area=0;for(let x of m.cells)for(let f of x.fragments)if(f.tone===t.tone)area+=f.n;
   return specificity(t.n,area);
 };
 return candidates.sort((a,b)=>score(b)-score(a))[0]?.tag;
}

/** Twice the coverage of the intersection divided by both areas, with
 * exact fractional overlap under resolution changes and all quarter turns. */
export function overlapTone(pre,before,current,after){
 if(parseTag(before)!==parseTag(after))return 0;
 const cells=z=>z.split('/')[1].split('.').map(Number);
 const left=cells(before),right=cells(after),q=new Set(right);
 const extent=(a,w,b,h)=>Math.max(0,Math.min((a+1)*h,(b+1)*w)-Math.max(a*h,b*w));
 let best=0;
 let shape=left;
 for(let r=0;r<4;r++){
   let sum=0;
   for(const t of shape){
     const x=t%pre,y=Math.floor(t/pre);
     for(let j=Math.floor(y*current/pre);j<Math.ceil((y+1)*current/pre);j++)for(let i=Math.floor(x*current/pre);i<Math.ceil((x+1)*current/pre);i++){
       if(!q.has(j*current+i))continue;
       sum+=extent(x,pre,i,current)*extent(y,pre,j,current);
     }
   }
   best=Math.max(best,2*sum/(left.length*current**2+right.length*pre**2));
   shape=shape.map(p=>(p%pre)*pre+pre-1-Math.floor(p/pre));
 }
 return best;
}
export function reuse(s,memory,fixed=false){
 let best;
 for(let d=2;3*d<=Math.min(s.h,s.w);d++){
   if(fixed&&d!==memory.d)continue;
   const m=emblems(tiles(s,d));
   const fit=t=>[...m.signs].filter(([k])=>parseTag(t)===parseTag(k))
     .map(([k,v])=>{
       const before=t.split('.').length/(memory.d**2);
       const after=k.split('.').length/(d**2);
       const overlap=overlapTone(memory.d,t,d,k);
       const chance=2*before*after/(before+after);
       const portion=k.split('.').length*v.length/s.inks.get(parseTag(k)).reduce((z,c)=>z+c.area,0);
       return {k,v,score:overlap>chance?overlap*portion:0};
     })
     .filter(r=>r.score>0).sort((a,b)=>b.score-a.score);
   const choices=fit(memory.tag).filter(t=>t.v.length===1);
   if(!choices.length)continue;
   const stock=fit(memory.contact),targets=fit(memory.goal);
   for(const a of choices)for(const p of stock)for(const q of targets){
     if(p.v.length!==q.v.length||p.v.includes(a.v[0])||q.v.includes(a.v[0])||p.v.some(t=>q.v.includes(t)))continue;
     const score=a.score+p.score+q.score;
     if(!best||best.score<score)best={score,m,tag:a.k,goal:q.k,contact:p.k};
     else if(score===best.score)best.tied=true;
   }
 }
 if(!best||best.tied||best.score<=1.5)return;
 return best;
}
export function transferSubstrates(previous,after,items){
 const cards=new Set();
 for(const code of items){
   const atoms=code.split('/').flatMap(k=>k.split('.'));
   if(atoms.every(x=>x===atoms[0]))cards.add(Array(after).fill(Array(after).fill(atoms[0]).join('.')).join('/'));
   else if(previous===after)cards.add(code);
 }
 return [...cards];
}
