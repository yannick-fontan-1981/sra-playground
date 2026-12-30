// Extract identity-free predicates from the public operands, before
// evaluating them against the reply to either composite operation.
import {scan,displacements} from './scene.mjs';

export function equalRoles(roles){
  const result=[],keys=Object.keys(roles).sort();
  for(const [i,a]of keys.entries())for(const b of keys.slice(0,i))
    if(roles[a]===roles[b])result.push('same/'+b+'/'+a);
  return result;
}
const compare=(v,w)=>v<w?'less':v>w?'more':'same';
function qualities(start,first,second,old,now,x,y,i,j,dx,dy){
  const prior=start.label([x,y]),after=first.label([x,y]),edit=second.label([x,y]);
  const dest=start.label([i,j]);
  const roles={previous:prior.color,after:after.color,edit:edit.color,arrival:dest.color,bearer:old.color};
  const result=equalRoles(roles);
  const add=(k,v)=>{if(v)result.push('structure/'+k)};
  const category=(k,t)=>result.push('structure/'+k+'/'+t);
  add('wasCarrier',prior===old);add('becameCarrier',after===now);
  add('within',prior===dest);
  add('sameShape',edit.shape===old.shape);add('parallel',!dx||!dy);
  add('beforeContact',old.neighbors.has(prior.i));add('afterContact',now.neighbors.has(after.i));
  add('targetContact',old.neighbors.has(dest.i));add('uniqueCarrier',old.copies===1);
  add('changedMaterial',first.rows[y][x]!==start.rows[y][x]);
  add('replacement',first.rows[y][x]===second.rows[y][x]);
  const px=2*x-old.x-old.r,py=2*y-old.y-old.s;
  category('bearing',compare(px*dx+py*dy,0));
  category('distance',compare(Math.max(Math.abs(dx),Math.abs(dy)),old.scale));
  for(const [k,t]of Object.entries({source:prior,reply:edit,target:dest})){
    add(k+'/bounded',t.bounded);add(k+'/unique',t.copies===1);
    add(k+'/solid',t.rectangular);add(k+'/enclosed',t.outer);
    category(k+'/area',compare(t.area,old.area));
  }
  return result;
}
// A command may move two witnesses by the same vector. Preserve one
// set of possible predicates per conclusion and distinguish support.
export function carriedEdits(x,a,b){
  const h=x?.length,w=x?.[0]?.length;
  if(!h||!w||![x,a,b].every(t=>t?.length===h&&t.every(r=>r?.length===w)))return;
  const start=scan(x),one=scan(a),two=scan(b);
  const make=(first,second)=>{
    const choices=new Map();
    for(const {d:[dx,dy],old,now}of displacements(start,first).pairs){
      const r=Math.max(Math.abs(dx),Math.abs(dy));
      if(!r)continue;
      for(let y=Math.max(0,old.y-r);y<=Math.min(h-1,old.s+r);y++)
        for(let u=Math.max(0,old.x-r);u<=Math.min(w-1,old.r+r);u++){
          const edit=second.rows[y][u],i=u+dx,j=y+dy;
          if(x[y][u]===edit||i<0||j<0||i>=w||j>=h||x[j][i]!==a[j][i]||x[j][i]!==b[j][i])continue;
          const key=[i,j,edit].join(',');
          if(!choices.has(key))choices.set(key,{i,j,edit,constant:edit===x[j][i],witnesses:0,names:new Set()});
          const c=choices.get(key);
          c.witnesses++;
          for(const fact of qualities(start,first,second,old,now,u,y,i,j,dx,dy))c.names.add(fact);
        }
    }
    return [...choices.values()].map(({names,witnesses,...q})=>{
      if(witnesses>1)names.add('structure/severalSupports');
      return {...q,facts:[...names].sort()};
    });
  };
  return {left:make(one,two),right:make(two,one)};
}
