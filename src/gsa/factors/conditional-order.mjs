// Learn preferences between alternative ways to establish a condition.
// A positive trajectory alone cannot vote. Each comparison uses branches
// from the same public prefix, with the *same* continuation and budget.
const literal=/[0-9]|(?:^|\/)(shape|kind|actor|color|area|size|direction|control)\//;
export function portable(f){
  return typeof f==='string'&&!!f&&f.length<120&&!literal.test(f);
}
const eps=1e-8;
export function learnOrder(games,minimum=2){
  if(!Number.isInteger(minimum)||minimum<1)throw Error('Invalid corroboration threshold');
  let contrasts=0,menus=0;
  const claims=new Map();
  function register(feature){
    if(!portable(feature))throw Error('Requires a portable condition');
    let t=claims.get(feature);
    if(!t){
      t={feature,net:0,support:0,agreement:[],orientation:0};
      claims.set(feature,t);
    }
    return t;
  }
  for(const records of games){
    const vote=new Map();
    for(const record of records){
      const rows=record.map(t=>({win:t.win,terms:new Set(t.conditions.map(register))}));
      const yes=rows.filter(t=>t.win),no=rows.filter(t=>!t.win);
      if(!yes.length||!no.length)continue;
      menus++;
      const weight=1/(yes.length*no.length);
      const mark=(f,sign)=>{
        f.orientation||=sign;
        f.agreement.push(f.orientation*sign*contrasts);
        vote.set(f,(vote.get(f)??0)+weight*sign);
      };
      for(const a of yes)for(const b of no){
        contrasts++;
        for(const f of a.terms)if(!b.terms.has(f))mark(f,1);
        for(const f of b.terms)if(!a.terms.has(f))mark(f,-1);
      }
    }
    for(const [f,v]of vote)if(Math.abs(v)>eps){
      f.net+=Math.sign(v);f.support++;
    }
  }
  const groups=new Map();
  for(const f of claims.values()){
    if(f.support<minimum||!f.net)continue;
    const id=f.agreement.join(',');
    const group=groups.get(id)??{net:f.net*f.orientation,support:f.support,terms:[]};
    group.terms.push({feature:f.feature,sign:f.orientation});
    groups.set(id,group);
  }
  const rules=[...groups.values()].map(({terms,net,support})=>{
    const cost=f=>f.feature.split('/').length;
    const best=Math.min(...terms.map(cost));
    return {support,net,terms:terms.filter(f=>cost(f)===best).sort((a,b)=>a.feature.localeCompare(b.feature))};
  });
  return {rules,contrasts,menus,proposed:claims.size};
}
export function orderBy(model){
  const weights=new Map();
  for(const {support,net,terms}of model.rules){
    if(!Number.isSafeInteger(support)||!Number.isSafeInteger(net)||!support||!net||
        Math.abs(net)>support||!Array.isArray(terms)||!terms.length)throw Error('Invalid support');
    for(const {feature,sign}of terms){
      if(!portable(feature)||Math.abs(sign)!==1||weights.has(feature))throw Error('Invalid condition');
      weights.set(feature,net*sign/((support+2)*terms.length));
    }
  }
  return conditions=>{
    let value=0;
    for(const f of new Set(conditions))value+=weights.get(f)??0;
    return value;
  };
}
export function preferred(scores){
  if(scores.some(v=>!Number.isFinite(v)))throw Error('Indeterminate preference');
  const top=Math.max(...scores);
  return scores.flatMap((v,i)=>top-v<eps?[i]:[]);
}
