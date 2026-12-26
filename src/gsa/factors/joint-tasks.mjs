// Simultaneous finite objectives. Progress can be irrevocable, shared,
// or lost to a competing objective. Compute cost to completion twice,
// with and without allowing sacrifices. Do not infer impossibility from
// a truncated search. The same graph serves proposals and repairs.
import {advance,completed} from './prefixes.mjs';
import {externalScale} from './quantity.mjs';
import {witness} from './witness.mjs';

export function step(words,at,letter,interrupt=true){
  const next=advance(words,at,letter,interrupt);
  const gained=[],erased=[],secured=[];
  for(const [i,v]of next.entries()){
    if(v>at[i])gained.push(i);
    if(v<at[i])erased.push(i);
    if(v===words[i].length)secured.push(i);
  }
  return {next,gained,erased,secured,complete:secured.length===words.length};
}
function distances(goal,field,preserve){
  goal[field]=0;
  const queue=[goal];
  for(const v of queue){
    for(const e of v.parents){
      if(e.from[field]!=null||preserve&&e.erased.length)continue;
      e.from[field]=v[field]+1;
      queue.push(e.from);
    }
  }
}
export function futures(words,interrupt=true,limit=20000){
  if(!words.length||!words.every(w=>w.length))return;
  const end=words.map(w=>w.length),start=words.map(()=>0);
  const nodes=new Map();
  const add=at=>{
    const key=String(at);
    if(!nodes.has(key))nodes.set(key,{at,edges:[],parents:[]});
    return nodes.get(key);
  };
  const root=add(start);
  let count=0;
  for(const from of nodes.values()){
    const letters=new Set(words.map((w,i)=>w[from.at[i]]).filter(c=>c!=null));
    for(const letter of letters){
      if(++count>limit)return;
      const result=step(words,from.at,letter,interrupt);
      const to=add(result.next);
      const e={from,to,letter,...result};
      from.edges.push(e);to.parents.push(e);
    }
  }
  const goal=nodes.get(String(end));
  if(!goal)return;
  distances(goal,'cost',false);
  distances(goal,'retained',true);
  const inspect=at=>{
    let v=nodes.get(String(at));
    if(v?.cost==null)return;
    const {cost,retained}=v;
    const effects=v.edges.map(e=>({letter:e.letter,after:e.next,lost:e.erased,added:e.gained,
      distance:e.to.cost??null,optimal:e.to.cost===cost-1}));
    const path=[];
    while(v!==goal){
      const e=v.edges.find(e=>e.to.cost===v.cost-1);
      path.push(e.letter);v=e.to;
    }
    return {cost,retained:retained??null,effects,path};
  };
  return {inspect,cost:root.cost,states:nodes.size,transitions:count};
}

export function predict(words,at,letter,interrupt,allowance){
  const effect=step(words,at,letter,interrupt);
  const renewal=!effect.complete&&allowance?.remaining===1;
  const next=renewal?at.map(()=>0):effect.next;
  const remaining=allowance&&!effect.complete?(renewal?allowance.capacity:allowance.remaining-1):undefined;
  return {...effect,next,renewal,remaining};
}

// Recover from a proved shortfall after learning something. Compare
// costs after undo and restart, not just the extent already completed.
// An undo presumes that the preceding observation cost one unit.
export function reconsider(report,previous){
  const {allowance,cost,startCost}=report;
  if(!allowance||cost<=allowance.remaining)return;
  const {capacity,remaining}=allowance;
  if(previous?.cost!=null&&previous.cost<=remaining+1&&previous.cost<startCost&&
    (previous.allowance==null||previous.allowance.capacity===capacity&&previous.allowance.remaining===remaining+1))
    return {host:'undo',cost:previous.cost};
  if(startCost<=capacity)return {host:'reset',cost:startCost};
}

// A repeatable external mark can constrain a decision. The count is
// independent of the search horizon. A shortfall remains a hypothesis
// until replenishment or loss of the scene can be observed.
export function compare(active,scene,at,interrupt,counter){
  const {words,lines,alphabet}=active;
  const k=interrupt?'loss':'retention';
  if(!Object.hasOwn(active,k))active[k]=futures(words,interrupt)??null;
  const graph=active[k],view=graph?.inspect(at);
  if(!view)return;
  const meter=externalScale(counter,scene,lines.map(t=>t.box));
  const {cost,retained,path}=view;
  const report={cost,preserving:retained,states:graph.states,startCost:graph.cost,
    moves:view.effects.map(t=>({...t,letter:alphabet.indexOf(t.letter)}))};
  if(meter){
    const {remaining,capacity,seen}=meter;
    report.allowance={remaining,capacity,seen,shortfall:Math.max(0,cost-remaining)};
  }
  return {path,meter,report};
}

// Anything that advances is evidence, even a different objective from
// the intended one. Credit and an unrequested renewal of the allowance
// have different implications for the mapping of controls.
export function inverse(words,at,after){
  if(!after||after.length!==at.length||after.some(v=>v==null))return;
  const asked=[...new Set(words.map((w,i)=>w[at[i]]).filter(x=>x!=null))];
  if(String(at)===String(after))return {excluded:asked};
  const candidates=[];
  for(const x of asked){
    const loss=String(advance(words,at,x,true))===String(after);
    const hold=String(advance(words,at,x,false))===String(after);
    if(loss||hold)candidates.push({letter:x,interrupt:loss===hold?undefined:loss});
  }
  if(candidates.length===1)return candidates[0];
}

// Recognize the old display by its glyph geometry, independently of
// which positions or colors we expected to be active.
function sameWord(scene,g){
  for(const t of g.items){
    const [x,y,r,b]=t.bbox,colors=new Map();
    for(let j=y;j<=b;j++)for(let i=x;i<=r;i++){
      const z=Math.floor((j-y)/t.scale)*t.a+Math.floor((i-x)/t.scale);
      const mark=t.tokens[z]>=0,v=scene.rows[j]?.[i];
      if(v==null||colors.has(mark)&&colors.get(mark)!==v)return false;
      colors.set(mark,v);
    }
    if(colors.size!==2||colors.get(true)===colors.get(false))return false;
  }
  return true;
}
export function checkProgress(lines,effect,meter,scene,credit,film){
  const read=n=>lines.map(t=>completed(n,t));
  const flash=credit&&witness(film,n=>{
    if(!lines.every(g=>sameWord(n,g)))return;
    const at=read(n);
    if(at.every(v=>v!=null))return at;
  },String);
  const observed=credit?flash?.data:scene&&read(scene);
  const visible=!!observed&&observed.every(v=>v!=null);
  const amount=!credit&&scene&&meter?meter.read(scene):undefined;
  const progress=visible?String(observed)===String(effect.next):undefined;
  const allowance=amount!=null?effect.remaining===amount:undefined;
  const award=effect.complete===credit;
  return {observed,frames:flash?.indices,amount,award,progress,allowance,
    compatible:award&&progress!==false&&allowance!==false&&(credit||visible)};
}
