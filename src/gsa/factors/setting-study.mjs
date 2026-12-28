// A click can edit one argument while another field remains active.
// First forecast that local change. Commit only after the visible
// configuration implements the simulated batch, then test its effects.
import {RevisableStudy} from './revisable-study.mjs';
import {sameEncoding as same} from './collections.mjs';
import {ground} from './setting-grounding.mjs';
import {hit} from './setting-panels.mjs';
import {stateOf,rulesOf,forecast,testForecast,chosen,transition,target} from './setting-pairs.mjs';
import {program,estimateEdits,settingPrice} from './setting-plans.mjs';
import {order,repeatedInput,compareSettlement} from './setting-pairs.mjs';
import {obligations} from './scope-study.mjs';
import {substitutes,priceHandovers} from './reassignments.mjs';
import {Effects} from './setting-effects.mjs';


function edit(z,batch,demand){
  for(const i of demand.wrong){
    const c=z.controls[i],op=batch[i];
    if(!op){
      const t=c.marks.find(t=>t.row===c.mark);
      if(t)return {i,t,what:'pause'};
      continue;
    }
    if(c.item!==op.item)return {i,t:c.inputs.find(t=>t.ink===op.item),what:'item',value:op.item};
    const t=c.marks.find(t=>t.row===op.sign);
    if(c.mark!==op.sign)return {i,t,what:'mark',value:op.sign};
    if(op.kind==='carry')return {i,t:t?.args.find(t=>t.ink===op.dest),what:'target',value:op.dest};
    return {i,what:'unknown'};
  }
}
function configured(test,after){
  if(!after||!same(stateOf(after),test.state))return false;
  const {i,what,value}=test.edit,c=after.controls[i];
  if(!c)return false;
  if(what==='pause')return c.mark==null;
  if(what==='target')return c.marks.find(t=>t.row===c.mark)?.target===value;
  return c[what]===value;
}

function tags(z){
  const {axis}=z.memory;
  return z.memory.symbols.map(t=>{
    const current=z.view.signs.find(k=>k[axis.b]===t.row);
    return {sign:t.row,form:t.shape,arity:t.arity,
      from:current?.buttons.map(k=>k.p)??[],to:current?.sites.map(k=>k.p)??[]};
  });
}

function checkPath(model,state,path,blocked,delay){
  const forecasts=[];
  for(const batch of path){
    const next=transition(model,state,batch,blocked);
    if(!next)return;
    state=next.state;
    blocked=delay?next.used:[];
    forecasts.push(state);
  }
  return forecasts;
}

function prepare(z,blocked,options){
  const state=stateOf(z),model=rulesOf(z);
  // Compare immediate reuse of a shared destination against one turn
  // of interruption. Prefer a schedule robust to both when lengths tie.
  const safe=program(model,state,z.controls,{...options,blocked,delay:1});
  const open=safe?.depth===1?undefined:program(model,state,z.controls,{...options,blocked});
  const chosen=!safe||open&&open.depth<safe.depth?open:safe;
  if(!chosen)return;
  return {...chosen,delay:Number(chosen===safe),tested:[safe?.depth,open?.depth]};
}

export class SettingStudy extends RevisableStudy{
  constructor(options={}){
    super('retract an observed batch that contradicted the predicted balances');
    this.options=options;
    this.confirmed=0;
    this.support=new Map();
    this.boundary();
  }
  boundary(){
    this.plan=undefined;this.paused=false;
    this.blocked=[];this.resume=undefined;
    if(this.memory)this.memory={...this.memory,live:false};
    if(this.options.noTransfer){
      this.memory=undefined;this.effects=undefined;this.support.clear();this.confirmed=0;
    }
  }
  anticipatePair(s,command){
    if(command.d!==5||!this.memory||this.paused)return;
    const z=ground(s,this.memory,this.options);
    if(!z)return;
    const expected=forecast(z);
    if(!expected)return;
    const scope={actors:z.controls.map(t=>t.who),sites:z.stock.map(t=>t.ink),
      signs:z.memory.symbols.map(({row,shape,arity})=>({row,shape,arity}))};
    return {memory:z.memory,expected,proof:{law:'delayedSettings',scope,
      state:expected.state,commands:expected.commands,predicted:expected.after}};
  }
  evaluatePair(trial,n){
    const z=ground(n,trial.memory,this.options);
    if(!z)return;
    return {ok:testForecast(trial.expected,z,false),actual:stateOf(z)};
  }
  inducePair(control,active,witness){
    this.effects??=new Effects();
    return this.effects.learn(control,active,witness);
  }
  propose(s,menu,left){
    if(this.paused||left<1||!menu.includes(5)||!menu.includes(6))return;
    const z=ground(s,this.memory,this.options);
    if(!z){this.paused=true;return}
    this.memory=z.memory;
    const model=rulesOf(z),state=stateOf(z);
    let plan=this.plan;
    let worlds=plan&&checkPath(model,state,plan.path,this.blocked,plan.delay);
    if(!worlds?.length){
      plan=prepare(z,this.blocked,this.options);
      if(!plan)return;
      worlds=checkPath(model,state,plan.path,this.blocked,plan.delay);
      if(!worlds?.length)return;
      this.plan=plan;
    }
    if(this.options.performerTests&&!plan.substitution){
      const decision=substitutes(plan.path,{
        opening:state,
        cost:batch=>batch.reduce((n,t,i)=>n+estimateEdits(z.controls[i],t),0),
        simulate:(s,p)=>checkPath(model,s,p,this.blocked,plan.delay),
        equivalent:(a,b)=>same(a.bags,b.bags)&&same(order(a.places),order(b.places)),
        complete:target
      });
      if(decision){
        plan.substitution=decision.proof;
        if(decision.proof.choice){
          plan.path=decision.path;
          worlds=checkPath(model,state,plan.path,this.blocked,plan.delay);
        }
      }
    }
    if(this.options.reservations&&plan.path.length>1&&!plan.handovers){
      const quote=priceHandovers(plan.path,{
        opening:{...state,blocked:this.blocked},
        advance(s,batch){
          const r=transition(model,s,batch,s.blocked);
          if(r)return {...r.state,blocked:plan.delay?r.used:[]};
        },
        equivalent:(a,b)=>same(a.bags,b.bags)&&same(order(a.places),order(b.places))&&
          same(order(a.blocked),order(b.blocked)),
        complete:target,cost:(before,commands)=>settingPrice(z.controls,before,commands)
      });
      if(quote){
        const {path,...proof}=quote;
        plan.handovers=proof;
        const counts=this.options.reservations;
        counts.assignments++;counts.trials+=proof.trials;
        if(proof.changed){
          const next=checkPath(model,state,path,this.blocked,plan.delay);
          if(next&&target(next.at(-1))){
            plan.path=path;worlds=next;counts.reassigned++;
          }
        }
      }
    }
    const batch=plan.path[0];
    const demand=obligations(chosen(z,model),batch.map(op=>[op]),same);
    if(!demand)return;
    const next=edit(z,batch,demand);
    const commit=!next;
    if(next&&!next.t||left<worlds.length+Number(!!next))return;
    const command=next?{d:6,p:hit(next.t.p,z.view.zoom)}:{d:5};
    const expected=commit&&forecast(z);
    if(commit&&(!expected||!same(expected.after,worlds[0])))return;
    const terminal=commit&&expected.terminal;
    const contributions=commit&&this.effects?.explain(z,model,expected);
    const mapping=tags(z).map(t=>({...t,consistent:this.support.get(t.form)??0}));
    const proof={law:'delayedSettings',phase:'projection',state,
      predicted:worlds[0],commit,commands:batch,remaining:worlds.length,mapping,covered:z.covered,
      ...z.memory.reading&&{dictionary:z.memory.reading},
      ...contributions?.length&&{contributions},
      ...plan.substitution&&{substitution:plan.substitution},
      ...plan.handovers&&{handovers:plan.handovers},
      tested:plan.tested,expanded:plan.expanded,effect:next&&{i:next.i,what:next.what,value:next.value},
      outcome:worlds.at(-1),complete:target(worlds.at(-1))};
    if(this.options.correctionTests){
      plan.untouched??=demand.held.filter(i=>batch[i]);
      plan.untouched=plan.untouched.filter(i=>demand.held.includes(i));
      proof.demand=demand;
      proof.untouched=plan.untouched;
      if(commit)proof.repetitions=plan.untouched.flatMap(i=>{
        const c=z.controls[i],entry=c.marks.find(t=>t.row===c.mark);
        const trial=entry&&repeatedInput(model,state,batch,i,this.blocked,left);
        return trial?[{i,point:hit(entry.p,z.view.zoom),...trial}]:[];
      });
    }
    return {command,proof,terminal,future:plan.path.slice(1),expected,edit:next,state,
      ...commit&&this.options.reservations&&{priorModel:model},
      utility:2+Math.log2(1+batch.filter(Boolean).length)+Math.log2(1+this.confirmed)};
  }
  test(q,n,credit){
    const z=n&&!credit?ground(n,this.memory,this.options):undefined;
    const ok=q.edit?!credit&&configured(q,z):testForecast(q.expected,z,credit);
    return {ok,z};
  }
  effect(n,q){return this.test(q,n,false).ok}
  observe(s,n,cmd,credit,q){
    if(!q){this.plan=undefined;return}
    const {ok,z}=this.test(q,n,credit);
    let timing;
    if(this.options.reservations&&!q.edit&&!credit&&q.expected&&q.priorModel&&z){
      const counts=this.options.reservations;
      timing=compareSettlement(q.priorModel,q.state,q.expected.commands,this.blocked,q.expected.after,stateOf(z));
      if(timing){
        counts.compared++;
        const changed=timing.alternatives.some(t=>t.agrees);
        counts.delayed+=+changed;
        counts.decisive+=+(changed||timing.ordinary);
      }
    }
    if(z)this.memory=z.memory;
    if(ok){
      this.confirmed++;
      if(!q.edit){
        const signs=new Set(q.expected.commands.filter(Boolean).map(t=>t.sign));
        for(const t of q.proof.mapping)if(signs.has(t.sign))
          this.support.set(t.form,1+(this.support.get(t.form)??0));
        this.plan.path.shift();
        this.plan.substitution=undefined;
        this.plan.handovers=undefined;
        this.plan.untouched=undefined;
        this.blocked=[];
        for(const site of q.expected.used){
          const demand=z?.memory.symbols.find(t=>t.arity===1&&signs.has(t.row));
          const token=demand?.records.find(r=>r.ink===site);
          if(!token)continue;
          const mark=z.view.objects.find(t=>same(t.p,token.p)&&t.glyph?.shape===demand.shape);
          if(!mark)this.blocked.push(site);
        }
        if(!this.plan.path.length)this.plan=undefined;
      }
    }else{
      this.plan=undefined;
      this.paused=true;
      // A failed balance implicates the batch, not any particular actor.
      // Suspend its explanations until a fresh isolated trial succeeds.
      if(!q.edit&&this.effects)this.effects=undefined;
      if(!credit&&z&&!same(stateOf(z),q.state))this.resume={rejected:cmd};
    }
    return {ok,actual:z&&stateOf(z),commit:!q.edit,withheld:this.blocked,...timing&&{timing}};
  }
}
