import {modulo as mod,distinct} from './collections.mjs';

const observed=(xs,f)=>xs.every((v,i)=>v==null||f(i)===v);
const whole=xs=>xs.every(v=>v==null||Number.isSafeInteger(v));
const span=n=>Array.from({length:n},(_,i)=>i);
export function wrapped(xs,bounds){
  const i=xs.findIndex((v,i)=>v!=null&&xs[i+1]!=null);
  if(i<0||!whole(xs))return [];
  const out=[];
  for(const period of distinct(bounds)){
    if(!Number.isSafeInteger(period)||period<2||xs.some(v=>v!=null&&(v<0||v>=period)))continue;
    const step=mod(xs[i+1]-xs[i],period);
    if(!step)continue;
    const read=(n,origin=xs[i])=>mod(origin+step*(n-i),period);
    if(observed(xs,read))out.push({i,period,step,read});
  }
  return out;
}
export function reserveSeam(xs,bounds){
  if(!whole(xs))return;
  const k=xs.findIndex((x,i)=>i>1&&x!=null&&xs[i-1]!=null&&xs[i-2]!=null&&
    x-xs[i-1]!==xs[i-1]-xs[i-2]);
  if(k<0)return;
  const models=wrapped(xs.slice(0,k),bounds);
  const forecasts=models.map(m=>({period:m.period,value:m.read(k),hit:m.read(k)===xs[k]}));
  return {k,forecasts};
}
export function edgeLaws(min,max,start,delta){
  const n=max-min;
  if(!n||min>max||start<min||start>max||!delta)return [];
  const reflect=(t,s=start)=>max-Math.abs(mod(s-min+delta*t,2*n)-n);
  return [
    {kind:'bounce',read:reflect},
    {kind:'stop',read:(t,s=start)=>Math.min(max,Math.max(min,s+delta*t))},
    {kind:'wrap',read:(t,s=start)=>min+mod(s-min+delta*t,n+1)}
  ];
}
export function endpoints(models,n){
  if(!models.length)return [];
  const bounce=models[0].read,points=[];
  for(let t=1;t<n&&points.length<2;t++){
    const direction=Math.sign(bounce(t)-bounce(t-1));
    if(!direction||direction===Math.sign(bounce(t+1)-bounce(t)))continue;
    points.push({t,direction,forecasts:models.map(m=>[m.kind,m.read(t+1)])});
  }
  return points;
}
export function strands(xs,period,m){
  if(period<2||period>6||!whole(xs))return;
  const pieces=span(period).map(offset=>{
    const local=xs.filter((_,i)=>i%period===offset);
    if(local.filter(t=>t!=null).length<3)return;
    const i=local.findIndex((v,i)=>v!=null&&local[i+1]!=null);
    if(i<0)return;
    const step=local[i+1]-local[i];
    const read=j=>{const v=local[i]+(j-i)*step;return m?mod(v,m):v};
    if(!observed(local,read))return;
    return {read,step};
  });
  if(pieces.some(t=>!t))return;
  return {period,rates:pieces.map(t=>t.step),read:i=>pieces[i%period].read(Math.floor(i/period))};
}
export function compareStrands(xs,plan,m){
  if(!plan||xs[0]==null||xs[1]==null)return;
  for(let i=2;i<xs.length+plan.period;i++){
    const x=xs[0]+i*(xs[1]-xs[0]),global=m?mod(x,m):x,local=plan.read(i);
    if(local!==global)return {i,local,global,observed:xs[i]};
  }
}
export function differences(xs,m){
  const delta=vs=>vs.slice(1).map((v,i)=>v==null||vs[i]==null?undefined:m?mod(v-vs[i],m):v-vs[i]);
  const first=delta(xs);
  return {first,second:delta(first)};
}
// Enumerate the velocity and acceleration independently. A missing middle
// sample may leave no three consecutive positions from which to fit a rate.
export function reconstruct(xs,m,gap){
  if(!Number.isInteger(m)||m<2||m>32||!whole(xs)||xs[gap]!=null||xs.filter(v=>v!=null).length<4)return [];
  const start=xs.findIndex(v=>v!=null),out=[];
  for(let a=0;a<m;a++)for(let v=0;v<m;v++){
    const read=i=>mod(xs[start]+v*(i-start)+a*(i-start)*(i-start-1)/2,m);
    if(observed(xs,read))out.push({a,v,start,value:read(gap)});
  }
  return out;
}
export function agreement(models,accessible){
  return accessible.map(t=>{
    const values=distinct(models.map(m=>m.read(t)));
    return {t,values,unique:values.length===1};
  });
}
export function newDeparture(models,starts,times){
  if(models.length<2)return;
  for(const t of times)for(const start of starts){
    const values=distinct(models.map(m=>m.read(t,start)));
    if(values.length>1)return {start,t,values};
  }
}
export function clocks(xs,limit=8){
  const out=[];
  for(let width=1;width<=Math.min(limit,Math.floor(xs.length/2));width++)for(let phase=0;phase<width;phase++){
    const index=k=>Math.floor((k+phase)/width);
    const terms=new Map(),changes=[];
    let bad=false;
    for(const [k,v]of xs.entries()){
      if(v==null)continue;
      const i=index(k);
      if(terms.has(i)&&terms.get(i)!==v||terms.get(i-1)===v){bad=true;break}
      if(xs[k-1]!=null&&xs[k-1]!==v)changes.push(k);
      terms.set(i,v);
    }
    if(!bad&&changes.length>=2)out.push({width,phase,changes,terms,index});
  }
  return out;
}
export function nextChange(models,at){
  return models.map(({width,phase,terms,index})=>{
    const i=index(at),expected=(i+1)*width-phase;
    return {width,phase,expected,held:terms.get(i),next:terms.get(i+1)};
  });
}
export function timings(values,domain,at,modulus){
  if(values.length>64||!whole(values)||!values.some(v=>v!=null))return;
  domain=domain.filter(Number.isSafeInteger);
  const available=values.filter(t=>t!=null),bounds=modulus?[modulus]:[];
  const min=Math.min(...domain,...available),max=Math.max(...domain,...available);
  if(!modulus&&min>=0&&max<=64)bounds.push(max+1,max+2,max+3);
  const hypotheses=wrapped(values,bounds);
  const seam=reserveSeam(values,bounds);
  const displacement=differences(values,modulus);
  const rates=modulus?reconstruct(values,modulus,at):[];
  const lanes=[2,3,4].map(period=>strands(values,period,modulus)).filter(Boolean);
  const contrasts=lanes.map(t=>({period:t.period,wanted:t.read(at),rates:t.rates,trial:compareStrands(values,t,modulus)}));
  const laws=values[0]!=null&&values[1]!=null?edgeLaws(min,max,values[0],values[1]-values[0]):[];
  const eligible=laws.filter(l=>observed(values,l.read));
  const common=agreement(eligible,[at])[0];
  const trial=newDeparture(eligible,distinct([min,max,...domain]),[1,2,3,4]);
  const ends=endpoints(laws,Math.min(64,2*(max-min)+2));
  return {seam,orbits:hypotheses.map(t=>[t.step,t.period,t.read(at)]),displacement,rates,contrasts,
    bounds:{ends,live:eligible.map(m=>m.kind),common,trial}};
}
