// Bind a printed sign to an intervention, then replan from measured
// outcomes. Partial entries, acceptance and effects are distinct facts.
import {perception,Interpretations,consequence,samePose} from './diagram-effects.mjs';
import {strategy,actionKey} from './diagram-plan.mjs';
import {InputOrders} from './input-orders.mjs';
import {BudgetObserver} from './budget-observer.mjs';

const index=g=>JSON.stringify([g.actor,g.links.map(t=>t.at),g.locations.map(t=>[t.center,t.active]),g.panel.cards.map(c=>c.id)]);
const surface=g=>g.panel.keys.map(c=>c.base).join();

function check({g,plan,tile,last},n){
  if(!n)return {ok:false,lost:true};
  const {actor:after}=n,{issue,expected}=plan;
  if(tile==null)return {after,ok:samePose(after,expected)};
  if(!last){
    const marked=n.panel.keys[tile].base!==g.panel.keys[tile].base&&n.panel.lit.includes(tile);
    return {after,marked,ok:marked&&samePose(g.actor,after)};
  }
  const cleared=!n.panel.lit.length&&g.panel.lit.length>0;
  const change=cleared?consequence(g,n):undefined;
  const test=issue.kind==='contrast';
  const right=!test&&cleared&&change?.effect===issue.kind;
  const exact=right&&samePose(after,expected)&&(!issue.at||issue.at.join()===change.at?.join());
  return {after,cleared,right:test?undefined:right,ok:test?!!change:exact};
}

import {readDrawing} from './drawing-checks.mjs';
export class Writing{
  constructor(options={}){
    this.memory=new Interpretations(options);
    this.options=options;
    if(options.strokeTests)this.orders=new InputOrders();
    if(options.financeTests)this.budget=new BudgetObserver();
    this.boundary();
  }
  boundary(){
    this.context=undefined;
    if(this.options.scopedPrograms)this.surveys=[];
    this.budget?.boundary();
    this.pending=undefined;
    this.stroke=undefined;
    this.paused=false;
    this.last=undefined;
    this.refused=new Map();
  }
  propose(s,menu,left){
    this.pending=undefined;
    if(this.paused||!menu.includes(6)||!menu.some(d=>d>=1&&d<=4))return;
    const g=perception(s,this.context);
    if(!g){
      if(this.context)this.paused=true;
      return;
    }
    this.context=g.subject;
    const state=index(g);
    g.refusals=this.refused.get(state);
    if(this.stroke&&(this.stroke.state!==state||this.stroke.surface!==surface(g))){
      this.stroke=undefined;
      if(g.panel.lit.length)return;
    }
    const plan=this.stroke?.plan??strategy(g,this.memory,menu,left,this.options,this.budget?.propose(g));
    if(!plan)return;
    const {issue}=plan,{card,kind}=issue;
    if(card&&!this.stroke){
      const order=this.orders?.propose(card.id,card.keys,{vary:!!this.memory.type(card)});
      this.stroke={plan,filled:[],retries:0,state,surface:surface(g),order};
    }
    const ordering=this.stroke?.order;
    const tile=(ordering?.ordered??card?.keys)?.find(i=>!this.stroke.filled.includes(i));
    if(card&&(tile==null||left<card.keys.length-this.stroke.filled.length))return;
    const last=!!card&&this.stroke.filled.length+1===card.keys.length;
    const command=card?{d:6,p:g.panel.keys[tile].source}:{d:issue.d};
    const steps=plan.path?.map(p=>p.command.kind??p.command.d);
    const proof={law:'diagram',phase:tile==null?'move':last?'apply':'write',
      effect:kind,form:card?.id,entry:tile,prior:issue.ref,at:issue.at??issue.aim,
      ...ordering&&{ordering},...plan.finance&&{finance:plan.finance},...plan.checks&&{checks:plan.checks},
      continued:!!this.stroke?.filled.length,registered:this.stroke?.filled.slice(),
      from:g.actor,expected:plan.expected,expanded:plan.expanded,cut:plan.cut,
      arrives:plan.arrives,steps,assumptions:plan.assumptions,last:this.last};
    const task={command,proof,utility:3+Math.log2(1+(steps?.length??card?.keys.length??0)),
      terminal:!!plan.arrives&&steps?.length===1&&(!card||last)};
    this.pending={task,g,tile,plan,last,state};
    return task;
  }
  effect(s,t){
    if(t!==this.pending?.task)return false;
    return check(this.pending,perception(s,this.context)).ok;
  }
  observe(s,n,c,credit,test){
    if(!this.pending||this.pending.task!==test)return;
    const {g,tile,plan,last,state}=this.pending;
    if(credit)return {ok:!!test.terminal,complete:true};
    const after=n&&perception(n,this.context);
    const response=check(this.pending,after);
    if(!after){this.paused=true;return response}
    if(last&&this.surveys&&this.stroke)response.drawing=readDrawing(this.surveys,g,after,this.stroke,response.cleared);
    if(tile==null)response.learned=this.memory.learn(g,after,c);
    else if(last&&response.cleared){
      const result=this.memory.learn(g,after,c,plan.issue.card);
      response.learned=result;
      const order=this.orders?.record(this.stroke.order,response.ok);
      if(order)response.order=order;
      this.stroke=undefined;
      if(result?.effect==='location'||result?.effect==='extent')this.context.origin=[after.actor.x,after.actor.y];
    }else if(response.ok){
      this.stroke.filled.push(tile);
      this.stroke.surface=surface(after);
    }else if(++this.stroke.retries>1)this.paused=true;
    // An unchanged world after a complete drawing is a counterexample
    // at this pose. Do not spend another sequence just to repeat it.
    if(!response.ok&&(tile==null||response.cleared)){
      if(!this.refused.has(state))this.refused.set(state,new Set());
      this.refused.get(state).add(actionKey(plan.issue));
    }
    const funds=this.budget?.observe(g,after,response.learned);
    if(funds)response.funds=funds;
    this.last=response;
    return response;
  }
}
