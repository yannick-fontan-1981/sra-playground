// A rejection may concern the speed, the edge, the independent motion,
// or transmission of a property. A new commitment must pass the same
// public reading as the old one. Do not learn from silence at a credit.
import {transport,id} from './transport-clocks.mjs';

export function continuity(){
  let archive={},next;
  return {
    load:()=>({...archive}),
    boundary(revoked){
      archive=revoked||!next?{}:next;
      next=undefined;
    },
    settle(x,cost){
      if(x.failed||!x.projection?.finish||!cost.assess(0,4))return;
      next={...x.remembered};
      return {learned:{...next},earlier:{...x.inherited}};
    }
  };
}

export function appearance(x,state){
  const seen=x.baseline.slice();
  for(const q of state.obstructions){
    for(let v=0;v<q.height;v++)for(let u=0;u<q.width;u++){
      const a=2*u+1-q.width,b=2*v+1-q.height;
      const mark=a===q.dx*q.offset[0]&&b===q.dy*q.offset[1];
      seen[q.left+u+x.w*(q.top+v)]=mark?q.label:q.type;
    }
  }
  for(const t of state.roles)seen[t.at]=t.type;
  return seen;
}
// A marker over an occupied site can coexist with the participant.
// Retain the minority for auditing. Equal support is not a reading.
export function observe(s,x,g,marks=[]){
  const {w,h,x:left,y:top,scale}=x;
  if(!s||s.w<left+scale*w||s.h<top+scale*h||!g.spend('inspected',w*h*scale*scale))return;
  const seen=[];
  for(let k=0;k<w*h;k++){
    const x0=left+(k%w)*scale,y0=top+Math.floor(k/w)*scale;
    let main=s.rows[y0][x0],weights;
    for(let v=0;v<scale;v++)for(let u=0;u<scale;u++){
      const ink=s.rows[y0+v][x0+u];
      if(ink==null)return;
      if(ink!==main&&!weights)weights=new Map([[main,v*scale+u]]);
      if(weights)weights.set(ink,(weights.get(ink)??0)+1);
    }
    if(weights){
      if(!g.spend('comparisons',weights.size))return;
      const winner=[...weights].find(([,n])=>n*2>scale*scale);
      if(!winner)return;
      main=winner[0];
      const other=[...weights].filter(([c])=>c!==main);
      marks.push({at:k,dominant:main,other});
    }
    seen.push(main);
  }
  return seen;
}

export const same=(a,b)=>a&&b&&a.length===b.length&&a.every((k,i)=>k===b[i]);
export function contrasts(x,chosen,d,g,settings){
  const {state,law}=x;
  if(!g.spend('formed',x.inks.length))return;
  const expected=appearance(x,chosen),alternatives=[];
  const candidates=settings.noComparisons?[]:[
    'rest',...(!settings.solidBoundary?['cyclic']:[]),
    ...(state.obstructions.some(q=>q.dx||q.dy)&&x.granted.drift?['drift','reflect']:[]),
    ...(x.change.size&&x.granted.transmit?['transmit']:[]),
    ...(state.roles.length>1&&x.granted.group?['group','lock']:[])
  ];
  for(const key of candidates){
    if(!x.granted[key]||!g.spend('comparisons',2*x.inks.length+1,1))continue;
    const alternative={...law,[key]:!law[key]};
    const other=transport(x,state,d,alternative);
    // An excluded collision supplies no reliable negative colour.
    if(!other)continue;
    const reading=appearance(x,other);
    const mismatch=reading.findIndex((v,j)=>v!==expected[j]);
    if(mismatch<0)continue;
    alternatives.push({key,alternative,reading,state:other,
      evidence:{cell:mismatch,expect:expected[mismatch],instead:reading[mismatch]}});
  }
  return {expected,alternatives};
}
export function revise(x,observed,g,settings){
  const {expected,alternatives,step}=x.projection;
  if(!observed||!g.spend('comparisons',x.inks.length*(1+alternatives.length)))return;
  if(same(expected,observed)){
    const supported=alternatives.map(q=>q.key);
    for(const k of supported)x.remembered[k]=x.law[k];
    x.state=step.after;
    x.chain.shift();
    return {status:'confirmed',actual:{supported,remaining:x.chain.length}};
  }
  const matches=alternatives.filter(q=>same(q.reading,observed));
  if(matches.length!==1||settings.noTransportRevision)return;
  const [survivor]=matches;
  const changed=survivor.key;
  x.state=survivor.state;
  x.law=survivor.alternative;
  x.remembered[changed]=x.law[changed];
  x.chain=undefined;
  return {status:'contradicted',revision:{changed,now:x.law[changed],
    measured:survivor.evidence,key:id(x.state)},replan:true};
}
