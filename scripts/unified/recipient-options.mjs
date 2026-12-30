// Enumerate recipients without knowing the desired second operation.
import {recipientReader} from '../../src/gsa/factors/recipient-effect.mjs';
import {predicates} from '../../src/gsa/factors/contribution-table.mjs';
import {opKey} from '../../src/gsa/factors/effects.mjs';
const roles=new Set(predicates.flatMap((t,i)=>t.startsWith('role/')?[i]:[]));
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
export function properties({kind,base,end,change}){
  const current=end.filter(i=>roles.has(i));
  const left=base.filter(i=>roles.has(i));
  const inputs={initial:base,present:current,observed:end,changes:change};
  const neutral={initial:base,present:left,observed:base,changes:[]};
  return {kind,inputs,neutral};
}
