// The models of stock, activity and operator location are deliberately
// separate. A possible command for one operator need not be feasible
// together with other commands. Space and stock have different clocks.
export const CONSUME=0,CONVERT=1,TRANSFER=2;
export const total=xs=>xs.reduce((n,x)=>n+x,0);
export const quantity=s=>s.stock.reduce((n,v)=>n+total(v),0);
export const workKey=s=>[...s.where,...s.hot,...s.stock.flat()].join();
const key=t=>t&&[t.input,t.mode,t.arg].join();
const job=(input,mode,arg)=>({input,mode,arg});
export function opportunities(m,s){
  const raw=s.where.map(z=>{
    const options=[];
    for(const [input,n] of s.stock[z].entries())if(n){
      if(!s.hot[z]&&input===m.requires[z])options.push(job(input,CONSUME,z));
      if(input===m.source[z])options.push(job(input,CONVERT,m.product[z]));
      for(let j=0;j<s.stock.length;j++)if(j!==z)options.push(job(input,TRANSFER,j));
    }
    return options;
  });
  if(s.stock.every((v,j)=>total(v)<m.cap[j]))return raw;
  // A full destination may still be offered when another worker can
  // make a vacancy in this transaction, including a cyclic exchange.
  const permitted=raw.map(()=>new Set());
  combinations(m,s,raw,jobs=>{
    jobs.forEach((t,i)=>{if(t)permitted[i].add(t)});
  });
  return raw.map((v,i)=>v.filter(t=>permitted[i].has(t)));
}

export function combinations(m,s,domains,accept){
  const available=s.stock.map(v=>v.slice()),used=new Set(),fill=s.stock.map(total),jobs=[];
  function allocate(i){
    if(i===domains.length){
      if(fill.some((v,z)=>v>m.cap[z]))return;
      return accept(jobs.slice());
    }
    const z=s.where[i];
    for(const t of domains[i]){
      const {input,mode,arg}=t;
      if(available[z][input]<=0||mode===CONSUME&&used.has(z))continue;
      if(mode===CONSUME)used.add(z);
      available[z][input]--;
      if(mode!==CONVERT)fill[z]--;
      if(mode===TRANSFER)fill[arg]++;
      jobs.push(t);
      const stop=allocate(i+1);
      jobs.pop();
      if(mode===TRANSFER)fill[arg]--;
      if(mode!==CONVERT)fill[z]++;
      available[z][input]++;
      if(mode===CONSUME)used.delete(z);
      if(stop)return true;
    }
    jobs.push(null);
    const stop=allocate(i+1);
    jobs.pop();
    return stop;
  }
  allocate(0);
}
export function clean(cfg,options){
  const keep=(old,values)=>values.includes(old)?old:values.length&&values.every(t=>t===values[0])?values[0]:-1;
  const input=keep(cfg.input,options.map(t=>t.input));
  const available=options.filter(t=>input<0||t.input===input);
  // An automatic replacement starts with a fresh activity choice.
  // A deliberate material edit already carries a chosen input.
  const mode=cfg.paused?-1:keep(input===cfg.input?cfg.mode:-1,available.map(t=>t.mode));
  const args=cfg.args.map((x,j)=>keep(input===cfg.input?x:-1,available.filter(t=>t.mode===j).map(t=>t.arg)));
  return {input,mode,args,paused:!!cfg.paused};
}
export function buttons(cfg,options){
  const cells=[];
  const include=(j,col)=>{if(!cells.some(([y,x])=>y===j&&x===col))cells.push([j,col])};
  for(const {input,mode,arg} of options){
    include(input,0);
    if(cfg.input<0||input===cfg.input){include(mode,1);include(mode,arg+2)}
  }
  return cells.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
}
export function edit(cfg,options,[j,col]){
  const n={...cfg,args:cfg.args.slice()};
  if(col===0)n.input=j;
  else if(col===1){
    n.paused=cfg.mode===j;
    n.mode=n.paused?-1:j;
  }else n.args[j]=col-2;
  return clean(n,options);
}
export function request(cfg,options){
  return options.find(t=>t.input===cfg.input&&t.mode===cfg.mode&&t.arg===cfg.args[cfg.mode]);
}
export function commit(m,s,jobs){
  const stock=s.stock.map(v=>v.slice()),where=s.where.slice(),hot=s.hot.map(t=>Math.max(0,t-1));
  jobs.forEach((t,i)=>{
    if(!t)return;
    const z=s.where[i];
    stock[z][t.input]--;
    if(t.mode===CONSUME)hot[z]=m.delay[z];
    if(t.mode===CONVERT)stock[z][t.arg]++;
    if(t.mode===TRANSFER){where[i]=t.arg;stock[t.arg][t.input]++}
  });
  return {where,stock,hot};
}
export function advanceShift(m,s,op,options=opportunities(m,s)){
  let jobs,next;
  if(op){
    const [i,j,col]=op;
    if(!buttons(s.configs[i],options[i]).some(([a,b])=>a===j&&b===col))return s;
    const configs=s.configs.slice();
    configs[i]=edit(configs[i],options[i],[j,col]);
    return {...s,configs};
  }
  const wanted=s.configs.map((cfg,i)=>request(cfg,options[i]));
  combinations(m,s,wanted.map(t=>t?[t]:[]),accepted=>{jobs=accepted;return true});
  next=commit(m,s,jobs);
  const after=opportunities(m,next);
  next.configs=s.configs.map((cfg,i)=>clean(cfg,after[i]));
  return {...next,jobs};
}
export const represented=cfg=>[cfg.input,cfg.mode,...cfg.args];
export const settings=s=>s.configs.map(represented);
export const masks=(m,s)=>opportunities(m,s).map((opts,i)=>buttons(s.configs[i],opts));
export function compile(cfg,options,target){
  const steps=[];
  function set(row,col){
    steps.push([row,col]);
    cfg=edit(cfg,options,[row,col]);
  }
  if(target){
    const {input,mode,arg}=target;
    if(input!==cfg.input)set(input,0);
    if(mode!==cfg.mode)set(mode,1);
    if(arg!==cfg.args[mode])set(mode,2+arg);
  }else if(request(cfg,options))set(cfg.mode,1);
  if(key(request(cfg,options))!==key(target??undefined))throw Error('Uncompilable request');
  return {steps,cfg};
}
