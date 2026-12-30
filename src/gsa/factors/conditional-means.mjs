// Project visible siblings into the general substitution problem. The
// previous public image supplies the attributes now covered by the actor.
// A speculative change is never installed as an observed edge.
import {alternativesOf,means} from './role-substitution.mjs';
import {asCompletion} from './completion-binding.mjs';
import {problemOf} from './intervention-field.mjs';
import {markedPlaces} from './instrument-discovery.mjs';

export const substitutionCounts=()=>({inactive:0,changes:0,considered:0,possible:0,demands:0,
  simulations:0,expanded:0,cut:0,plans:0,composed:0,exploratory:0,approaches:0,tests:0,verified:0,stationary:0,different:0});
const tag=(input,from)=>JSON.stringify([input,from]);
const signs=samples=>[...new Set(samples)];
export const describe=t=>({kind:'context',id:t.id,group:[...t.samples].sort((a,b)=>a-b).join('.'),signs:signs(t.samples)});

export function examine(problem,simultaneous=false){
  return (proposals,at,horizon,limit)=>{
    const q=simultaneous?combinedConsequences(problem,proposals):
      {...problem,transitions:problem.transitions.concat(proposals)};
    if(!q)return {status:'incompatible',expanded:0};
    const p={...q,goal:{at}};
    const plan=asCompletion(p,{horizon,limit});
    if(!plan.steps)return plan;
    const uses=[];
    for(const [index,input] of plan.steps.entries()){
      const from=index?plan.arrivals[index-1]:p.start;
      const relation=proposals.find(x=>x.input===input&&x.from===from);
      if(relation){
        if(relation.to!==plan.arrivals[index])throw Error('Inconsistent forecast');
        uses.push({index,relation});
      }
    }
    return {...plan,uses};
  };
}

// If a command already has an observed effect, a proposed change of
// place must keep it. The intervention cannot be split into two free
// choices. Contexts that do not change place still use the old rule.
export function combinedConsequences(problem,proposals){
  const inputs=(problem.inputs??[]).map(x=>({...x,except:new Set(x.except)}));
  const transitions=[...problem.transitions];
  for(const t of proposals){
    const common=inputs.filter(x=>x.input===t.input&&(x.from==null||x.from===t.from));
    if(!common.length){transitions.push(t);continue}
    if(common.length!==1||t.flip||t.add||t.drop)return;
    const [prior]=common;
    if(prior.except.has(t.from))return;
    prior.except.add(t.from);
    transitions.push({...t,checkAfter:true,add:prior.add,drop:prior.drop,flip:prior.flip,
      need:[...t.need??[],...prior.need??[]],avoid:[...t.avoid??[],...prior.avoid??[]]});
  }
  return {...problem,inputs,transitions};
}

export class Contexts{
  constructor(counts=substitutionCounts(),{imagine=true,avoidRepeat=false,simultaneous=false}={}){this.simultaneous=simultaneous;this.counts=counts;this.imagine=imagine;this.avoidRepeat=avoidRepeat;this.boundary()}
  boundary(){
    this.inactive=new Set();this.tested=new Set();this.covered=this.omit=undefined;
  }
  observe(input,from,local){
    if(local){
      if(!this.inactive.has(input))this.counts.inactive++;
      this.inactive.add(input);this.tested.add(tag(input,from));
    }else this.inactive.delete(input);
  }
  arrive(field,end,background){
    this.omit=undefined;
    if(end===field.start)return;
    const t=field.items.get(end);
    this.covered=t&&!t.open&&!t.samples.includes(background)?describe(t):undefined;
    if(this.covered)this.counts.changes++;
  }
  confirm(test,input,before,end){
    if(test.index!==0||input!==test.next.input||test.next.from!==before)return;
    const m=this.counts;
    m.tests++;this.tested.add(tag(input,before));
    if(end===before){m.stationary++;return false}
    if(this.avoidRepeat)this.omit=input;
    if(!this.imagine||test.next.to===end){m.verified++;return true}
    m.different++;return false;
  }
  choose(field,binding,menu,links,blocked,left,visited,candidates){
    const m=this.counts;
    const instruments=binding.signatures.filter(t=>(this.inactive.has(t.role)||this.simultaneous&&links.has(t.role))&&candidates.has(t.role))
      .map(t=>({input:t.role,signs:[t.subject.color]}));
    if(!instruments.length||left<1)return;
    m.considered++;
    const background=binding.field.color;
    const marks=markedPlaces(field,background,new Set());
    const values=marks.map(t=>describe(field.items.get(t.id)));
    if(this.covered?.id===field.start)values.push(this.covered);
    const tried=(input,from)=>this.tested.has(tag(input,from));
    if(!this.imagine){
      // A weaker alternative retries a locally associated instrument at
      // contact, without forecasting a destination or a continuation.
      if(this.covered?.id!==field.start)return;
      const local=instruments.filter(t=>t.input!==this.omit&&this.covered.signs.includes(t.signs[0])&&!tried(t.input,field.start));
      if(local.length!==1)return;
      const {input}=local[0];
      m.plans++;
      return {index:0,next:{input,from:field.start},steps:[input],uses:[],rivals:[field.start],goal:{}};
    }
    const {out,cut}=alternativesOf({values,instruments,refuted:tried});
    if(cut){m.cut++;return}
    if(!out.length)return;
    m.possible+=out.length;
    const items=new Map(field.items);
    for(const {id}of values)items.set(id,{...items.get(id),open:true});
    const base=problemOf({...field,items},menu,links,blocked);
    if(!base)return;
    const goals=[{at:field.target},...marks.filter(t=>!visited.has(t.id)).map(t=>({at:t.id,reserve:1}))];
    const result=means({start:field.start,edges:base.transitions,goals,proposals:out,
      solve:examine(base,this.simultaneous),remaining:left});
    m.demands+=result.demands;m.expanded+=result.expanded;m.simulations+=result.simulations;
    if(result.cut)m.cut++;
    const q=result.best;
    if(!q)return;
    if(q.goal.at!==field.target)m.exploratory++;
    if(q.uses.length>1)m.composed++;
    m.plans++;
    return q;
  }
}
