// An inscription is a proposed material transformation, not a command.
// Compose its preconditions backwards with the common search, check the
// balances forwards, then bind each operation to the current display.
import {selectionTest,allocationTests} from './reservations.mjs';
import {RevisableStudy} from './revisable-study.mjs';
import {sameEncoding as same} from './collections.mjs';
import {OrderMemory,difference,agrees} from './glyph-order.mjs';
import {costGoal,alternatives} from './search.mjs';
import {allocate,predictBalance,schedule,empty,netProducts,resumeBatch,custody} from './material-flow.mjs';
import {readLedger,balances} from './glyph-inventory.mjs';

const id=JSON.stringify;
function back(initial,identify,estimate,complete,links,remaining,limit){
  if(remaining<0||limit<1)return;
  if(complete(initial))return [];
  const goal=costGoal(complete);
  const operators=q=>links(q).map(({pose,step,price})=>({
    command:step,project:()=>({state:pose,cost:price})
  }));
  const result=alternatives(initial,operators,[goal],{identify,estimate,complete,remaining,limit});
  return result.paths[0]?.path.map(t=>t.command);
}
export function provision(stock,goal,rules,budget,options={}){
  return schedule(back,stock,goal,rules,budget,options);
}
export function obligations(g,state,left,options={}){
  if(!empty(state)){
    if(options.stockLaws)return resumeBatch(g,state,left,(g,q,budget)=>obligations(g,q,budget,options));
    return;
  }
  const plan=allocate(provision,g,state,left,options);
  if(!plan)return;
  if(options.stockLaws){
    const required=g.goals.flatMap(({c},i)=>state.given[i]?[]:[c]);
    const net=netProducts(state.stock,plan.search.route,g.rules,required,g.rules);
    if(!net)return;
    plan.search.balance={remaining:net.remaining,usable:net.usable};
  }
  const path=[];
  for(const action of plan.actions){
    const expected=predictBalance(g,state,action);
    if(!expected)return;
    path.push({action,state,expected});
    state=expected;
  }
  if(!state.given.every(Boolean)||!empty(state))return;
  return {path,search:plan.search};
}

function bind(g,observation,action,options){
  const {op,c,i,rule,seat}=action;
  if(op==='take'){
    const p=options.fixed?g.entries.find(t=>t.ink===c)?.p:observation.positions.get(c);
    if(p)return {p,relocated:!g.entries.some(t=>t.ink===c&&same(t.p,p))};
  }
  if(op==='deliver')return {p:g.goals[i].p};
  if(op==='place')return {p:g.stations[g.rules[rule].slots][seat].p};
  if(op==='operate'){
    const r=g.rules[rule];
    const choices=observation.available.flatMap((ink,i)=>ink!=null?[{ink,i}]:[]);
    const matches=choices.filter(t=>t.ink===r.gate);
    const [hit]=matches.length===1?matches:[];
    if(hit)return {p:g.controls[hit.i].p,binding:{operator:r.gate,signal:hit.ink,
      alternatives:choices.length,position:hit.i,matched:hit.ink===r.gate}};
  }
}
function reading(g){
  return {frame:g.frame,types:g.types,tally:g.tally,requirements:g.goals.map(t=>t.c),
    capacities:g.stations.map(t=>t.length),rules:g.rules.map(({from,to,slots,mark})=>({from,to,slots,mark}))};
}
const evidence=(g,action)=>{
  const r=g.rules[action.rule];
  return r&&action.op==='operate'?{form:r.mark.shape,address:r.gate,from:r.from,to:r.to}:undefined;
};

export class MaterialStudy extends RevisableStudy{
  constructor(options={}){
    super('retract a transaction whose measured effect contradicted the printed relation');
    this.options=options;
    this.results=new Map();
    if(options.argumentOrder)this.orders=new OrderMemory();
    this.boundary();
  }
  boundary(){
    this.g=this.plan=this.pending=this.resume=undefined;
    this.paused=false;
    this.confirmed=0;
    this.orders?.boundary();
  }
  propose(s,menu,left){
    if(!menu.includes(6)||this.paused||left<1)return;
    let observation;
    if(!this.g){
      const opening=readLedger(s);
      if(!opening){this.paused=true;return}
      this.g=opening.g;observation=opening;
    }
    const g=this.g;
    observation??=balances(s,g);
    if(!observation)return;
    const {state}=observation;
    if(!same(this.plan?.path[0]?.state,state))this.plan=obligations(g,state,left,this.options);
    if(!this.plan||this.plan.path.length>left)return;
    const {path,search}=this.plan;
    // Check consequences before withdrawing the first resource, not
    // only when the operator is ready and the resources are committed.
    let exchange;
    if(this.orders)for(const step of path){
      const sign=evidence(g,step.action);
      if(!sign)continue;
      const q=this.orders.suggest(id([sign.form,sign.address]),sign.from);
      if(!q)continue;
      if(agrees(q,difference(sign.from,step.state.stock,step.expected.stock))===false)return;
      if(step===path[0])exchange=q;
    }
    const {action,expected}=path[0];
    const target=bind(g,observation,action,this.options);
    if(!target)return;
    const command={d:6,p:observation.point(target.p)},terminal=path.length===1;
    const mark=evidence(g,action);
    const proof={law:'materialFlow',phase:'projection',action,state,expected,...exchange&&{exchange},
      ...!this.confirmed&&{inscription:reading(g)},
      ...this.options.residualTests&&{reservation:selectionTest(g,path),
        ...!this.confirmed&&{withdrawals:allocationTests(g,path)}},
      ...mark&&{mark,verifiedEarlier:this.results.get(id(mark))??0},
      ...search.resumed&&{resumed:search.resumed},...search.balance&&{net:search.balance},
      binding:target.binding,relocated:target.relocated,
      confirmed:this.confirmed,expanded:search.expanded,operations:search.route,remaining:path.length};
    return this.pending={command,proof,terminal,future:path.slice(1).map(t=>t.action),
      utility:2+Math.log2(1+g.rules.length)+Math.log2(1+this.confirmed)};
  }
  effect(n,probe){
    return same(probe.proof.expected,balances(n,this.g)?.state);
  }
  observe(s,n,c,credit,test){
    const tried=this.pending;
    this.pending=undefined;
    if(!tried)return;
    if(!same(tried.command.p,c.p)||tried.command.d!==c.d){
      this.plan=undefined;
      return;
    }
    const {action,state,expected,mark,exchange}=tried.proof;
    const actual=!credit&&n?balances(n,this.g)?.state:undefined;
    const ok=credit?tried.terminal:!tried.terminal&&same(actual,expected);
    const counts=this.options.stockCounts;
    if(counts&&test){
      counts.attempted++;
      if(tried.proof.resumed)counts.resumed++;
      if(tried.proof.net?.usable.some(Boolean))counts.recyclable++;
      if(credit)counts.credit++;
      if(actual&&action.op==='take'&&actual.hand===action.c){
        const ledger={stock:state.stock.map(([kind,count])=>({owner:'source',kind,count})),held:null};
        const op={op:'select',kind:action.c,account:'source'};
        for(const debit of ['select','transfer']){
          const q=custody(ledger,op,{debit});
          if(q&&same(q.stock.map(t=>[t.kind,t.count]),actual.stock))counts[debit==='select'?'immediate':'delayed']++;
        }
      }
    }
    if(ok){
      this.confirmed++;
      this.plan.path.shift();
      if(mark&&actual)this.results.set(id(mark),(this.results.get(id(mark))??0)+1);
    }else{
      this.plan=undefined;
      this.paused=true;
      if(test&&!credit&&actual&&!same(actual,state))this.resume={rejected:action};
    }
    let comparison;
    if(this.orders&&mark&&actual&&ok){
      const effect=difference(mark.from,state.stock,actual.stock);
      const sample={symbol:id([mark.form,mark.address]),context:'table',args:mark.from,effect};
      const row=this.orders.observe(sample,{at:this.confirmed},exchange??null);
      if(exchange||row?.contrasts.length)comparison={contrasts:row?.contrasts,agrees:agrees(exchange,effect)};
    }
    return {ok,action,credit,actual,confirmed:this.confirmed,...comparison&&{comparison},
      ...mark&&{mark,observations:this.results.get(id(mark))??0}};
  }
  continuation(){
    const plan=this.plan?.path;
    if(plan?.length)return {complete:true,cost:plan.length,next:plan[0].action};
  }
}
