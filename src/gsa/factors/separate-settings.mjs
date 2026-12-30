// Extend a lossy projection using discrepancies between pairs of
// otherwise indistinguishable situations. A signed comparison between
// the same variable in two situations is independent of their order.
const eps=1e-12;
export function contrasts(sources,{group,method='cover'}={}){
  if(!['cover','orient'].includes(method))throw Error('Unknown priority');
  const rows=[];
  for(const [origin,list]of sources.entries()){
    for(const {fields,positive}of list){
      if(typeof positive!=='boolean')throw Error('Unknown pair label');
      const signs=Object.entries(fields).filter(([k])=>!group||k.startsWith(group+'/'));
      if(signs.some(([,v])=>v!==1&&v!==-1))throw Error('Unknown orientation');
      rows.push({signs,origin,weight:1/list.length,sign:positive?1:-1});
    }
  }
  const original=new Map();
  const candidates=(active)=>{
    const choices=new Map();
    for(const {signs,origin,weight,sign}of active)for(const [key,direction]of signs){
      const v=choices.get(key)??{key,balance:0,weight:0,pairs:0,sources:new Set()};
      v.weight+=weight;v.balance+=direction*weight*sign;v.pairs++;v.sources.add(origin);
      choices.set(key,v);
    }
    return choices;
  };
  for(const [k,v]of candidates(rows))original.set(k,v);
  const score=v=>method==='cover'?v.weight:Math.abs(v.balance);
  const compare=(a,b)=>Math.abs(score(a)-score(b))>eps?score(b)-score(a):
    Math.abs(a.weight-b.weight)>eps?b.weight-a.weight:a.key<b.key?-1:a.key>b.key?1:0;
  const ordered=[];
  function retain(v,remaining){
    const sign=Math.abs(v.balance)<eps?0:Math.sign(v.balance);
    ordered.push({key:v.key,sign,origins:v.sources.size,evidence:v.pairs,remaining});
    original.delete(v.key);
  }
  let active=rows;
  while(active.length){
    const [winner]=[...candidates(active).values()].sort(compare);
    if(!winner)break;
    const rest=active.filter(t=>!t.signs.some(([k])=>k===winner.key));
    if(rest.length>=active.length)throw Error('No improvement');
    retain(winner,rest.length);
    active=rest;
  }
  const covering=ordered.length;
  for(const v of [...original.values()].sort(compare))retain(v,active.length);
  return {ordered,covering,unresolved:active.length,n:rows.length};
}
export function applyContrast(tree,fields,limit=Infinity){
  for(const [j,t]of tree.ordered.entries()){
    if(j>=limit)break;
    if(!Object.hasOwn(fields,t.key))continue;
    const sign=fields[t.key];
    if(sign!==-1&&sign!==1)throw Error('Invalid sign');
    return {key:t.key,rank:j+1,answer:sign*t.sign};
  }
  return {answer:0};
}
