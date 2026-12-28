import {unit,at} from './factors/scene.mjs';

// A public window moves with the body. The other axis is fixed by the
// proposed transverse test. Keep colour equality across the two instants.
const axes=[[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
const cells=[...axes,...axes.slice(1).map(([x,y])=>[2*x,2*y])];
const times=['now','before'];
export function reader({h,side,rows,before}){
  const vectors=[unit[+h.command.at(-1)],unit[+side.at(-1)]];
  const local=(p,[x,y],d)=>at(at(p,vectors[0],x*d),vectors[1],y*d);
  const cache=new Map();
  return (time,index)=>{
    const id=time+index;
    if(!cache.has(id)){
      const frame=time==='now'?rows:before;
      const centre=local(h.dest,cells[index],h.d);
      cache.set(id,axes.map(offset=>{
        const [x,y]=local(centre,offset,(h.d-1)/2);
        return frame?.[y]?.[x]??null;
      }));
    }
    return cache.get(id);
  };
}
export function capture(context){
  const get=reader(context),classes=new Map();
  return times.map(time=>cells.map((_,index)=>get(time,index).map(v=>{
    if(v===null)return null;
    if(!classes.has(v))classes.set(v,classes.size);
    return classes.get(v);
  })));
}
export const replay=tape=>(time,index)=>tape[times.indexOf(time)][index];
export function validTape(tape){
  return Array.isArray(tape)&&tape.length===2&&tape.every(frame=>Array.isArray(frame)&&
    frame.length===cells.length&&frame.every(p=>Array.isArray(p)&&p.length===axes.length&&
      p.every(v=>v===null||Number.isInteger(v)&&v>=0&&v<2*cells.length*axes.length)));
}

// Typed, bounded language. A term fetches two regions, optionally projects
// one scalar across a region, compares aligned samples and reduces a mask.
function* terms(){
  for(const time of times)for(const [i,offset] of cells.entries()){
    const left={time,offset};
    for(const other of times)for(const [j,target] of cells.entries()){
      if(other===time&&j>i)continue;
      const right={time:other,offset:target};
      for(const project of ['centre','aligned']){
        if(project==='aligned'&&j===i&&time===other)continue;
        yield {left,right,project,compare:'different',reduce:'count'};
      }
    }
  }
}
function index(offset){return cells.findIndex(([x,y])=>x===offset[0]&&y===offset[1]);}
export function measure(term,get){
  const a=get(term.left.time,index(term.left.offset)),b=get(term.right.time,index(term.right.offset));
  let total=0;
  for(let i=0;i<a.length;i++){
    const other=b[term.project==='centre'?0:i];
    if(a[i]===null||other===null)return null;
    if(a[i]!==other)total++;
  }
  return total;
}
function price(term){
  const radius=({offset:[x,y]})=>Math.abs(x)+Math.abs(y);
  return radius(term.left)+radius(term.right)+Number(term.left.time!==term.right.time)+
    Number(term.project==='aligned');
}
export function execute(program,get,{omit=-1}={}){
  const trace=[];
  let node=program;
  while(node?.measure){
    const value=trace.length===omit?null:measure(node.measure,get);
    trace.push({measure:node.measure,value,threshold:node.threshold});
    if(value===null)return {switchRoute:false,missing:true,trace};
    node=value>=node.threshold?node.yes:node.no;
  }
  return {switchRoute:node==='switch',trace};
}

// The learning criterion is a better supported procedure on a matched
// reset. A verified original and an unverified replacement is a hard veto.
function counts(ids,events){
  const gains=ids.filter(i=>events[i].gain).length;
  const losses=ids.filter(i=>events[i].loss).length;
  return {gains,losses,extra:ids.length-gains-losses};
}
const rank=(a,b)=>b.gains-a.gains||a.extra-b.extra||a.nodes-b.nodes||a.reads-b.reads||a.price-b.price;
const keep=()=>({program:'keep',gains:0,extra:0,nodes:0,reads:0,price:0});
function leaf(ids,events){
  const c=counts(ids,events);
  return c.losses||c.gains<2?keep():{...keep(),program:'switch',gains:c.gains,extra:c.extra};
}
function combine(test,left,right,n){
  if(!left.nodes&&!right.nodes&&left.program==='keep'&&right.program==='keep')return keep();
  return {program:{measure:test.term,threshold:test.threshold,yes:left.program,no:right.program},
    gains:left.gains+right.gains,extra:left.extra+right.extra,
    nodes:left.nodes+right.nodes+1,reads:left.reads+right.reads+n,
    price:left.price+right.price+price(test.term)};
}
function partitions(rows){
  const groups=new Map(),readers=rows.map(e=>replay(e.tape));
  let evaluated=0;
  for(const term of terms()){
    evaluated++;
    const values=readers.map(get=>measure(term,get));
    for(const threshold of new Set(values)){
      if(threshold===null||threshold===0)continue;
      const mask=values.map(v=>v===null?'-':v>=threshold?'1':'0').join('');
      if(!mask.includes('0')||!mask.includes('1'))continue;
      const old=groups.get(mask);
      if(!old||price(term)<price(old.term))groups.set(mask,{mask,threshold,term});
    }
  }
  return {tests:[...groups.values()],evaluated};
}
function children(ids,test){
  const yes=[],no=[];
  for(const i of ids){
    if(test.mask[i]==='1')yes.push(i);
    if(test.mask[i]==='0')no.push(i);
  }
  return [yes,no];
}

// Conditional acquisition: the second measurement may be different on
// either side of a failed split. It need not be taken on both branches.
export function synthesize(events){
  const ids=events.map((_,i)=>i);
  const {tests,evaluated}=partitions(events);
  const simple=[],roots=[];
  for(const test of tests){
    const [yes,no]=children(ids,test);
    const a=counts(yes,events),b=counts(no,events);
    const one=combine(test,leaf(yes,events),leaf(no,events),ids.length);
    if(one.gains)simple.push(one);
    const focus=Math.max(...[a,b].map(c=>c.gains/(1+c.losses+c.extra*.1)));
    if(a.gains>=2||b.gains>=2)roots.push({test,yes,no,focus});
  }
  // Explicit computation budget for the second round of induction.
  const frontier=roots.sort((a,b)=>b.focus-a.focus||price(a.test.term)-price(b.test.term)).slice(0,48);
  const refine=part=>{
    let best=leaf(part,events);
    if(counts(part,events).gains<2)return best;
    for(const test of tests){
      const [yes,no]=children(part,test);
      const option=combine(test,leaf(yes,events),leaf(no,events),part.length);
      if(rank(option,best)<0)best=option;
    }
    return best;
  };
  simple.sort(rank);
  const options=frontier.map(({test,yes,no})=>combine(test,refine(yes),refine(no),ids.length))
    .concat(simple).filter(o=>o.gains).sort(rank);
  const winner=options[0]??keep();
  const distinct=new Map();
  for(const o of options){
    const key=JSON.stringify(o.program);
    if(!distinct.has(key))distinct.set(key,o);
    if(distinct.size===12)break;
  }
  return {evaluated,partitions:tests.length,refined:frontier.length,
    simple:simple[0]??keep(),winner,options:[...distinct.values()]};
}
