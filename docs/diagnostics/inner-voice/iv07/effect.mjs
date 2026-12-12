import {cell,same} from './model.mjs';
const tile=(rows,[x,y],{pitch:p,phase:[a,b]})=>rows.slice(b+y*p,b+y*p+p).flatMap(r=>r.slice(a+x*p,a+x*p+p));
const key=p=>JSON.stringify([p.before.split(':revision:')[0],p.facts.actor,p.shape.pitch,p.shape.mask]);
const axis=p=>p.facts.directions?.find(x=>x.action===p.command)?.axis;
const aligned=([x,y],[u,v],[a,b])=>(x-u)*b===(y-v)*a&&(x-u)*a+(y-v)*b>0;
export function induce(row,cut){
  if(!row||cut==='position'||!row.arrival||cut==='glyph'||!row.exact||cut==='outside'||row.remote?.length!==0)return null;
  return {relation:'transpose',actor:'destination',motif:'origin'};
}
export function collect(){
  const log=[],predictions=[];
  let learned,forecast,ms=0;
  return {log,predictions,get learned(){return learned;},get ms(){return ms;},
    before(p,rows){
      const start=performance.now();
      try{
        forecast=null;
        const f=p.facts, d=axis(p);
        if(!d||!learned||!f.from||f.select!==undefined||key(p)!==learned.key)return;
        const {pitch,phase,mask}=p.shape;
        const targets=[];
        for(let y=0;phase[1]+pitch*(y+1)<=rows.length;y++)
          for(let x=0;phase[0]+pitch*(x+1)<=rows[0].length;x++){
            if(!aligned([x,y],f.from,d))continue;
            const patch=tile(rows,[x,y],p.shape);
            const full=same(patch,learned.pattern);
            if(full||f.goals.some(g=>same(g,[x,y]))&&mask.every(i=>patch[i]===learned.pattern[i]))
              targets.push({point:[x,y],full});
          }
        if(targets.length!==1)return;
        const {point,full}=targets[0],src=tile(rows,f.from,p.shape);
        const overlay=f.goals.some(g=>same(f.from,g));
        const left=learned.pattern.map((v,i)=>overlay&&!mask.includes(i)?src[i]:v);
        const between=[];
        for(let at=f.from.map((v,i)=>v+d[i]);!same(at,point);at=at.map((v,i)=>v+d[i]))
          between.push(tile(rows,at,p.shape));
        const nonFloor=between.filter(patch=>!patch.every(x=>x===p.shape.floor)).length;
        forecast={n:p.n,source:learned.n,from:f.from,expected:point,native:f.to??null,left,full,overlay,
          unit:f.from.map((v,i)=>v+d[i]),distance:between.length+1,nonFloor};
        predictions.push(forecast);
      }finally{ms+=performance.now()-start;}
    },
    after(p,e,b,a){
      const start=performance.now();
      try{
        const f=p.facts, from=e.from,to=e.to;
        const row={n:p.n,actor:f.actor,from,to,expected:f.to,select:f.select,remote:e.otherChanges,
          matched:e.matched,contact:p.offer.steps[p.index].contact,credit:e.credit,begin:p.startFrame,end:e.endFrame};
        log.push(row);
        // Additional visibility only. No reader in ranking or induction.
        const pressure=log.find(x=>x.remote?.length===1&&x.to&&x.matched&&x.select===undefined);
        if(pressure&&p.shape&&!e.credit){
          const gate=pressure.remote[0].split(',').map(Number);
          row.gate=tile(a,gate,p.shape);
          row.pad=tile(a,pressure.to,p.shape);
        }
        if(!from||!to||!p.shape)return;
        const src=tile(b,from,p.shape),dst=tile(b,to,p.shape),left=tile(a,from,p.shape),right=tile(a,to,p.shape);
        const dir=axis(p);
        const moving=!!dir&&f.select===undefined&&same(from,f.from)&&aligned(to,from,dir);
        const arrival=moving&&new Set(dst).size>1;
        const exact=arrival&&same(left,dst);
        Object.assign(row,{src,dst,left,right,arrival,exact});
        if(forecast)Object.assign(forecast,{position:same(to,forecast.expected),motif:same(left,forecast.left),
          raw:exact,single:same(to,forecast.unit),actual:to,outside:e.otherChanges});
        if(!learned&&induce(row)&&!e.matched&&f.to&&!same(f.to,to)&&!f.goals.some(g=>same(g,to))){
          learned={key:key(p),n:p.n,agent:f.actor,pattern:dst,mask:p.shape.mask,proof:row,
            scope:p.before.split(':revision:')[0],reference:e.after};
        }
      }finally{ms+=performance.now()-start;}
    }};
}
export function obligation(log,scene,learned,axes){
  const stop=log.find(r=>r.actor!==learned.agent&&!r.matched&&r.expected&&r.from&&same(r.to,r.from)&&!r.remote?.length);
  if(!stop)return;
  const gate=cell(stop.expected);
  const release=log.find(r=>r.actor===stop.actor&&r.n<stop.n&&r.remote?.includes(gate)&&r.matched&&
    log.some(x=>x.actor===r.actor&&x.n===r.n-1&&x.remote?.includes(gate)&&same(x.to,r.from)));
  if(!release||!scene.plates.includes(cell(release.from)))return;
  return {gate,control:cell(release.from),owner:stop.actor,agent:learned.agent,
    goals:[...scene.goals],axes,sources:[release.n-1,release.n,stop.n,learned.n]};
}
export function locate(scene,learned,link){
  const matches=[...scene.tiles].filter(([c,t])=>same(t.pixels,learned.pattern)||
    (link.goals.includes(c)||c===link.control)&&learned.mask.every(i=>t.pixels[i]===learned.pattern[i]));
  return matches.length===1?matches[0][0]:null;
}
