// Once a motion hypothesis has survived, align the contact times with
// the independently observed edits. Offers can be wrong. A forecast
// receives no credit from overlay alone.
import {symmetries} from './carried-discrepancy.mjs';
import {inferOrder} from './symbol-neighbors.mjs';
import {future} from './recurring-site.mjs';

export const mark=v=>v.map(t=>t<0?'0':'1').join('');
export const shade=v=>v.find(t=>t>=0);
export const render=(m,c)=>Array.from(m,v=>v==='0'?-1:c);
const project=(p,v)=>p.map(i=>v[i]).join('');
const sorted=(l,r)=>l-r;
export const group=v=>Array.from(v,Number);
export function relate(x,track,g){
  const n=track.visible.length,last=track.rhythm;
  if(!last)return;
  const samples=[];
  if(!g.spend('comparisons',n))return;
  for(let i=1;i<n;i++){
    const e=x.records[i];
    if(!e||last.table[i%last.period]!==e.pose||track.visible[i]!=null)continue;
    if(e.pre!==e.post||e.a!==e.b)samples.push(e);
  }
  const changes=samples.filter(t=>t.pre!==t.post);
  const dyes=samples.filter(t=>t.a!==t.b);
  if(changes.length&&changes.length!==track.cases){
    const e=changes[0];
    const maps=track.maps??symmetries(x.reading,group(e.pre),group(e.post),g);
    if(!maps||!g.spend('comparisons',maps.length*changes.length*e.pre.length))return;
    track.maps=maps.filter(p=>changes.every(t=>project(p,t.pre)===t.post));
    track.cases=changes.length;
  }
  if(dyes.length&&track.dyes!==dyes.length){
    track.order=inferOrder(track.box,track.token.split(',').map(Number),x.background,
      dyes.map(t=>[t.a,t.b]),g);
    track.dyes=dyes.length;
  }
  return {samples:samples.length,cases:changes.length,dyes:dyes.length};
}
export function assign(x,allows,policy,options,g,why){
  const motions=[],t=x.report.requirements,h=x.report.readings;
  for(const m of x.tracks){
    const evidence=relate(x,m,g);
    if(!evidence)return;
    const {cases,dyes}=evidence;
    const proposed=m.colors.has(shade(t))&&m.colors.has(shade(h));
    const role=cases&&dyes?'joint':dyes?'ink':cases?m.maps.length?'orientation':'class':
      proposed?'ink':'class';
    const effect={role,maps:m.maps,order:m.order,track:m,prior:evidence.samples};
    if(!g.spend('formed',1,1))return;
    motions.push(effect);
  }
  why.roles=motions.map(({role,track:m,prior})=>({role,clock:m.rhythm.period,
    prior,order:m.order?[...m.order]:undefined,maps:m.maps?.length}));
  const pursuit={class:motions.some(m=>m.role==='class'),
    orientation:motions.some(m=>m.role==='orientation')};
  const cache=new Map(),orbit=new Map();
  const end=mark(t),ink=shade(t);
  const possible=(m,c,fixed,i)=>{
    const op=motions[i];
    const id=[m,c,fixed,i].join('/');
    if(cache.has(id))return cache.get(id);
    const outcomes=[];
    if(!g.spend('constraints',1+m.length))return [];
    if(op.role==='ink'){
      const next=op.order?.get(c)??ink;
      if(c!==next)outcomes.push({m,c:next});
    }else if(op.role==='orientation'){
      for(const [idx,p]of op.maps.entries()){
        if(fixed>=0&&idx!==fixed)continue;
        const after=project(p,m);
        outcomes.push({m:after,c,fixed:idx});
      }
    }else if(op.role==='class'&&m!==end){
      if(!orbit.has(m)){
        let same=false;
        if(pursuit.orientation&&!options.ignoreOrbit){
          if(!g.spend('comparisons',x.symmetries.length*m.length))return [];
          same=x.symmetries.some(p=>project(p,m)===end);
        }
        orbit.set(m,same);
      }
      if(!orbit.get(m))outcomes.push({m:end,c});
    }
    cache.set(id,outcomes);return outcomes;
  };
  const clocks=[];
  function schedule(depth){
    if(!clocks[depth]){
      if(!g.spend('links',motions.length))return;
      clocks[depth]=motions.map(t=>future(t.track,depth,policy));
    }
    return clocks[depth];
  }
  return {end,ink,motions,possible,schedule};
}
