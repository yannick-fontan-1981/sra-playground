// Compare two parts of a model by what is required to be the same
// and what must differ. No caller selects an implementation. The slots
// discovered offline range over columns of labels in the present table.
import {signatures} from './pair-signatures.mjs';

const cap=32;
const sameCount=t=>t.agree.filter(Boolean).length;
const forward=rows=>rows.filter(([i,j])=>i<j);
const labels=(cols,n)=>{
  if(cols.length===1)return cols[0];
  const ids=new Map();
  return Array.from({length:n},(_,i)=>{
    const tuple=cols.map(c=>c[i]).join(',');
    if(!ids.has(tuple))ids.set(tuple,ids.size);
    return ids.get(tuple);
  });
};

// The ordering counts projections required by the ports. A single
// operation is cheaper than two operations and a join. If the equal
// keys must share one port, encode their tuple without losing a value.
function expense(shape,nEqual){
  const casts=shape.roles.filter(k=>!k.endsWith(':seq')).length;
  return shape.roles.length+casts+Number(sameCount(shape)<nEqual);
}
function matches(shape,eq,ne){
  const n=sameCount(shape);
  return (eq?n>0&&n<=eq:!n)&&shape.agree.length-n===ne;
}
function findPair(q,eq,ne,report){
  const possible=signatures.pairs.filter(s=>matches(s,eq,ne))
    .sort((a,b)=>expense(a,eq)-expense(b,eq));
  for(const shape of possible){
    report.lookups++;
    const form=q.lookup(shape.out,shape.roles,true);
    if(form)return {form,shape};
  }
}
function seek(q,eq,ne,report,options){
  const single=findPair(q,eq,ne,report);
  if(single)return {single};
  if(!eq||!ne||options.flatRelations)return;
  const left=findPair(q,eq,0,report);
  if(!left)return;
  const right=findPair(q,0,ne,report);
  if(!right)return;
  for(const shape of signatures.joins){
    report.lookups++;
    const form=q.lookup(shape.out,shape.roles,true);
    if(form)return {left,right,join:{form,shape}};
  }
}

export function compareColumns(q,equal,different,effort,options={}){
  const {budget,limit}=effort;
  const columns=[...equal,...different],n=columns[0]?.length;
  const report={rows:n,same:equal.length,different:different.length,lookups:0,operations:[]};
  function done(status,pairs){
    report.status=status;
    return {status,pairs,report};
  }
  if(!Number.isInteger(n)||n<1||n>cap||equal.length>4||different.length>2||
    columns.some(col=>!Array.isArray(col)||col.length!==n||!Array.from(col).every(Number.isSafeInteger)))
    return done('outside');
  // Bound discovery before reading any executable port.
  if(budget.tests<signatures.pairs.length+signatures.joins.length+n*columns.length)return done('budget');
  const program=seek(q,equal.length,different.length,report,options);
  const calls=program?.single?1:program?3:0;
  // Method discovery is metered separately from executing the operations.
  // A join sees at most n(n-1)/2 edges. The ledger charges each invocation.
  const tests=report.lookups+n*columns.length;
  budget.tests-=tests;
  report.checks=tests;
  if(q.cost.branches+calls>limit)return done('budget');
  if(!program)return done('missing');
  let reason;
  function invoke({form},args){
    const values=Object.fromEntries(form.inputs.map((k,i)=>[k,args[i]]));
    const r=q.ask(form.output,values,'relation');
    const event={term:form.output,status:r.status};
    report.operations.push(event);
    if(r.status!=='found'){reason=r.status;return}
    const edges=forward(r.value);
    event.edges=edges.length;
    return edges;
  }
  function evaluate(part,eq,ne){
    const {shape}=part;
    const split=sameCount(shape)-1;
    const keys=split<0?[]:[...eq.slice(0,split),labels(eq.slice(split),n)];
    let i=0,j=0;
    const src=shape.agree.map(x=>x?keys[i++]:ne[j++]);
    const args=shape.slots.map((k,p)=>shape.roles[p].endsWith(':seq')?src[k]:src[k].map(v=>[v]));
    return invoke(part,args);
  }
  let output;
  if(program.single)output=evaluate(program.single,equal,different);
  else{
    const a=evaluate(program.left,equal,[]);
    if(!a)return done(reason);
    const b=evaluate(program.right,[],different);
    if(!b)return done(reason);
    const right=program.join.shape.transpose?b.map(([i,j])=>[j,i]):b;
    output=invoke(program.join,[a,right]);
  }
  return output?done('found',output):done(reason);
}

// A column of the same observation has one identity across forecasts.
// A different label in that column is relevant only for a measurable
// attribute. Pairing uses local row indices, never absolute commands.
export function witnesses(predictions,observed,measured,compare){
  const modes=predictions.length;
  const admitted=[...new Set(measured)].sort((a,b)=>a-b);
  const width=Math.floor(cap/(modes+1));
  if(!width||predictions.some(p=>p.length!==observed.length)||
    admitted.some(i=>!Number.isSafeInteger(i)||i<0||i>=observed.length))
    return {status:'outside'};
  const value=predictions.map(()=>-1);
  for(let start=0;start<admitted.length;start+=width){
    const ids=admitted.slice(start,start+width);
    const rows=[...predictions,observed];
    const fields=rows.flatMap(()=>ids);
    const labels=rows.flatMap(row=>ids.map(i=>row[i]));
    const comparison=compare([fields],[labels]);
    if(comparison.status!=='found')return {status:comparison.status};
    for(const [a,b]of comparison.pairs){
      if(b<modes*ids.length||a>=modes*ids.length)continue;
      const j=Math.floor(a/ids.length),i=ids[a%ids.length];
      if(value[j]<0||i<value[j])value[j]=i;
    }
    if(value.every(v=>v>=0))break;
  }
  return {status:'found',value};
}

export function attachComparison(q,options,budget,allowance,emit){
  // Link discovery is a reader experiment only. The old direct version
  // makes the same judgement locally without searching this repertoire.
  if(options.direct)return;
  const compare=(equal,different,source)=>{
    const limits={budget,limit:allowance()};
    const r=compareColumns(q,equal,different,limits,options);
    if(emit)emit({kind:'relation',source,report:r.report,equal,different,pairs:r.pairs});
    q.records.push({term:'relation.pairs',source,status:r.status,
      used:[],branches:0,composition:r.report,value:r.pairs});
    return r;
  };
  if(options.relateFrames)
    q.distinguish=(a,b)=>compare(a,b,'ranking');
  if(options.relateReadings)
    q.witnesses=(rows,current,seen,source)=>{
      const answer=witnesses(rows,current,seen,(a,b)=>compare(a,b,source));
      if(emit)emit({kind:'reading',source,rows,current,seen,answer});
      q.records.push({term:'relation.firstMismatch',source,status:answer.status,
        used:[],branches:0,value:answer.value});
      return answer;
    };
}

export function contradictions(q,predictions,actual,seen,source){
  if(q.witnesses)return q.witnesses(predictions,actual,seen,source);
  return q.ask('evidence.counterexample',{
    'evidence.forecasts':predictions,'evidence.return':actual,'evidence.measured':seen
  },source);
}
