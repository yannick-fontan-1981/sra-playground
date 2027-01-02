// A label can stand for a class of observations rather than a literal
// sample to reproduce. Describe sequences of attributes, including ones
// carried by parts *inside* a visible object. Never read a query label.
const entries=(d,k)=>d.get(k)??0;
const count=(a,f)=>a.reduce((n,t)=>n+Number(f(t)),0);
const same=(a,b)=>a.length===b.length&&a.every((t,i)=>t===b[i]);
function columns(records,g,o){
  const out=[];
  const add=(id,domain,price,values)=>out.push({id,domain,price,values});
  for(const k of Object.keys(records[0].fields)){
    const all=records.map(t=>t.fields[k]);
    if(all.some(x=>x==null))continue;
    if(all.every(Number.isSafeInteger)){add([k],'number',2,all);continue}
    if(!all.every(Array.isArray))continue;
    if(!g.spend('inspected',all.reduce((n,v)=>n+v.length+1,0)))return;
    const alphabet=new Set(all.flat());
    add([k,'size'],'number',1,all.map(v=>v.length));
    if(!o.noVariety)add([k,'distinct'],'number',2,all.map(v=>new Set(v).size));
    if(!o.noOrder&&!o.noSequence){
      add([k,'runs'],'number',2,all.map(v=>v.reduce((n,x,i)=>n+Number(i===0||x!==v[i-1]),0)));
      if(all.every(v=>v.length)){
        add([k,'start'],k,2,all.map(v=>v[0]));
        add([k,'end'],k,2,all.map(v=>v.at(-1)));
      }
    }
    if(!o.noFrequency&&alphabet.size<=16){
      const freq=all.map(v=>{
        const d=new Map();
        for(const item of v)d.set(item,entries(d,item)+1);
        return d;
      });
      for(const a of alphabet)add([k,'multiplicity',a],'number',3,freq.map(d=>entries(d,a)));
    }
  }
  if(!g.spend('formed',out.length*records.length))return;
  return out.filter(f=>new Set(f.values).size>1);
}

function code(values){
  let v=0n;
  for(const x of values)v=2n*v+BigInt(+x);
  return v;
}
function dictionary(values,labels){
  const d=new Map();
  for(const [i,label]of labels.entries()){
    const v=values[i];
    if(d.has(v)&&d.get(v)!==label)return;
    d.set(v,label);
  }
  return d;
}

// Generate equivalence relations in parallel over the examples. A
// hypothesis must cover every label. It can still abstain on the query.
// Distinct symbolic predicates are retained if they agree on all the
// examples, since that agreement may break on the next object.
export function induceClasses(records,g,o={}){
  if(!records.length||records.length>128||!g.spend('inspected',records.length))return;
  const labels=records.map(t=>t.label);
  const alphabet=[...new Set(labels)];
  if(alphabet.length<2||alphabet.includes(undefined)||records.length>128)return;
  const all=columns(records,g,o);
  if(!all||g.stats.cuts.length)return;
  const families=[];
  if(!g.spend('links',all.length*records.length))return;
  for(const f of all){
    const table=dictionary(f.values,labels);
    if(!table||table.size!==alphabet.length)continue;
    families.push({price:f.price,table:[...table],left:f.id,law:'partition'});
  }
  const tests=[];
  const add=(test,price,list)=>{
    if(new Set(list).size===2)tests.push({test,price,set:code(list)});
  };
  if(alphabet.length===2){
    for(const [i,f]of all.entries()){
      if(f.domain==='number')for(const value of new Set(f.values)){
        if(!g.spend('comparisons',records.length*2))return;
        add({left:f.id,op:'equal',value},f.price+2,f.values.map(v=>v===value));
        add({left:f.id,op:'above',value},f.price+2,f.values.map(v=>v>value));
      }
      if(!o.noComparison)for(const h of all.slice(0,i)){
        if(f.domain!==h.domain||!g.spend('comparisons',records.length))continue;
        add({left:f.id,op:'same',right:h.id},f.price+h.price,
          f.values.map((v,j)=>v===h.values[j]));
      }
    }
    if(g.stats.cuts.length)return;
    const target=code(labels.map(t=>t===alphabet[0])),mask=(1n<<BigInt(labels.length))-1n;
    const candidate=(set,cost,conditions)=>{
      const invert=set===(target^mask);
      if(set!==target&&!invert)return;
      families.push({law:'predicate',conditions,price:cost,labels:invert?alphabet.slice().reverse():alphabet});
    };
    for(const a of tests)candidate(a.set,a.price,[a.test]);
    if(!families.length&&!o.atomic){
      // Conjunction and its complement. Each operand must retain all
      // members of one proposed class. Avoid all unrelated pairs.
      for(const wanted of [target,mask^target]){
        const possible=tests.filter(t=>(t.set&wanted)===wanted);
        if(!g.spend('links',tests.length+possible.length**2))return;
        for(const [i,t]of possible.entries())for(const h of possible.slice(0,i))
          candidate(t.set&h.set,t.price+h.price+2,[t.test,h.test]);
      }
    }
  }
  if(!families.length||!g.spend('comparisons',families.length))return;
  const min=Math.min(...families.map(t=>t.price));
  // For a non-negative count, a positive test and an inverted zero
  // test mean exactly the same thing on unseen data as well. Avoid
  // counting a syntactic variant as independent support.
  const simple=new Map();
  for(const f of families.filter(t=>t.price===min)){
    const a=f.conditions?.length===1&&f.conditions[0];
    const natural=a&&['multiplicity','distinct','size','runs'].includes(a.left[1]);
    const complement=natural&&a.op==='above'&&a.value===0;
    const item=!complement?f:{...f,conditions:[{...a,op:'equal'}],labels:f.labels.slice().reverse()};
    simple.set(JSON.stringify(item),item);
  }
  const support=[...simple.values()];
  if(!g.spend('formed',support.length,support.length))return;
  return {support,total:families.length,tests:tests.length,columns:all.length,
    evidence:records.length,labels:alphabet,price:min};
}

function value(fields,[key,op,a]){
  const xs=fields[key];
  if(!op||!Array.isArray(xs))return xs;
  if(op==='multiplicity')return count(xs,t=>t===a);
  if(op==='distinct')return new Set(xs).size;
  if(op==='runs')return xs.reduce((n,x,i)=>n+Number(i===0||x!==xs[i-1]),0);
  if(op==='size')return xs.length;
  if(op==='start')return xs[0];
  if(op==='end')return xs.at(-1);
}
export function classify(model,fields,g){
  const answers=[];
  let used=0;
  for(const f of model.support){
    if(!g.spend('links',1+(f.table?.length??f.conditions.length)*2))return;
    let label;
    if(f.law==='partition'){
      const k=value(fields,f.left);
      label=f.table.find(([v])=>v===k)?.[1];
    }else{
      const readings=f.conditions.map(t=>{
        const a=value(fields,t.left),b=t.right?value(fields,t.right):t.value;
        return a==null||b==null?null:t.op==='above'?a>b:a===b;
      });
      if(!readings.includes(null))label=f.labels[readings.every(Boolean)?0:1];
    }
    if(label!==undefined){answers.push(label);used++}
  }
  if(!used||used!==model.support.length||!same(answers,answers.map(()=>answers[0])))return;
  return {label:answers[0],agreeing:used};
}

// A matched alternative to learned classes. Compare visible fields one
// by one without selecting any informative attribute. Measure all
// competitors before allowing a consumer to use one of the answers.
function similar(records,fields,g){
  const keys=Object.keys(fields);
  if(!g.spend('inspected',3+keys.length*(1+records.length)))return;
  let distance=Infinity;
  const labels=new Set();
  for(const row of records){
    let cost=0;
    for(const k of keys){
      const left=row.fields[k],right=fields[k];
      if(!Array.isArray(left)||!Array.isArray(right)){
        cost+=Number(left!==right);continue;
      }
      if(!g.spend('comparisons',left.length+right.length+1))return;
      cost+=Math.abs(left.length-right.length);
      for(let i=0;i<Math.min(left.length,right.length);i++)cost+=Number(left[i]!==right[i]);
    }
    if(cost<distance){labels.clear();distance=cost}
    if(cost===distance)labels.add(row.label);
  }
  return {distance,labels:[...labels]};
}

export function readClass(fit,records,fields,g,options,why){
  const prediction=classify(fit,fields,g);
  if(!options.compareClassification)return prediction;
  const matching=similar(records,fields,g);
  if(!matching||!g.spend('formed',3+matching.labels.length,1))return;
  const alternative=matching.labels.length===1?matching.labels[0]:null;
  const exact=matching.distance===0?alternative:null;
  const label=options.lateAbstention?null:options.lateLiteral?exact:
    options.lateNeighbor?alternative:prediction?.label??null;
  const checkpoint={prediction:prediction??null,matching,answer:label,
    charged:{...g.stats,cuts:g.stats.cuts.slice()}};
  (why.judgments??=[]).push(checkpoint);
  if(label==null)return;
  return prediction?.label===label?prediction:{label,agreeing:1};
}
