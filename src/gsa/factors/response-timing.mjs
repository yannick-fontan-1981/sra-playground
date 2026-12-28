import {fragileSuffix} from './ordered-interventions.mjs';
import {success,copy,play,issue,stamp,tick} from './instructions.mjs';
import {plannedWord,programState} from './register-contrasts.mjs';

const sure=(p,n)=>p&&!p.truncated&&p.path.length===n&&p.path.every(t=>t.length===1);
export function closingTest(field,state){
  const w=state.word.slice(0,state.h[0]),base=copy(state);
  if(!w.length||w.length>=field.capacity)return;
  play(field,base,0);
  const pair=fragileSuffix(base,{
    accepted:success,key:stamp,controls:()=>field.alphabet.filter(c=>field.symbols.get(c).role==='step'),
    step:(s,c)=>{const n=copy(s);issue(field,n,0,c);return n}
  },field.capacity-w.length);
  if(!pair)return;
  const prior=[...w,...pair.word];
  const plan=c=>plannedWord(field,state,[...prior,c],1);
  const safe=plan(pair.safe),unsafe=plan(pair.unsafe);
  if(!sure(safe,1)||!sure(unsafe,1)||safe.path[0][0]!=='credit'||unsafe.path[0][0]!=='loss')return;
  return {prior,safe,unsafe};
}

// An autonomous reply must attempt to enter the occupied site. To
// isolate occupancy, change just one movement of the controller and
// require identical actor states up to the first affected reply.
function crossings(field,s){
  const events=[];
  const next=tick(field,s,undefined,event=>{
    const {actor:i,before,after,value}=event;
    if(!i)return;
    const to=field.symbols.get(value).to?.[before.p[i]];
    if(to==null||to<0)return;
    events.push({i,j:event.index,to,was:before.p[i],occupied:before.p[0]===to,arrived:after.p[i]===to,
      others:before.p.slice(1).join()+'/'+before.h.slice(1).join()});
  });
  return {next,events};
}
export function obstructionTest(field,state){
  const w=state.word.slice(0,state.h[0]);
  if(!w.length)return;
  const {events,next}=crossings(field,state);
  const block=events.filter(t=>t.occupied&&!t.arrived);
  if(!block.length||next.p[0]<0||success(next))return;
  const main=plannedWord(field,state,w,2);
  if(!sure(main,2))return;
  for(const held of block){
    const {i,j,to,others}=held;
    if(next.p[i]<0)continue;
    for(let at=w.length-1;at>=0;at--){
      if(field.symbols.get(w[at]).role!=='step')continue;
      for(const c of field.alphabet){
        if(c===w[at]||field.symbols.get(c).role!=='step')continue;
        const word=w.slice();word[at]=c;
        const {events:alternate,next:changed}=crossings(field,programState(state,word));
        const free=alternate.find(t=>t.i===i&&t.j===j&&t.to===to&&t.others===others&&!t.occupied&&t.arrived);
        if(!free||changed.p[0]<0||changed.p[i]<0||changed.p[i]===next.p[i])continue;
        const control=plannedWord(field,state,word,2);
        if(!sure(control,2))continue;
        const later=tick(field,next),other=tick(field,changed);
        if(later.p[0]<0||other.p[0]<0||(later.p[i]<0)===(other.p[i]<0))continue;
        return {i,j,to,at,main,control,program:field.records[i].slice(0,state.h[i]),
          first:[next.p[i],changed.p[i]],second:[later.p[i],other.p[i]]};
      }
    }
  }
}
