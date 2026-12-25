import {act,Investigation,numberOf,licensed} from './law-program.mjs';
import {readBasis,orientations} from './visual-axes.mjs';
import {readInventory} from './inventory-roles.mjs';
import {opening,blocked,transfer,viableAllocations,futureUses,exposePossession} from './inventory-transactions.mjs';
import {viewStock,stockFacts,readTransaction} from './inventory-projection.mjs';

const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const admissible=(m,e,o,w)=>stockFacts(m,e).every(t=>t.relation==='same-refill-amount'||
  eq(t.expect,t.read(o,null,w)));
export class TypedAllocation extends Investigation{
  constructor(k,options={}){super(k,'typed-allocation');this.options=options;this.carry=[]}
  recognize(b){
    if(![1,2,3,4,5].every(i=>licensed(b,i))||licensed(b,6))return;
    const basis=readBasis(b.rows);
    if(!basis?.ticks||basis.reverseX==null)return;
    const {local,axes}=orientations(b.rows,basis).next().value;
    const g=readInventory(local,this.options.memory===false?[]:this.carry);
    if(!g)return;
    const seen=viewStock(g,local);
    if(!seen||seen.at!==g.origin||seen.hand.length!==g.hand.length)return;
    return {basis,axes,g,state:opening(g),denied:new Set(),history:[],prior:this.amount,
      inherited:g.hand.flatMap(i=>g.tools[i].fromEpisode?[g.tools[i].mask]:[])};
  }
  decide(m,b){
    if(m.stop)return;
    const {g,state:s}=m;
    if(!m.plan?.path.length||m.plan.path.length>b.left){
      m.plan=viableAllocations(m,b.left,m.prior,this.options);
      if(licensed(b,7))m.plan=exposePossession(m,m.plan,b.left,this.options)??m.plan;
    }
    if(!m.plan){
      if(!m.history.length||!licensed(b,7)||s.energy===g.meter.shown&&s.at===g.origin)return;
      const retry=viableAllocations({...m,state:opening(g)},b.left-1,m.prior,this.options);
      if(!retry)return;
      return {command:act(7),cost:retry.path.length+1,strength:.997,law:'residual',
        evidence:{remaining:s.energy,restored:g.meter.shown,possible:retry.path.length}};
    }
    const {path,states,mask,gain,inspection,forecastCost}=m.plan,t=path[0];
    const law=inspection?'transmission':t.kind==='unlock'?'substitution':t.kind==='store'?'reservation':
      m.inherited.length?'transmission':'residual';
    return {command:act(m.axes[t.d-1]??t.d),law,cost:path.length,strength:.997,
      evidence:{states,inspection,forecastCost,at:s.at,hand:s.hand,places:g.slots.length,energy:s.energy,
        alternatives:g.tools.find(t=>t.alternatives)?.alternatives?.length,
        inherited:m.inherited,conditionalType:mask,assumedRefill:path.some(e=>e.kind==='refill')?gain:undefined,
        refillMeasured:m.measured,receiver:path.at(-1).s.at,
        uses:futureUses(g,path),trajectory:path.map(e=>e.d)},
      forecast:{at:t.s.at,stock:t.s.hand,opened:t.s.open,service:t.kind,won:t.won}};
  }
  foresee(m,b,c){
    const id=numberOf(c),d=id<=4?m.axes.indexOf(id)+1:id;
    m.test=transfer(m.g,m.state,d,m.prior??b.left,this.options);
    return stockFacts(m,m.test).map(q=>{
      const test={...q,prior:this.experience.get(q.relation)};
      const i=m.g.tools.findIndex(t=>t.alternatives?.length>1);
      const site=m.test.s.where[i];
      if(q.relation==='uncovered-types'&&site&&site!==m.test.s.at){
        const variants=m.g.tools[i].alternatives.map(mask=>
          q.expect.map(str=>str.startsWith(site+'=')?site+'='+mask:str));
        test.expect=variants;
        test.compare=(a,v)=>v.some(t=>eq(a,t));
      }
      return test;
    });
  }
  perceive(m,b,c,n,w){return readTransaction(m,n,w,m.test.d)}
  revise(m,b,c,n,w,own,o,checks){
    const {g,state:s}=m;
    m.history.push(s);
    let e=m.test;
    for(const q of checks)if(q.matched)this.experience.set(q.relation,q.proof);
    if(!o?.final||!o.v){m.stop=true;return}
    if(e.kind==='unlock'&&o.v.at===s.at&&g.tools[e.id]?.fromEpisode){
      const inherited=g.tools[e.id];
      inherited.alternatives??=[...new Set(g.doors.map(t=>t.mask))];
      m.inherited=[];
    }
    const candidates=g.tools.find(t=>t.alternatives);
    if(candidates){
      const old=candidates.mask;
      const surviving=candidates.alternatives.flatMap(mask=>{
        candidates.mask=mask;
        const probe=transfer(g,s,e.d,m.prior??b.left,this.options);
        return admissible(m,probe,o,w)?[{mask,probe}]:[];
      });
      candidates.mask=old;
      if(surviving.length){
        candidates.alternatives=surviving.map(t=>t.mask);
        const best=surviving.find(t=>t.mask===old)??surviving[0];
        candidates.mask=best.mask;e=best.probe;
      }
    }
    if(!admissible(m,e,o,w)&&e.kind==='unlock'&&o.v.at===e.s.at){
      const tool=g.tools[e.id],old=tool.reusable;
      tool.reusable=!old;
      const revised=transfer(g,s,e.d,m.prior??b.left,this.options);
      if(admissible(m,revised,o,w))e=revised;
      else tool.reusable=old;
    }
    if(!admissible(m,e,o,w)){
      m.denied.add(blocked(s,e.d));m.plan=undefined;
      if(w)return;
      if(o.v.at===s.at&&o.v.hand.length===s.hand.length&&!o.restored)
        m.state={...s,energy:o.v.energy};
      else m.stop=true;
      if(own&&n.canUndo)return {blocked:true,learned:true,back:1,reason:'item use or arrival contradicted the access model'};
      return;
    }
    if(w){
      this.carry=e.s.hand.map(i=>({...g.tools[i],source:n.o.observation_ref}));
      return;
    }
    m.state={...e.s,energy:o.final.energy};
    if(e.kind==='refill'){
      const observed=o.v.energy-s.energy+1;
      m.prior=observed;m.measured=true;this.amount=observed;
    }
    if(m.plan?.inspection&&e.kind==='store')m.probed=true;
    if(e.kind!=='refill'&&m.plan?.path[0].d===e.d&&checks.every(t=>t.matched))m.plan.path.shift();
    else m.plan=undefined;
    return {energy:m.state.energy,tools:m.state.hand,measured:m.measured,
      candidates:candidates?.alternatives.length};
  }
  restore(m,b,op){
    const reset=op?.host==='reset',s=reset?opening(m.g):m.history.pop();
    if(!s)return false;
    const v=viewStock(m.g,orientations(b.rows,m.basis).next().value.local);
    if(!v||v.energy!==s.energy||v.at!==s.at||v.hand.length!==s.hand.length)return false;
    m.state=s;m.stop=false;m.plan=undefined;
    if(reset)m.history=[];
    return true;
  }
}
