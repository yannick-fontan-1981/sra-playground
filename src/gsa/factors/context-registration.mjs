// These labels exist within one episode of the public observer. They
// are never shared with another game. Numeric names in the local archive
// are only useful for equality and disappear when the archive is closed.
import {interior} from './response-learning.mjs';
import {opKey} from './effects.mjs';
import {unit,at,move,locus,key,vector} from './scene.mjs';

export const matchFields=['object','shape','form','relative','effectors','texture','linked','structure','movement'];
const sorted=list=>JSON.stringify(list.sort());
const relative=(a,b)=>key(vector(a.p,b.p));
export const linkedObjects=claim=>sorted(claim.other.map(x=>x.kind+'@'+relative(claim.subject,x)));
export function references(s,c,claim){
  const t=claim.subject;
  const target=c.p??(move(c.d)?at(t.p,unit[c.d],t.scale):t.p);
  const located=locus(s,target);
  const vicinity=s.objects.filter(x=>x!==t&&
    x.x<=t.r+t.scale&&x.r>=t.x-t.scale&&x.y<=t.s+t.scale&&x.s>=t.y-t.scale);
  const shape=t.shape;
  return {
    object:t.signature,
    shape,
    form:t.kind,
    relative:c.p?'point/'+key(vector(t.p,c.p)):'command/'+c.d,
    effectors:linkedObjects(claim),
    texture:sorted(vicinity.map(x=>x.kind+'@'+relative(t,x))),
    linked:sorted(claim.other.map(x=>x.shape)),
    structure:sorted(vicinity.map(x=>x.shape)),
    movement:!located?'outside':located===t?'held':located.kind
  };
}
export function recorder(){
  const labels=new Map();
  const take=v=>{
    if(!labels.has(v))labels.set(v,labels.size);
    return labels.get(v);
  };
  return (s,options)=>({
    visible:take(JSON.stringify(s.rows)),inside:take(interior(s.rows)),
    menu:options.map(({c,claims})=>({
      gesture:take(opKey(c)),
      tests:claims.map(t=>{
        const values=references(s,c,t);
        return matchFields.map(k=>take(values[k]));
      })
    }))
  });
}
