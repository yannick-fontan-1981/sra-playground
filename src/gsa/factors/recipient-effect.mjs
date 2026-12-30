import {opKey} from './effects.mjs';
import {readContributions,recentlyMoved} from './credited-relations.mjs';
import {predicates} from './contribution-table.mjs';
import {general,subtract,typeOf} from './order-readings.mjs';
const slot=new Map(predicates.map((k,i)=>[k,i]));
function encode(t){
  const index=slot.get(t);
  if(index===undefined)throw Error('Unknown role '+t);
  return index;
}
export function recipientReader(s,a,n,motion){
  const prior={s,command:a,motion};
  const before=readContributions(s,prior,motion);
  const after=readContributions(n,prior,recentlyMoved(s,a,n,motion));
  return b=>{
    const left=general(before(b)),right=general(after(b));
    const delta=subtract(right,left);
    return {kind:typeOf(a)+'.'+typeOf(b),base:left.map(encode),end:right.map(encode),
      change:delta.map(([k,v])=>(encode(k)+1)*v)};
  };
}

export function candidates(s,menu,excluded){
  const all=new Map();
  const add=c=>{
    if(!excluded||opKey(c)!==opKey(excluded))all.set(opKey(c),c);
  };
  for(const d of menu){
    if(d>=1&&d<=5)add({d});
    if(d===6)for(const t of s.objects){
      for(const p of [t.p,t.point])if(p)add({d,p});
    }
  }
  return all;
}
export function catalogue(s,a,n,oldMenu,newMenu,motion){
  const continuing=oldMenu.filter(d=>newMenu.includes(d));
  const former=candidates(s,continuing,a),next=candidates(n,newMenu,a);
  const both=new Map([...former,...next]),read=recipientReader(s,a,n,motion);
  const list=[];
  for(const [k,command]of both){
    list.push({command,prior:former.has(k),visible:next.has(k),record:read(command)});
  }
  return list;
}
