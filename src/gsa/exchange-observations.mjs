import {readLoads} from './transport-display.mjs';
import {numberOf} from './law-program.mjs';
import {commanded,exchange} from './exchange-waves.mjs';
import {complete} from './conveyor.mjs';

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const total=(s,air)=>s.slots.filter(Boolean).concat(air.map(([,a])=>a)).sort((a,b)=>a-b);

// Could all demands receive distinct physical tokens, including repeated
// forms? Force one edge at a time. A unique surviving form is a prediction
// conditional on conserved stock, not a reading of the occluded glyph.
export function allotment(goals,slots){
  const tokens=slots.filter(Boolean);
  const compatible=goals.map(({k,want})=>tokens.flatMap((u,i)=>
    (want<0?u!==slots[k]:u===want)?[i]:[]));
  function injective(rank,fixed){
    const owner=new Map([[fixed,rank]]);
    function place(i,seen){
      for(const j of compatible[i]){
        if(j===fixed||seen.has(j))continue;
        seen.add(j);
        if(!owner.has(j)||place(owner.get(j),seen)){owner.set(j,i);return true}
      }
      return false;
    }
    return compatible.every((_,i)=>i===rank||place(i,new Set()));
  }
  return goals.map(({k,want},i)=>{
    if(want>0)return {k,want};
    const possible=[...new Set(compatible[i].filter(j=>injective(i,j)).map(j=>tokens[j]))];
    return {k,want:possible.length===1?possible[0]:-1,possible};
  });
}

export function contract(m,s=m.s){
  const demands=m.chart.goals;
  const goals=m.infer?allotment(demands,s.slots):demands;
  return {...m.chart,goals};
}
function observation(s,air=[]){
  return {x:s.x,stock:s.slots,air};
}
export function projection(m,c,options){
  const id=numberOf(c);
  if(id!==6&&id!==7)return;
  const s=m.s,chart=contract(m);
  const move=id===6?commanded(chart,s,m.point,c.data.x,c.data.y):undefined;
  if(move===null)return;
  const z=id===7?{state:m.initial,waves:[],events:[]}:exchange(chart,s,move,options);
  if(!z)return;
  const trace=[];
  if(move){
    const dx=Math.sign(move.q-s.x[move.i])*chart.s;
    for(let i=s.x[move.i];i!==move.q;i+=dx){
      const x=s.x.slice();
      x[move.i]=i+dx;
      trace.push(observation({x,slots:s.slots}));
    }
    let slots=s.slots.slice();
    for(const batch of z.waves){
      const air=[];
      for(const t of batch){slots[t.a]=0;air.push([t.id,t.token])}
      trace.push(observation({x:z.state.x,slots},air));
      slots=slots.slice();
      for(const t of batch)slots[t.b]=t.token;
      trace.push(observation({x:z.state.x,slots}));
      slots=slots.slice();
    }
  }else trace.push(observation(z.state));
  const exposed=chart.goals.filter(g=>g.possible&&g.want>0&&z.events.some(t=>t.a===g.k));
  const signs=chart.goals.filter(g=>g.want>0&&!g.possible&&z.state.slots[g.k]);
  const goal=complete(chart.goals,z.state);
  return {...z,trace,move,exposed,signs,goal,chart,kind:id===7?'restart':move?'move':'idle'};
}
// Explore a contested command without consulting private ordering. A cap
// or a cycle in any branch makes the entire answer indeterminate.
export function outcomes(m,c){
  const queue=[new Map()],answers=[];
  for(const choices of queue){
    let split=false;
    const z=projection(m,c,{arbitrate:(key,sets)=>{
      if(choices.has(key))return choices.get(key);
      split=true;
      for(const t of sets)queue.push(new Map(choices).set(key,t));
    }});
    if(queue.length>128||!split&&!z)return [];
    if(z)answers.push({...z,choices});
  }
  return answers;
}
export function scopedQuestions(m,possible){
  if(!possible.length)return [];
  const base=questions(m,possible[0]);
  if(possible.length===1)return base;
  return [base[0],base[3],{laws:['transmission','reservation'],coherences:['C06','C21','C22','C23'],
    relation:'exclusive-transfers',expect:possible.map(t=>[t.trace,t.goal]),onCredit:true,
    read:(v,n,w)=>v&&[v.trace,w],compare:(a,b)=>b.some(t=>same(a,t)),
    rival:'simultaneous services can duplicate a donor or overwrite a recipient'}];
}
export function receipt(m,next,credit){
  let film=next.film??[];
  if(credit&&next.o.state!=='WIN')film=film.slice(0,-1);
  if(!film.length&&!credit)film=[next.rows];
  const trace=[],shown=new Map(),inventories=new Set();
  let last;
  for(const rows of film){
    const v=readLoads(rows,m.chart,{inFlight:true});
    if(!v)return;
    const obs=observation(v.state,v.air);
    if(!same(trace.at(-1),obs))trace.push(obs);
    inventories.add(total(v.state,v.air).join());
    last=v;
    for(const [i,t]of v.marks.entries())if(!v.state.slots[i])shown.set(i,t);
  }
  if(!last)return;
  return {trace,shown,last,stock:[...inventories]};
}
export function questions(m,z){
  const arrival={laws:['passage'],coherences:['C04','C05','C11'],onCredit:true};
  const batch={laws:['transmission'],coherences:['C06','C21','C22','C23'],onCredit:true};
  const demand={laws:['reservation'],coherences:['C10','C13','C17','C27'],onCredit:true};
  const path=a=>a.filter((u,i)=>!i||!same(a[i-1].x,u.x)).map(t=>t.x);
  const air=a=>a.map(t=>t.air).filter(t=>t.length);
  const q=[
    {...arrival,relation:'moving-span',expect:path(z.trace),read:v=>v&&path(v.trace),
      rival:'a click on the body is sufficient or its centre goes to the pointer'},
    {...batch,relation:'synchronous-lifts',expect:air(z.trace),read:v=>v&&air(v.trace),
      rival:'a released seat can be filled in the very same wave'},
    {...batch,relation:'ordered-loads',expect:z.trace.map(t=>t.stock),read:v=>v&&v.trace.map(t=>t.stock),
      rival:'transfers also occur during travel, or they stop after one deposit'},
    {...batch,relation:'conserved-supply',expect:[total(m.s,[]).join()],read:v=>v?.stock,
      rival:'a missing token has been destroyed or cloned'},
    {...demand,relation:'all-demands',expect:z.goal,read:(_,n,w)=>w,
      rival:'a correct partial order or removal of all external supplies ends the task'}
  ];
  if(z.signs.length)q.push({...demand,relation:'occupied-rank',expect:z.signs.map(g=>
    g.want===z.state.slots[g.k]?g.want:-1),read:v=>v&&z.signs.map(g=>v.last.marks[g.k]),
    rival:'a wrong delivery is prohibited, or permanently changes the requirement'});
  for(const {k,want} of z.exposed)q.push({...demand,subject:{rank:k},relation:'predicted-under-load',
    expect:want,read:v=>v?.shown.get(k),rival:'another supply may appear or the receiver is generic'});
  return q;
}
