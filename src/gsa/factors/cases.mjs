// Induce an executable relation from cases, never from their names.
// Each field is a finite list of observations. A list can contain
// components, attributes of neighbors or successive events. Missing
// observations are different from a list observed to be empty.
import {requirements,testRequirements,separate} from './requirements.mjs';
import {grouping,descriptors,multiplicity,combineCounts,countAnswer,jointLoss,witness} from './grouping.mjs';
export function describe(xs){
  const counts=new Map(),adjacent=new Set();
  let groups=0;
  for(const [i,x]of xs.entries()){
    if(!i||x!==xs[i-1])groups++;
    else adjacent.add(x);
    counts.set(x,1+(counts.get(x)??0));
  }
  return {counts,adjacent,first:xs[0],last:xs.at(-1),size:xs.length,
    groups,distinct:counts.size,reflection:xs.every((x,i)=>x===xs.at(-1-i))};
}
function measure(row,term){
  const {field,op,token}=term;
  if(!Object.hasOwn(row,field))return;
  const a=row[field];
  if(op==='multiplicity')return a.profile&&multiplicity(a.profile,term);
  if(op==='count')return a.counts.get(token)??0;
  if(op==='adjacent')return a.adjacent.has(token);
  if(op==='includes')return a.counts.has(token);
  return a[op];
}
function truth(row,atom){
  const a=measure(row,atom.left);
  const b=atom.right?measure(row,atom.right):atom.value;
  if(a===undefined||b===undefined)return;
  return atom.test==='equal'?a===b:a>=b;
}
const prepare=(fields,groups=false)=>Object.fromEntries(Object.entries(fields).map(([k,v])=>
  [k,groups?{...describe(v),profile:grouping(v)}:describe(v)]));
function evaluate(program,read){
  if(program.join==='count')return countAnswer(program,read);
  if(program.product){
    const v=testRequirements(program.product,program.tests.map(read));
    return v==null?undefined:program.labels[+v];
  }
  const a=read(program.tests[0]);
  const b=program.join?read(program.tests[1]):false;
  if(a===undefined||b===undefined)return;
  const index=program.join==='both'?a&&b:program.join==='either'?a||b:
    program.join==='same'?a===b:program.join==='except'?a&&!b:a;
  return program.labels[+index];
}
export function apply(program,fields){
  const row=prepare(fields,program.groups);
  return evaluate(program,t=>truth(row,t));
}
// Generate candidate measurements from the training set alone. Costs
// grow with the number of literals and with conjunctions. Keep separate
// expressions even if the current cases fail to distinguish them.
function grammar(rows,options){
  const list=[];
  function add(test,cost){
    let bits=0n;
    for(let i=0;i<rows.length;i++){
      const v=truth(rows[i],test);
      if(v==null)return;
      if(v)bits|=1n<<BigInt(i);
    }
    if(bits&&bits!==all)list.push({bits,test,cost});
  }
  const all=(1n<<BigInt(rows.length))-1n;
  const comparisons=(left,right,cost)=>add({left,right,test:'equal'},cost);
  const numeric=(left,cost)=>{
    const available=[...new Set(rows.map(r=>measure(r,left)))].sort((a,b)=>a-b);
    const candidates=available.length<=16?available:available.filter((_,i)=>i%Math.ceil(available.length/16)===0);
    for(const value of candidates){
      add({left,value,test:'equal'},cost);
      if(value>available[0])add({left,value,test:'atLeast'},cost+1);
    }
  };
  const fields=Object.keys(rows[0]).filter(k=>rows.every(r=>Object.hasOwn(r,k)));
  const nominal=[],quantities=[];
  for(const field of fields){
    const domain=[...new Set(rows.flatMap(r=>[...r[field].counts.keys()]))];
    if(!domain.length)continue;
    const term=(op,token)=>({field,op,...token!==undefined&&{token}});
    const labels=['first','last'].map(k=>term(k));
    const amounts=['size','distinct','groups'].map(k=>term(k));
    const ordered=!options.noOrder&&!options.bags?.includes(field);
    if(ordered){
      add({left:term('reflection'),test:'equal',value:true},7);
      comparisons(...labels,4);
      for(const old of nominal)for(const t of labels)comparisons(old,t,5);
      nominal.push(...labels);
    }
    if(!options.noAmount){
      if(options.sampleLaws)for(const term of descriptors(field,rows.map(r=>r[field].profile),ordered))
        numeric(term,11);
      for(const x of amounts){
        if(!ordered&&x.op==='groups')continue;
        numeric(x,8);
        for(const y of quantities)comparisons(x,y,6);
        quantities.push(x);
      }
    }
    if(options.noToken||domain.length>32)continue;
    for(const token of domain){
      add({left:term('includes',token),test:'equal',value:true},5);
      if(ordered){
        for(const t of labels)add({left:t,test:'equal',value:token},7);
        add({left:term('adjacent',token),test:'equal',value:true},8);
      }
      if(!options.noAmount)numeric(term('count',token),9);
    }
  }
  return list.sort((a,b)=>a.cost-b.cost);
}
// An induction over all available attributes is only used after no
// one- or two-term explanation survives. Preserve interchangeable
// measurements in every tied minimal cover until a new case splits them.
function products(tests,cases,labels){
  const facts=cases.map((_,i)=>tests.map(t=>!!(t.bits&(1n<<BigInt(i)))));
  const solutions=[];
  for(const [j,label]of labels.entries()){
    const rows=cases.map((t,i)=>({ref:i,accepted:t.label===label,facts:facts[i]}));
    const result=requirements(rows);
    if(result.status!=='proposed')continue;
    const used=new Map();
    const local=i=>{
      if(!used.has(i))used.set(i,used.size);
      return used.get(i);
    };
    const alternatives=result.alternatives.map(a=>a.map(t=>({...t,
      terms:t.terms.map(({j,expected})=>({j:local(j),expected}))})));
    const cost=4*(result.width-1)+Math.min(...result.alternatives.map(a=>
      a.reduce((k,t)=>k+Math.min(...t.terms.map(v=>tests[v.j].cost)),0)));
    solutions.push({cost,labels:[labels[1-j],label],join:'product',
      tests:[...used.keys()].map(i=>tests[i].test),product:{...result,alternatives}});
  }
  return solutions;
}
// Identify counterexamples on the table supplied by the environment.
// Removal of a predicate is a new hypothesis, not a new labelled example.
export function isolateCase(program,cases,query){
  const measure=fields=>{
    const row=prepare(fields,program.groups);
    return program.tests.map(t=>truth(row,t));
  };
  const rows=cases.map(({fields,label},ref)=>({ref,facts:measure(fields),accepted:label===program.labels[1]}));
  const test=measure(query);
  const tests=program.product?.alternatives??[program.tests.map((_,j)=>({terms:[{j}]}))];
  const controls=tests.map(alt=>{
    const representatives=alt.map(t=>t.terms[0].j);
    return separate(rows,representatives).map((t,i)=>({...t,aliases:alt[i].terms.map(v=>v.j)}));
  });
  return {test,controls,complete:controls.every(g=>g.every(t=>t.witness)),
    competing:program.product?.alternatives.length??1};
}
export function induceCases(cases,options={}){
  if(!cases.length||cases.length>1024)return;
  const labels=[...new Set(cases.map(x=>x.label))];
  if(labels.length!==2||labels.some(x=>x==null))return;
  const rows=cases.map(x=>prepare(x.fields,options.sampleLaws));
  const all=(1n<<BigInt(rows.length))-1n;
  const target=cases.reduce((n,x,i)=>x.label===labels[1]?n|1n<<BigInt(i):n,0n);
  const complement=all^target;
  const tests=grammar(rows,options),solutions=[];
  function attempt(bits,cost,a,join,b){
    if(bits!==target&&bits!==complement)return;
    const ordered=bits===target?labels:labels.slice().reverse();
    solutions.push({cost,labels:ordered,tests:b?[a.test,b.test]:[a.test],...join&&{join}});
  }
  for(const a of tests)attempt(a.bits,a.cost,a);
  const pairs=options.noJoin||solutions.length&&!options.all?[]:tests.slice(0,options.limit??144);
  for(let i=0;i<pairs.length;i++)for(let j=i+1;j<pairs.length;j++){
    const a=pairs[i],b=pairs[j],x=a.bits,y=b.bits;
    if(x===y||x===(all^y))continue;
    const cost=a.cost+b.cost+4;
    attempt(x&y,cost,a,'both',b);
    attempt(x|y,cost,a,'either',b);
    attempt(x&(all^y),cost+1,a,'except',b);
    attempt(y&(all^x),cost+1,b,'except',a);
    attempt(all^(x^y),cost+2,a,'same',b);
  }
  if(!solutions.length&&options.products&&!options.noJoin&&tests.length<=512&&rows.length<=256)
    solutions.push(...products(tests,cases,labels));
  if(options.sampleLaws&&!options.noJoin&&(!solutions.length||options.all))
    solutions.push(...combineCounts(tests,target,labels,rows.length));
  if(!solutions.length)return;
  if(options.sampleLaws)for(const program of solutions)program.groups=true;
  solutions.sort((a,b)=>a.cost-b.cost);
  return {solutions,atoms:tests.length,paired:pairs.length,examples:cases.length};
}
export function infer(model,fields){
  if(!model)return;
  let best,rival,total=0,other=0,ties=0,dissent=0;
  const row=prepare(fields,model.solutions.some(t=>t.groups)),memo=new Map();
  const value=t=>{
    if(!memo.has(t))memo.set(t,truth(row,t));
    return memo.get(t);
  };
  for(const program of model.solutions){
    const label=evaluate(program,value);
    if(label===undefined&&(program.product||program.join==='count')&&(!best||program.cost<=best.program.cost))return;
    if(label===undefined)continue;
    best??={program,label};
    total++;
    const split=label!==best.label;
    if(split){
      rival??={program,label};
      other++;
    }
    if(best.program.cost===program.cost){ties++;dissent+=Number(split)}
  }
  if(!best)return;
  return {...best,...rival&&{rival},total,other,ties,dissent,examples:model.examples};
}
// If a population is itself being checked, withhold one whole
// context at a time. Do not turn a single disputed site into a rule.
// A tie between incompatible explanations remains a real ambiguity.
export function caseExperiment(model,query){
  const answer=infer(model,query);
  if(!answer||answer.dissent)return;
  const program=answer.program,probe=witness(model.solutions.filter(t=>t.cost===program.cost),query,apply);
  const joint=program.tests.length>1&&jointLoss(values=>evaluate(program,t=>{
    const i=program.tests.indexOf(t);
    if(i>=0)return values[i];
    const j=program.alternatives?.findIndex(group=>group.includes(t));
    if(j>=0)return values[j];
  }),program.tests.length);
  return {probe,joint};
}
export function contrastGroups(cases,context,options={}){
  const groups=new Map();
  for(const t of cases){
    const k=context(t);
    if(!groups.has(k))groups.set(k,[]);
    groups.get(k).push(t);
  }
  if(groups.size<3||groups.size>64||cases.length>512)return [];
  const answers=new Map();
  for(const omit of [undefined,...groups.keys()]){
    const training=omit===undefined?cases:cases.filter(t=>context(t)!==omit);
    if(!training.length)continue;
    const model=induceCases(training,options);
    if(!model)continue;
    const program=model.solutions[0],predicted=[],labels=new Map(),errors=[];
    for(const [i,t] of cases.entries()){
      const answer=infer(model,t.fields);
      if(!answer||answer.dissent)break;
      predicted.push(answer.label);
      if(answer.label!==t.label)errors.push(i);
      else if(context(t)!==omit){
        const label=t.label;
        if(!labels.has(label))labels.set(label,new Set());
        labels.get(label).add(context(t));
      }
    }
    if(predicted.length!==cases.length||labels.size<2||Math.min(...[...labels.values()].map(g=>g.size))<2)continue;
    const k=JSON.stringify(predicted);
    const score=cases.length-errors.length-program.cost*.2;
    if(!answers.has(k)||answers.get(k).score<score){
      answers.set(k,{program,predicted,errors,score,training:training.length,groups:groups.size,
        included:omit===undefined?groups.size:groups.size-1,...omit!==undefined&&{omit}});
    }
    if(!errors.length)break;
  }
  return [...answers.values()].sort((a,b)=>b.score-a.score);
}
// Some demonstrations associate a unique answer with a measured
// property of a set. Fit a key and keep tied keys. This also works
// for more than two classes, including single exemplars per class.
// All values at test time must have been observed on the exemplar side.
export function matchCases(examples,queries,options={}){
  if(!examples.length||!queries.length)return;
  const programs=[];
  const training=examples.map(x=>prepare(x.fields)),test=queries.map(x=>prepare(x.fields));
  if(new Set(examples.map(x=>x.label)).size<2)return;
  for(const field of Object.keys(training[0])){
    const ops=[...!options.noAmount?['size','distinct']:[],
      ...!options.noOrder?['first','last',...!options.noAmount?['groups']:[]]:[]];
    for(const op of ops){
      const left={field,op},keys=training.map(x=>measure(x,left)),needs=test.map(x=>measure(x,left));
      if(options.noAmount&&options.quantities?.includes(field))continue;
      if(keys.includes(undefined)||needs.includes(undefined))continue;
      const seen=new Map();
      let conflict=false;
      for(const [i,k]of keys.entries()){
        if(seen.has(k)&&examples[i].label!==examples[seen.get(k)].label){conflict=true;break}
        seen.set(k,i);
      }
      if(conflict||needs.some(k=>!seen.has(k)))continue;
      const indices=needs.map(k=>seen.get(k)),coverage=new Set(indices).size;
      if(coverage<2)continue;
      programs.push({left,keys,needs,indices,coverage,labels:indices.map(i=>examples[i].label)});
    }
  }
  programs.sort((a,b)=>b.coverage-a.coverage);
  const claim=programs[0];
  if(!claim)return;
  const tied=programs.filter(r=>r.coverage===claim.coverage);
  const dissent=tied.filter(t=>t.labels.some((k,i)=>k!==claim.labels[i]));
  return {claim,conflicts:dissent.length,alternatives:tied.slice(1)};
}
