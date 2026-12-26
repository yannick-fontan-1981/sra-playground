// Relative positions in the coordinate system of a moving observer.
// Learn which contact transformations recur. The synthesis keeps
// alternatives until a public observation can discriminate them.
import {by} from './scene.mjs';
import {judgments,checks} from './facets.mjs';
const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const name=t=>t.from.join()+'>'+t.to.join();
const norm=p=>Math.abs(p[0])+Math.abs(p[1]);
function stationary(t){return same(t.from,t.to)}
export function induction(episodes){
  const roles=judgments(episodes.map(t=>t.rows));
  const replicated=episodes.flatMap(t=>[...by(t.links,name).values()].filter(a=>a.length>=2)
    .map(a=>({from:a[0].from,to:a[0].to,n:a.length})));
  const contacts=[];
  for(const examples of by(replicated,name).values()){
    if(examples.length<2||stationary(examples[0]))continue;
    const {from,to}=examples[0];
    contacts.push({from,to,sources:examples.length,events:examples.reduce((s,t)=>s+t.n,0)});
  }
  return {op:'relative',roles,contacts};
}
const vector=v=>Array.isArray(v)&&v.length===2&&v.every(x=>Number.isSafeInteger(x)&&Math.abs(x)<128);
export function validRelations(x){
  return Object.keys(x).length===3&&checks(x.roles)&&Array.isArray(x.contacts)&&
    x.contacts.length<=32&&x.contacts.every(t=>Object.keys(t).length===4&&vector(t.from)&&vector(t.to)&&
      norm(t.from)===1&&Number.isSafeInteger(t.sources)&&t.sources>=2&&t.sources<=1000&&
      Number.isSafeInteger(t.events)&&t.events>=2*t.sources&&t.events<=1e6);
}
export function mechanisms(contacts){
  return contacts.map(t=>{
    const {from,to}=t;
    const translation=same([from[0]+1,from[1]],to);
    const permute=!translation&&norm(to)===0;
    return {...t,translation,permute,axial:from[1]===0};
  });
}
