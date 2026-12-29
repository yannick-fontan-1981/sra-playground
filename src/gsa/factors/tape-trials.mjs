import {at,key} from './scene.mjs';
import {copy,issue,play,stamp,tick,success} from './instructions.mjs';
import {programState} from './register-contrasts.mjs';

const same=(a,b)=>a.length===b.length&&a.every((v,i)=>b[i]===v);
export function registerViews(field,state,record){
  return {panel:record.map(t=>t.c),body:state.word.slice(0,state.h[0]),
    clock:[...state.p,...state.h.slice(1)],editable:field.pads.has(state.p[0])};
}
export function editOnly(before,after,index,removed){
  if(!before.editable||!after.editable||!same(before.panel,before.body)||!same(after.panel,after.body))return false;
  const long=removed?before.panel:after.panel,short=removed?after.panel:before.panel;
  if(index<0||index>=long.length)return false;
  return same(long.toSpliced(index,1),short)&&same(before.clock,after.clock);
}
// Change the basis in which both the topology and the stored displacements
// are read. Rebuild the neighbours by their coordinates, not by site rank.
export function reorient(field,basis){
  const [[a,b],[c,d]]=basis;
  if(!a&&!c||a*d===b*c)return;
  const transform=([u,v])=>[a*u+b*v,c*u+d*v];
  const positions=field.positions.map(transform),map=new Map(positions.map((p,i)=>[key(p),i]));
  const symbols=new Map();
  for(const [name,t]of field.symbols){
    if(t.role!=='step'){symbols.set(name,t);continue}
    if(!t.d)return;
    const offset=transform(t.d);
    symbols.set(name,{...t,d:offset,to:positions.map(p=>map.get(key(at(p,offset)))??-1)});
  }
  return {...field,symbols,positions};
}
export function verifyBasis(field,state,basis){
  const turned=reorient(field,basis);
  if(!turned)return;
  const trace=f=>{
    const events=[];const end=tick(f,state,undefined,t=>events.push(stamp(t.after)));
    return {end:stamp(end),events};
  };
  const a=trace(field),b=trace(turned);
  return {basis,steps:a.events.length,agrees:a.end===b.end&&same(a.events,b.events)};
}
export function occurrences(word){
  const runs=[];
  for(const [at,c]of word.entries()){
    if(runs.at(-1)?.c===c)runs.at(-1).count++;
    else runs.push({at,c,count:1});
  }
  return runs;
}
function enact(field,state,word){
  const changes=[],times=[];
  const s=programState(state,word);
  play(field,s,0,e=>{
    times.push(e.index);
    if(stamp(e.before)!==stamp(e.after))changes.push(e.index);
  });
  return {used:times.length,changes,end:stamp(s),physical:[...s.p,...s.h.slice(1)],reserved:s.h[0]};
}
export function duration(field,state){
  const word=state.word.slice(0,state.h[0]),runs=occurrences(word);
  return {runs,all:enact(field,state,word),merged:enact(field,state,runs.map(t=>t.c))};
}
export function pauses(events){
  return events.filter(t=>t.actor===0&&stamp(t.before)===stamp(t.after)).map(t=>t.index);
}
export function timingControl(field,state,at){
  const word=state.word.slice(0,state.h[0]);
  if(at<0||at>=word.length)return;
  const j=at+1<word.length?at+1:at-1;
  const without=word.toSpliced(at,1);
  return {original:enact(field,state,word),without:enact(field,state,without),
    swapped:j>=0?enact(field,state,word.with(at,word[j]).with(j,word[at])):undefined};
}
export function rejected(field,state,i,c){
  const op=field.symbols.get(c),p=state.p[i];
  if(op.role!=='step'||p<0)return;
  const dest=op.to[p];
  if(dest<0){
    const q=op.d&&field.positions&&at(field.positions[p],op.d);
    const interior=q&&q.every((v,k)=>field.positions.some(p=>p[k]<=v)&&field.positions.some(p=>p[k]>=v));
    return interior?'missing':'edge';
  }
  if(state.p.includes(dest))return 'occupied';
  if(field.risks.has(dest))return 'risk';
}
export function resumeFrom(field,after,actor,offset){
  const s=copy(after),word=actor?field.records[actor]:s.word;
  const before=stamp(s);
  for(let k=offset;k<s.h[actor]&&s.p[actor]>=0;k++)issue(field,s,actor,word[k]);
  return {before,p:s.p,h:s.h};
}
export function phaseState(s,phase){
  return JSON.stringify([s.p,s.h,s.word.slice(0,s.h[0]),phase]);
}
export function activationSeries(field,state,phases=[0],limit=12){
  if(!phases.length)return {history:[],cut:true};
  const seen=new Map(),history=[];
  let s=state;
  for(let j=0;j<=limit;j++){
    const phase=phases[j%phases.length];
    const id=phaseState(s,[phase,j%phases.length]);
    if(success(s)||s.p[0]<0)return {history,terminal:true,won:success(s)};
    if(phase!=null&&seen.has(id))return {history,repeated:seen.get(id)};
    if(j===limit)break;
    seen.set(id,j);
    const next=tick(field,s,Array.isArray(phase)?phase:undefined);
    history.push({from:stamp(s),to:stamp(next),phase});s=next;
  }
  return {history,cut:true};
}
export function hiddenLengths(anchor,out,width,height,visible,maximum){
  const inside=([x,y])=>x>=0&&x<width&&y>=0&&y<height;
  const options=[];
  for(let n=visible;n<=maximum;n++){
    const centers=Array.from({length:n},(_,k)=>at(anchor,out,-1-k)).filter(inside);
    if(centers.length===visible)options.push(n);
  }
  return options;
}
export function reentry(anchor,to,out,width,height,lengths){
  return lengths.map(length=>{
    const view=p=>Array.from({length:length},(_,k)=>at(p,out,-1-k))
      .filter(([x,y])=>x>=0&&y>=0&&x<width&&y<height);
    const prior=view(anchor),after=view(to);
    const center=points=>points.length?[0,1].map(j=>points.reduce((s,v)=>s+v[j],0)/points.length):undefined;
    const a=center(prior),b=center(after);
    return {length,old:prior.length,now:after.length,anchorShift:to.map((v,j)=>v-anchor[j]),
      visibleShift:a&&b&&b.map((v,j)=>v-a[j])};
  });
}
