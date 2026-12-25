// A revisable law induced while playing. A compound change can be
// rejected, reproduced elsewhere on the same frame or applied after a
// verified return. The budget includes the material cost of that return.
import {sample} from './substrate.mjs';
import {locus} from './scene.mjs';
import {lift,matches,reduceSupply} from './replacements.mjs';

export function picture(scene,space){
  return space.items.map(t=>sample(scene.rows,t.bbox));
}
const receipt=(rule,plan,part)=>({
  form:rule.schema.form,reference:rule.witness,
  amount:plan.amount,required:plan.role.produced,progress:plan.role.progress,
  step:part,parts:plan.steps[0].length,options:plan.instances,checks:rule.checks,
  role:rule.schema.values.indexOf(plan.role.symbol),
  layout:rule.space.items.map(t=>t.p.concat(t.source)),
  state:plan.initial.map(x=>rule.schema.values.indexOf(x)),
  plan:plan.route
});

// A whole family may flash or be recoloured simultaneously. Trust an
// earlier view only if every corresponding pixel is related by one
// bijection and that view uses the already observed token alphabet.
export function namedFrame(space,known,final,film=[]){
  const prior=new Set(known);
  if(final.every(t=>prior.has(t)))return {words:final};
  if(!Array.isArray(film))return {words:final};
  for(let i=film.length-1;i>=0;i--){
    const rows=film[i];
    if(!Array.isArray(rows)||space.items.some(t=>rows.length<=t.bbox[3]||rows[0].length<=t.bbox[2]))continue;
    const words=space.items.map(t=>sample(rows,t.bbox));
    if(!words.every(t=>prior.has(t)))continue;
    const map=new Map(),back=new Map();
    let consistent=true;
    for(const [j,t] of words.entries())for(let k=0;k<t.length;k++){
      const u=t[k],v=final[j][k];
      if(map.has(u)&&map.get(u)!==v||back.has(v)&&back.get(v)!==u){consistent=false;break}
      map.set(u,v);back.set(v,u);
    }
    if(consistent)return {words,index:i};
  }
  return {words:final};
}
export function abstract(q,n,film){
  const before=q?.previous;
  if(!q||q.carrier||before?.address==null||!before.edits.includes(q.site.id)||
      !before.edits.includes(before.address))return;
  const addresses=[before.address,q.site.id];
  const {words,index}=namedFrame(q.space,before.content,picture(n,q.space),film);
  const schema=lift(q.space,addresses,before.content,words);
  if(!schema?.roles.length)return;
  return {schema,space:q.space,frame:index,checks:0,errors:0,
    witness:[before.scene.observation??'prior',q.scene.observation??'current']};
}
export class Transactions{
  constructor(options={}){
    this.options=options;
    this.counters={learned:0,offered:0,selected:0,tested:0,confirmed:0,
      contradicted:0,returned:0,credited:0};
    this.boundary();
  }
  boundary(){
    this.rule=this.agenda=this.request=this.initial=undefined;
    this.restored=false;
  }
  restore(exact,host){
    const requested=this.request;
    const rule=this.rule;
    if(!requested||!exact||host!=='reset'){
      const opening=this.initial;
      this.boundary();this.initial=opening;return;
    }
    this.agenda=this.request=undefined;
    this.restored=true;this.rule=rule;this.counters.returned++;
  }
  returnTo(b,start,current){
    if(!this.request||!b.canReset||!start||this.restored||this.options.noReturn||this.options.noRecovery)return;
    if(this.request.after!=null&&this.request.after!==current.frame_hash){this.request=undefined;return}
    if(this.request.length+1>b.left||start.hash===current.frame_hash)return;
    return {host:'reset',before:start,ref:current.observation_ref,
      question:'a projected route is available before this branch',
      rationale:'reuse a refutable local rule after an exact return'};
  }
  solve(scene,left){
    const rule=this.rule;
    if(!rule||rule.errors||this.options.noPlan)return;
    const {space,schema}=rule;
    const words=picture(scene,space);
    const plan=reduceSupply(space,schema,words,left);
    if(plan)return {plan,rule,part:0};
  }
  offer(scene,menu,left,plans,experiment){
    this.initial??=scene;
    if(experiment||!menu.includes(6)||!this.rule)return;
    const answer=this.agenda??this.solve(scene,left);
    if(!answer)return;
    const {plan,part,rule}=answer;
    const route=plan.route.slice(part);
    if(route.length>left||!route.length)return;
    const recipient=locus(scene,route[0]);
    if(!recipient)return;
    const command={d:6,p:route[0]};
    this.counters.offered++;
    plans.push({command,utility:2+rule.checks/(1+rule.checks),terms:[recipient],relation:'reduction',
      transaction:answer,transactionProof:receipt(rule,plan,part),route,cut:plan.cut,expanded:plan.expanded});
  }
  bind(plan,ask){
    if(!plan.transaction)return;
    this.counters.selected++;
    const {plan:route,part,rule}=plan.transaction;
    if(part+1===route.steps[0].length){
      ask('jointRewrite',null,true,'the effect extends beyond the proposed replacements',
        n=>matches(picture(n,rule.space),route.expected));
    }else{
      const target=rule.space.hit(route.steps[0][part+1]);
      ask('exposedAddress',null,true,'the next argument did not acquire a mark',
        n=>sample(n.rows,target.bbox)!==route.initial[target.id]);
    }
  }
  observe(p,n,credit,next){
    const action=p.plan.transaction,previous=this.agenda;
    this.request=undefined;
    this.agenda=undefined;
    if(credit){
      if(action)this.counters.credited++;
      return;
    }
    if(!n)return;
    if(action){
      const {rule,plan,part}=action;
      const last=part+1===plan.steps[0].length;
      const check=last?matches(picture(n,rule.space),plan.expected):
        plan.steps[0].slice(part+1).every(pt=>{
          const target=rule.space.hit(pt);
          return sample(n.rows,target.bbox)!==plan.initial[target.id];
        });
      if(!check){
        rule.errors++;this.counters.contradicted++;
      }else if(last){
        rule.checks++;this.counters.confirmed++;
      }else this.agenda={rule,plan,part:part+1};
      this.counters.tested++;
      return {last,check};
    }
    if(previous||this.rule)return;
    const rule=abstract(p.plan.rewrite?.q,n,this.options.noRecode?[]:next.film);
    if(!rule)return;
    this.rule=rule;this.counters.learned++;
    // Any initial route must be constructible with the same law.
    // Use the public opening, not a fabricated snapshot of a past turn.
    // Feedback has no host capabilities. Decide may authorize a reset
    // on the next observation, after charging it against the same budget.
    if(!this.options.noReturn&&this.initial&&
       !this.solve(n,next.left)){
      const old=this.solve(this.initial,next.left-1);
      if(old)this.request={length:old.plan.route.length,after:next.o.frame_hash};
    }
    return {learned:rule.schema.form,frame:rule.frame,return:this.request?.length};
  }
}
