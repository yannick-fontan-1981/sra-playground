// Examiner only. Never count two views as independent replications.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {archive,recheck} from './guarantee-challenge.mjs';
import {archive as earlier,canonicalBase,readData,pairs} from './redistribution-results.mjs';
import {summary} from './guarantee-results.mjs';

export const source='8b608e0075e5a531bf4b601fa065ad93cbc36f81';
const count=(xs,f)=>xs.filter(f).length;
const sum=(xs,f)=>xs.reduce((s,x)=>s+Number(f(x)),0);
const byView=(rows,k)=>[0,1].map(i=>count(rows,p=>p.y[k][i].won));
const both=(p,k)=>p.y[k].every(t=>t.won);
const strata=t=>t.kind==='passage'?'passage-'+t.limit:t.kind;
// Examiner using the recorded world, not an input to the model. A
// symmetry of the entire puzzle must fix the gap and its destination.
// Besides exchanging the two locks, only the two idle sites may swap.
function routes(data,list){
  const labels=sites=>sites.map(g=>{
    const i=g.indexOf(Math.min(...g));
    return g.slice(i).concat(g.slice(0,i)).join('.');
  }).sort().join('/');
  return list.filter(p=>p.kind==='passage'&&p.k===0&&p.limit===3).map(p=>{
    const w=data.groups[p.g].world,[a,b]=w.locks;
    const free=w.start.map((_,i)=>i).filter(i=>w.start[i]&&w.goal[i]&&i!==a&&i!==b);
    assert.equal(free.length,2);
    const [u,v]=free;
    const automorphism=[false,true].some(sw=>{
      const map=i=>i===a?b:i===b?a:sw&&i===u?v:sw&&i===v?u:i;
      return labels(w.groups)===labels(w.groups.map(g=>g.map(map)));
    });
    const through=p.y.model.map(t=>{
      const sites=w.groups[t.log[0].op],h=sites.filter(i=>i===a||i===b);
      assert.equal(h.length,1);
      return h[0];
    });
    const paired=count(list,t=>t.g===p.g&&both(t,'model'));
    return {base:p.index,through,automorphism,paired};
  });
}
export function examine(data,previous,base=summary(data)){
  assert.equal(data.sha,source);
  const known=previous.groups.map(({world})=>canonicalBase(world));
  const maps=data.groups.map(({world})=>canonicalBase(world));
  const overlap=Object.fromEntries(['shape','full'].map(k=>[k,
    maps.flatMap((v,i)=>known.some(q=>q[k]===v[k])?[i]:[])]));
  const list=pairs(data);
  const detail=rows=>{
    const gs=[...new Set(rows.map(t=>t.g))].map(g=>data.groups[g].bound);
    const reach=count(rows,t=>t.feasible),bound=sum(gs,g=>g.compatible);
    const views=byView(rows,'model'),paired=count(rows,p=>both(p,'model'));
    assert(views.every(n=>n>=paired&&n<=bound));
    assert.equal(reach,sum(gs,g=>g.possible));
    return {bases:gs.length,active:count(gs,g=>g.possible>0),rows:rows.length,
      reach,bound,views,paired,
      comparable:count(gs,g=>g.possible>0&&g.possible===g.compatible),
      ceiling:count([...Map.groupBy(rows,t=>t.g).values()],ts=>{
        const target=data.groups[ts[0].g].bound.compatible;
        return target>0&&count(ts,p=>both(p,'model'))===target;
      }),prior:count(rows,p=>both(p,'prior'))};
  };
  const groups=Object.fromEntries([...Map.groupBy(list,strata)].map(([k,rows])=>[k,detail(rows)]));
  const delta={};
  for(const k of Object.keys(data.runs)){
    const changes=list.flatMap(p=>p.y.model.flatMap((x,i)=>{
      const z=p.y[k][i];
      return x.won===z.won?[]:[{id:p.id,view:i,side:x.won?'model':k,
        reason:(x.won?z:x).stop}];
    }));
    const plus=count(changes,t=>t.side==='model');
    const minus=changes.length-plus;
    const r=base.relative[k];
    assert.equal(plus-minus,base.stats.model.wins-base.stats[k].wins);
    delta[k]={plus,minus,up:r.up,down:r.down,change:r.opening,
      views:byView(list,k),changes};
  }
  const cuts=list.flatMap(p=>p.y.model.flatMap((x,i)=>x.stop==='capacity'?[{id:p.id,view:i,
    feasible:p.feasible,first:!x.log[0].command,options:x.log[0].assembly}]:[]));
  return {routes:routes(data,list),detail:detail(list),groups,delta,overlap,cuts,base,
    episodes:list.length*2*Object.keys(delta).length,
    gestures:sum(Object.values(base.stats),u=>u.command)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const d=readData(archive);
  const y=examine(d,readData(earlier),recheck(d));
  console.log(y.routes,y.groups,y.overlap,y.episodes,y.gestures,y.detail);
  for(const [k,{plus,minus,up,down,views}]of Object.entries(y.delta))
    console.log(k,views,plus,minus,up,down);
}
