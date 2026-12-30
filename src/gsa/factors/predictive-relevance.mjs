// Ask which distinctions matter to one particular observable outcome.
// The function knows nothing of games, input channels or coordinates.
// All feature values have local scope. Untried options never become
// negative lessons. Each explanation can be contradicted independently.
const limits={window:96,mixed:8,prior:.5,shrink:.5};
const options=config=>({...limits,...config});
const field=(row,name)=>row[name]??null;
const average=(counts,p)=>(counts.yes+p)/(counts.n+2*p);
function partition(names,rows,offers,p){
  const bins=new Map(),pattern=[];
  let log=0;
  const lookup=t=>{
    const tag=names.length===1?field(t,names[0]):JSON.stringify(names.map(k=>field(t,k)));
    if(!bins.has(tag))bins.set(tag,{id:bins.size,n:0,yes:0});
    const b=bins.get(tag);
    pattern.push(b.id);
    return b;
  };
  for(const r of rows){
    const b=lookup(r.facts),v=average(b,p);
    log+=Math.log(r.yes?v:1-v);
    b.n++;b.yes+=Number(r.yes);
  }
  const cells=bins.size;
  const predictions=offers.map(t=>lookup(t));
  return {names,log,cells,key:pattern.join(','),predictions};
}
export function explain(rows,offers,config){
  const {mixed,prior,shrink}=options(config);
  if(!Number.isInteger(mixed)||mixed<0||!(prior>0)||!(shrink>=0&&shrink<=1))
    throw Error('Expected bounded partition search and positive prior');
  const root=partition([],rows,offers,prior);
  const terms=new Set();
  for(const {facts,yes}of rows){
    if(typeof yes!=='boolean')throw Error('Require one measured binary outcome');
    for(const k of Object.keys(facts))terms.add(k);
  }
  const seen=new Set([root.key]),unique=[];
  const offer=names=>{
    const r=partition(names,rows,offers,prior);
    if(seen.has(r.key)||r.cells<2)return;
    seen.add(r.key);unique.push(r);
  };
  for(const k of [...terms].sort())offer([k]);
  const best=(a,b)=>b.log-a.log||a.names.join('/').localeCompare(b.names.join('/'),'en');
  const simple=unique.sort(best).slice(0,mixed);
  for(const [i,t]of simple.entries())for(const u of simple.slice(0,i))
    offer([...u.names,...t.names]);
  // Give the whole family the same prior mass as the null explanation.
  // Duplicate descriptions of the same partition get no extra vote.
  const base=(rows.filter(t=>t.yes).length+prior)/(rows.length+2*prior);
  const score=offers.map(()=>base);
  const evidence=unique.length?Math.log(unique.length):0;
  const peak=Math.max(root.log,...unique.map(t=>t.log-evidence));
  let total=Math.exp(root.log-peak);
  const extra=offers.map(()=>0);
  for(const r of unique){
    const weight=Math.exp(r.log-evidence-peak);
    total+=weight;
    for(const [i,b]of r.predictions.entries()){
      // Unknown contexts defer to the parent. A single witness cannot
      // by itself outweigh a well-supported parent.
      const c=b.n?b.n/(b.n+shrink):0;
      extra[i]+=weight*c*(average(b,prior)-base);
    }
  }
  for(const [i,v]of extra.entries())score[i]+=v/total;
  const leader=unique.sort(best)[0];
  return {base,score,alternatives:unique.length,terms:terms.size,
    mass:1-Math.exp(root.log-peak)/total,
    premise:leader?.names??[],advantage:leader?leader.log-root.log:0};
}
export class Relevance{
  constructor(config){
    this.config=options(config);
    if(!Number.isInteger(this.config.window)||this.config.window<=0)throw Error('Invalid observation window');
    this.rows=[];
  }
  observe(facts,yes){
    if(typeof yes!=='boolean'||!facts||typeof facts!=='object')throw Error('Require observed facts');
    this.rows.push({facts:{...facts},yes});
    if(this.rows.length>this.config.window)this.rows.shift();
  }
  predict(offers,config={}){
    return explain(this.rows,offers,{...this.config,...config});
  }
}
