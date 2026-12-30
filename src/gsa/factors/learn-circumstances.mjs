// Learn where a proposed transformation is reliable from anonymous
// groups of earlier experiments. The tree contains predicate names,
// group counts and local rates, no example or coordinate.
const eps=1e-12;
export function fitCircumstances(sources,{depth=4,minimum=3}={}){
  if(!Number.isSafeInteger(depth)||depth<0||depth>12||!Number.isSafeInteger(minimum)||minimum<1)
    throw Error('Invalid bounds');
  const pooled=[];
  for(const [origin,basket]of sources.entries()){
    const seen=new Map(),eligible=basket.filter(q=>q.length);
    for(const question of eligible)for(const {facts,correct}of question){
      if(typeof correct!=='boolean')throw Error('A missing outcome is not a failure');
      const values=[...new Set(facts)].sort();
      if(!values.every(k=>typeof k==='string'))throw Error('Unknown predicate');
      const key=JSON.stringify(values);
      if(!seen.has(key))seen.set(key,{origin,values,weight:0,passed:0});
      const s=seen.get(key),mass=1/eligible.length/question.length;
      s.weight+=mass;
      if(correct)s.passed+=mass;
    }
    pooled.push(...seen.values());
  }
  if(!pooled.length)return;
  function branch(entries,limit){
    let weight=0,passed=0;
    const support=new Map();
    for(const r of entries){
      weight+=r.weight;passed+=r.passed;
      support.set(r.origin,(support.get(r.origin)??0)+1);
    }
    const node={n:support.size,p:passed/weight};
    if(!limit||support.size<minimum||passed<eps||weight-passed<eps)return node;
    const groups=new Map();
    for(const r of entries)for(const key of r.values){
      if(!groups.has(key))groups.set(key,{weight:0,passed:0,all:0,present:new Map()});
      const g=groups.get(key);
      g.weight+=r.weight;g.passed+=r.passed;
      const n=(g.present.get(r.origin)??0)+1;
      g.present.set(r.origin,n);
      if(n===support.get(r.origin))g.all++;
    }
    let best=eps,split;
    for(const key of [...groups.keys()].sort()){
      const g=groups.get(key),other=weight-g.weight;
      if(g.present.size<minimum||support.size-g.all<minimum||other<=eps||g.weight<=eps)continue;
      const gap=g.passed/g.weight-(passed-g.passed)/other;
      const gain=gap*gap*g.weight*other/weight;
      if(gain>best+eps){best=gain;split=key}
    }
    if(split===undefined)return node;
    const yes=[],no=[];
    for(const item of entries)(item.values.includes(split)?yes:no).push(item);
    return {...node,split,yes:branch(yes,limit-1),no:branch(no,limit-1)};
  }
  return branch(pooled,depth);
}
export function estimate(tree,facts,limit=Infinity){
  if(!tree)return;
  let node=tree;
  while(node.split!==undefined&&limit-- > 0)node=facts.includes(node.split)?node.yes:node.no;
  return node.p;
}
