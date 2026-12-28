// Interpret measurements across visible contexts. A reassignment
// may change which quantities an ink designates. It cannot change
// the sign's effect equations, the observations or their time order.
import {sameEncoding as equal} from './collections.mjs';
import {solutions} from './glyph-addresses.mjs';
import {EffectBasis} from './effect-basis.mjs';

const id=JSON.stringify;

function fit(parts){
  const basis=new EffectBasis();
  for(const {rows,links}of parts){
    const dictionary=new Map(links);
    for(const {terms,delta,source}of rows)for(const [ink,names]of terms??[]){
      const channel=dictionary.get(ink);
      if(basis.observe(names,delta.get(channel),{source,ink,channel})==='contradiction')return;
    }
  }
  return basis;
}

// Search over dictionaries only at observed boundaries. Recompute
// the joint linear system for a prefix before extending it. A common
// effect law has to account for every context, including earlier ones.
export function readings(labels,targets,batches,{limit=128,nodes=8192,epochs=12,expand=false}={}){
  const contexts=batches.filter(t=>t.rows.length);
  if(contexts.some(({start},i)=>!Number.isSafeInteger(start)||i&&start<=contexts[i-1].start))return;
  const options={limit,nodes};
  const direct=solutions(labels,targets,contexts.flatMap(t=>t.rows),options);
  if(!direct)return;
  if(direct.truncated||contexts.length<2||!expand&&direct.answers.length)
    return {...direct,split:false,cost:0};
  let examined=0;
  const incomplete=()=>({truncated:true,answers:[],decided:false,examined,split:true});
  if(contexts.length>epochs)return incomplete();
  const local=contexts.map(t=>solutions(labels,targets,t.rows,options));
  if(local.some(q=>q.truncated))return incomplete();
  // In ordinary use keep all equally parsimonious accounts. A failed
  // search for a viable plan may request an additional rival without
  // committing to it or calling the missing plan a contradiction.
  let cost=direct.answers.length?0:Infinity,answers=[],truncated=false;
  const path=[],prefix=[];
  function visit(i){
    const {rows,start}=contexts[i],last=path.at(-1)?.links;
    const penalty=t=>last&&!equal(t.links,last)?1:0;
    for(const choice of local[i].answers.slice().sort((a,b)=>penalty(a)-penalty(b))){
      const change=penalty(choice);
      const steps=last?path.length-1+change:0;
      if(steps>cost+Number(expand))continue;
      if(++examined>nodes){truncated=true;return}
      const {links}=choice;
      prefix.push({links,rows});
      const basis=fit(prefix);
      if(basis){
        if(!last||change)path.push({start,links});
        if(i+1===local.length){
          cost=Math.min(steps,cost);
          answers=answers.filter(t=>t.path.length-1<=cost+Number(expand));
          if(answers.length>=limit){truncated=true;return}
          answers.push({basis,links,path:path.slice()});
        }else visit(i+1);
        if(!last||change)path.pop();
      }
      prefix.pop();
      if(truncated)return;
    }
  }
  visit(0);
  if(truncated)return incomplete();
  const determined=answers.length>0&&answers.every(t=>equal(t.links,answers[0].links));
  return {examined,answers,decided:!expand&&determined,truncated:false,
    split:answers.some(t=>t.path.length>1),cost:answers.length?cost:undefined};
}

export function assignment(row,turn){
  return row.path?.findLast(t=>turn>=t.start)?.links??row.links;
}

export class ContextReadings{
  constructor(labels,targets){
    this.labels=labels;
    this.targets=targets;
    this.batches=[];
    this.samples=[];
    this.boundary();
  }
  boundary(){this.fresh=true}
  question(){
    if(this.active||this.exhausted||this.batches.length<2)return;
    const result=readings(this.labels,this.targets,this.batches,{expand:true});
    if(!result?.split||result.truncated||result.answers.length<2)return;
    const last=result.answers.map(t=>t.path);
    return {result,last,samples:this.samples};
  }
  consider(rows,item){
    if(!rows.length||this.exhausted)return;
    if(this.samples.length>=48){
      this.exhausted=true;
      return;
    }
    if(this.fresh){
      this.batches.push({start:item.turn,rows:[]});
      this.fresh=false;
    }
    this.batches.at(-1).rows.push(...rows);
    this.samples.push({...item,context:this.batches.length});
    if(this.batches.length<2)return;
    const result=readings(this.labels,this.targets,this.batches);
    if(!result?.split||result.truncated||!result.answers.length){
      if(this.active)this.exhausted=true;
      return;
    }
    this.active=true;
    this.result=result;
    const routes=result.answers.map(t=>t.path);
    const prior=this.last;
    this.last=routes;
    const count=new Set(result.answers.map(r=>id(r.links))).size;
    const changed=!equal(prior,routes);
    return {after:count,rivals:routes.length,changed,routes,cost:result.cost,
      examined:result.examined,matched:result.decided,
      ...result.decided&&{[changed?'links':'maintained']:result.answers[0].links}};
  }
}
