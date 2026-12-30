// AC6. Each query refers to one binding in one transition. Facts are
// supplied by the caller. A negative literal needs explicit evidence.
const rule=(id,family,effect,needs,test,review)=>({id,family,effect,needs,test,review,version:1});
export const rules=[
  rule('world.response','world','response',['selection','direction'],'compare displacement','control'),
  rule('world.arrival','world','arrival',['response','stride'],'compare centres','stride'),
  rule('world.stop','world','stationary',['arrival','occupied'],'check initial centre','collision'),
  rule('world.advance','world','advances',['arrival','!occupied'],'check projected centre','motion'),
  rule('method.free','reasoning','forecast',['advances'],'verify projected position','translation'),
  rule('method.hold','reasoning','forecast',['stationary'],'verify retained position','support'),
  rule('method.contrast','reasoning','distinct',['forecast','occupied'],'compare to unrestricted movement','rival'),
  rule('use.observe','mobilization','watch',['observe','predict','fixed','forecast'],'check unchanged command','permission'),
  rule('use.discriminate','mobilization','compare',['watch','distinct'],'measure both forecasts','information')
];
for(const r of rules){Object.freeze(r.needs);Object.freeze(r)}
Object.freeze(rules);

const observations=['selection','direction','stride','occupied','observe','predict','fixed'];
const name=k=>k.replace(/^!/,'');
const symbol=/^[a-z][a-z0-9.]*$/;
const add=(map,key,v)=>{
  if(!map.has(key))map.set(key,[]);
  map.get(key).push(v);
};

// A producer can be found by effect or by a premise that needs review.
// A group may be skipped only if one of its shared premises is explicitly false.
export function compilePremises(source=rules,inputs=observations){
  const leaves=new Set(inputs);
  if(!Array.isArray(inputs)||leaves.size!==inputs.length||
      !inputs.every(k=>typeof k==='string'&&symbol.test(k)))throw Error('Invalid observation vocabulary');
  const byEffect=new Map(),byNeed=new Map(),byReview=new Map(),ids=new Set();
  const rows=structuredClone(source);
  for(const r of rows){
    if(!r||Object.keys(r).sort().join()!=='effect,family,id,needs,review,test,version'||
      r.version!==1||!['world','reasoning','mobilization'].includes(r.family)||
      ![r.id,r.effect].every(x=>typeof x==='string'&&symbol.test(x))||
      ![r.test,r.review].every(x=>typeof x==='string'&&x.trim())||
      leaves.has(r.effect)||ids.has(r.id)||!Array.isArray(r.needs)||!r.needs.length||
      !r.needs.every(k=>typeof k==='string'&&/^!?[a-z][a-z0-9.]*$/.test(k))||
      new Set(r.needs.map(name)).size!==r.needs.length)throw Error('Invalid premise rule');
    ids.add(r.id);
    Object.freeze(r.needs);Object.freeze(r);
    add(byEffect,r.effect,r);add(byReview,r.review,r);
    for(const k of r.needs)add(byNeed,name(k),r);
  }
  // Cycles have no meaning in this stratum. Time advances in the caller.
  const visited=new Set(),stack=new Set();
  function check(k){
    if(leaves.has(k)||visited.has(k))return;
    if(stack.has(k)||!byEffect.has(k))throw Error('Cyclic or unknown premise '+k);
    stack.add(k);
    for(const r of byEffect.get(k))for(const x of r.needs){
      if(x.startsWith('!')&&!leaves.has(name(x)))throw Error('Only observations can be negative');
      check(name(x));
    }
    stack.delete(k);visited.add(k);
  }
  for(const k of byEffect.keys())check(k);
  const groups=new Map();
  for(const [effect,producers] of byEffect){
    const buckets=[];
    for(const r of producers){
      const guards=r.needs.filter(x=>leaves.has(name(x))).sort();
      const signature=guards.join(',');
      if(buckets.at(-1)?.signature!==signature)buckets.push({guards,signature,items:[]});
      buckets.at(-1).items.push(r);
    }
    groups.set(effect,buckets);
  }
  function binding(tick){
    if(tick!==undefined&&(!Number.isSafeInteger(tick)||tick<0))throw Error('Invalid observation tick');
    const facts=new Map();
    function record(ref,values,at=tick){
      if(at!==tick)throw Error('Observation outside binding');
      if(!ref||typeof ref!=='string'||facts.has(ref)||!Object.entries(values).every(
        ([k,v])=>leaves.has(k)&&typeof v==='boolean'))throw Error('Invalid observation');
      facts.set(ref,{...values});
    }
    function ask(goal,limit=32,filter=true){
      if(!byEffect.has(goal)||!Number.isSafeInteger(limit)||limit<0)throw Error('Invalid query');
      const cache=new Map(),trace=[];
      let branches=0,skipped=0,checks=0;
      function solve(key){
        if(cache.has(key))return cache.get(key);
        const k=name(key);
        if(leaves.has(k)){
          const pro=[],con=[];
          for(const [id,x] of facts)if(Object.hasOwn(x,k))
            (x[k]===!key.startsWith('!')?pro:con).push(id);
          const status=pro.length?(con.length?'contested':'found'):(con.length?'incompatible':'missing');
          const out={key,status,pro,con};
          cache.set(key,out);return out;
        }
        let result={key,status:'incompatible'};
        outer:for(const group of groups.get(k)){
          if(filter&&group.items.length>1)for(const guard of group.guards){
            if(branches+checks>=limit)return {key,status:'budget'};
            checks++;
            const evidence=solve(guard);
            if(evidence.status==='incompatible'){
              skipped+=group.items.length;
              trace.push({at:guard,status:'incompatible',skipped:group.items.length});
              if(result.status==='incompatible')result={key,status:'incompatible',premises:[evidence]};
              continue outer;
            }
          }
          for(const r of group.items){
            if(branches+checks>=limit)return {key,status:'budget'};
            branches++;
            const premises=[];
            for(const need of r.needs){
              const x=solve(need);
              premises.push(x);
              if(x.status!=='found')break;
            }
            const status=premises.at(-1).status;
            trace.push({id:r.id,status,at:premises.at(-1).key,review:r.review});
            const attempt={key,status,id:r.id,premises,test:r.test,review:r.review};
            if(status==='found'||status==='budget'){result=attempt;break outer}
            if(result.status==='incompatible'||status==='contested')result=attempt;
          }
        }
        cache.set(key,result);
        return result;
      }
      const proof=solve(goal);
      return {status:proof.status,proof,branches,skipped,checks,trace};
    }
    function withdraw(ref,goals){
      if(!facts.has(ref))throw Error('Unknown observation');
      const prior=goals.map(k=>ask(k));
      facts.delete(ref);
      return goals.map((goal,i)=>{
        const current=ask(goal),before=prior[i].status;
        return {goal,before,after:current.status,reopened:before==='found'&&current.status!=='found'};
      });
    }
    return {record,ask,withdraw,tick};
  }
  return {binding,size:rows.length,producers:k=>[...byEffect.get(k)??[]],
    consumers:k=>[...byNeed.get(k)??[]],reviews:k=>[...byReview.get(k)??[]]};
}
