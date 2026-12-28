// Lift each signed two-time criterion to a conjecture about what a
// later operation could do. Neither polarity is a preferred outcome.
// Only the frozen policy can fill X, Y, T, U with perceptual values.
import {jointCriteria} from './possible-ends.mjs';

export function possibleUses(rules=jointCriteria()){
  const uses=[];
  for(const {condition,letters,lag} of rules){
    if(lag!==1||letters.length!==2)continue;
    const x=letters.find(t=>t.ago===1),y=letters.find(t=>t.ago===0);
    if(!x||!y||x.letter===y.letter)continue;
    uses.push({condition,context:x.holds,response:y.holds,
      otherwise:!y.holds,status:'conjecture'});
  }
  return uses;
}
const prior=possibleUses();
const valid=x=>typeof x==='boolean';
const admits=(x,positive)=>positive?x:1-x;
const usable=p=>p&&!p.route?.length&&Number.isFinite(p.utility);
export function identity(plan,key){
  const c=plan.command;
  // A place with a different visible operand does not automatically
  // qualify as the same operation. No command is stored for execution.
  return JSON.stringify([key(c),c.p?plan.forecast.b.operands:null]);
}
export const opportunityCounts=()=>({prepared:0,established:0,mismatch:0,unknown:0,early:0,
  unavailable:0,interrupted:0,followed:0,reordered:0,predicted:0,contradicted:0,unreadable:0,credit:0});

// One episode only. Undo and reset cut the adjacency relation.
// Arguments are anonymous public readings already available to the agent.
export class Opportunities{
  constructor(names,counts=opportunityCounts()){
    if(new Set(names).size!==names.length)throw Error('Duplicate reading');
    this.names=names.slice();this.counts=counts;this.before=null;
    this.rows=new Map();this.pending=null;
  }
  interrupt(){
    if(this.pending)this.counts.interrupted++;
    this.pending=null;this.before=null;
  }
  observe(id,facts,credit,ref,proof){
    const record={};
    if(this.pending){
      const p=this.pending;
      this.pending=null;
      const same=id===p.recipient;
      record.due={source:p.source,same};
      if(!same)this.counts.unavailable++;
      else{
        this.counts.followed++;
        this.counts.reordered+=Number(!!proof?.reordered);
        const v=credit?undefined:facts?.[p.y];
        const predicted=valid(v)?v===p.response:null;
        this.counts[predicted===null?'unreadable':predicted?'predicted':'contradicted']++;
        this.counts.credit+=Number(credit);
        record.due={...record.due,predicted,credit};
      }
    }
    if(proof?.stage==='prepare'){
      this.counts.prepared++;
      const v=credit?undefined:facts?.[proof.x];
      record.realized=valid(v)?v===proof.context:null;
      if(credit)this.counts.early++;
      else if(record.realized===true){
        this.counts.established++;
        this.pending={...proof,source:ref};
      }else this.counts[record.realized===null?'unknown':'mismatch']++;
    }
    if(credit||!facts)this.interrupt();
    else{
      if(this.before){
        if(!this.rows.has(id))this.rows.set(id,[]);
        this.rows.get(id).push({before:this.before,facts,ref});
      }
      this.before={id,facts,ref};
    }
    return Object.keys(record).length?record:undefined;
  }
  // Infer the two faces of the switch, including an absent effect.
  // An observed counterexample invalidates this exact deterministic law.
  // Unavailable measurements cannot supply either face.
  *switches(recipient){
    const rows=this.rows.get(recipient);
    if(!this.before||!rows||rows.length<2)return;
    for(const x of this.names){
      const now=this.before.facts[x];
      if(!valid(now))continue;
      for(const y of this.names){
        if(x===y)continue;
        const inContext=[],outside=[];
        for(const row of rows){
          const a=row.before.facts[x],b=row.facts[y];
          if(!valid(a)||!valid(b))continue;
          (a===now?outside:inContext).push(row);
        }
        if(!inContext.length||!outside.length)continue;
        const response=inContext[0].facts[y];
        if(!inContext.every(t=>t.facts[y]===response)||!outside.every(t=>t.facts[y]!==response))continue;
        const form=prior.find(t=>t.context!==now&&t.response===response);
        if(!form)continue;
        const pair=t=>[t.before.ref,t.ref];
        yield {...form,x,y,recipient,current:this.before.ref,
          support:[pair(inContext.at(-1)),pair(outside.at(-1))],
          balance:Math.min(outside.length,inContext.length)};
      }
    }
  }
  compare(plans,left,identify,tried,project){
    const usual=plans[0];
    if(!usable(usual)||left<1)return;
    if(this.pending){
      const p=this.pending;
      // Must be offered again independently, with an appropriate role.
      // If the normal choice already fits, simply measure it.
      if(identify(usual)===p.recipient)return;
      const choice=plans.find(t=>usable(t)&&identify(t)===p.recipient);
      if(!choice)return;
      const loss=usual.utility-choice.utility;
      if(loss>=p.value)return;
      return {choice,proof:{stage:'check',source:p.source,reordered:true,
        y:p.y,response:p.response,net:p.value-loss}};
    }
    if(left<2||!tried(usual))return;
    const recipient=identify(usual),rows=this.rows.get(recipient);
    if(!rows||rows.length<2)return;
    const alternatives=[],seen=new Set([recipient,...rows.map(t=>t.before.id)]);
    for(const choice of plans){
      if(!usable(choice)||tried(choice)||choice.utility<-.8||seen.has(identify(choice)))continue;
      alternatives.push({choice,projection:project(choice)});
      seen.add(identify(choice));
      if(alternatives.length===12)break;
    }
    if(!alternatives.length)return;
    // No extra votes for correlated sensors. Keep one strongest test.
    let best;
    for(const rule of this.switches(recipient)){
      for(const {choice,projection} of alternatives){
        const v=projection[rule.x];
        if(!Number.isFinite(v)||v<0||v>1)continue;
        const p=admits(v,rule.context);
        if(p<=.5)continue;
        const value=(2*p-1)*rule.balance/(1+rule.balance);
        const loss=Math.max(0,usual.utility-choice.utility);
        const net=value-loss;
        if(net<=0||net<=(best?.proof.net??0))continue;
        best={choice,proof:{...rule,stage:'prepare',net,loss,value,p,
          rival:'the earlier context accompanied the change but did not enable it'}};
      }
    }
    return best;
  }
}
