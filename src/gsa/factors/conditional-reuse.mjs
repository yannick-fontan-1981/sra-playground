// Recompute the circumstances after every step. Continuation is itself
// a hypothesis, not an instruction to replay the trajectory of a donor.
import {sameCommand,move} from './scene.mjs';
import {canReview} from './connect-plans.mjs';
import {estimate} from './learn-circumstances.mjs';
import {circumstances} from './repeat-circumstances.mjs';

const fields='observed prior protected considered measured mobile reused preferred agreed disputed suggested added skipped used switches repeats confirmed stalled changed credit later next checked interrupted restored';
export const reuseCounts=()=>Object.fromEntries(fields.split(' ').map(k=>[k,0]));
const ordinary=t=>canReview(t)&&!t.route&&t.relation==='response'&&move(t.command.d);
export function considerReuse(p,price){
  if(!Number.isFinite(p)||p<0||p>1||!Number.isFinite(price))return;
  const support=Math.max(p,1-p);
  const gain=Math.log(support/Math.max(1-support,Number.EPSILON))-Math.max(0,price);
  if(gain>1e-9)return {repeat:p>.5,gain};
}
export class ConditionalReuse{
  constructor({trees,stats=reuseCounts(),apply=false,control=false,reverse=false,dispute=false}={}){
    if(!trees?.repeat||!trees.reply||!trees.inverse)throw Error('Missing prior for repetition');
    this.trees=trees;this.stats=stats;this.apply=apply;this.dispute=dispute;
    this.method=control?'reply':reverse?'inverse':'repeat';
  }
  clear(restored=false){
    if(restored)this.stats.restored++;
    this.last=undefined;this.pending=undefined;this.future=false;
  }
  decide(s,menu,main,options,actual,tried,blocked){
    const m=this.stats,t=this.last;
    if(!t)return;
    m.prior++;
    if(!move(t.c.d)||!t.changed||blocked||!options?.length||!ordinary(main)){m.protected++;return}
    m.considered++;
    const facts=circumstances(t.s,t.c,s,{previous:t.previous,run:t.run,menu});
    if(!facts)return;
    m.measured++;
    if(facts.includes('response/bearers/none'))return;
    m.mobile++;
    const input=actual(main.command,main),held=sameCommand(input,t.c);
    if(held)m.reused++;
    const estimates=Object.fromEntries(Object.entries(this.trees).map(([k,v])=>[k,estimate(v,facts,4)]));
    const p=estimates[this.method],repeat=p>.5;
    if(repeat)m.preferred++;
    const dispute=(estimates.reply>.5)!==(estimates.repeat>.5);
    if(dispute)m.disputed++;
    if(held===repeat){m.agreed++;return}
    const choice=options.find(u=>ordinary(u)&&!tried(u.command)&&
      sameCommand(actual(u.command,u),t.c)===repeat);
    if(!choice)return;
    const offer=considerReuse(p,main.utility-choice.utility);
    if(!offer)return;
    m.suggested++;if(repeat)m.added++;else m.skipped++;
    if(!this.apply||(this.dispute&&!dispute))return;
    if(repeat)m.repeats++;else m.switches++;
    const proof={prior:t.c,held:input,proposed:actual(choice.command,choice),repeat,facts,
      estimates,method:this.method,gain:offer.gain};
    m.used++;this.pending=proof;
    return {choice,proof};
  }
  observe(s,c,n,credit,changed){
    const m=this.stats;m.observed++;
    if(this.future){
      m.next++;
      if(credit)m.later++;
    }
    this.future=false;
    if(this.pending){
      if(sameCommand(c,this.pending.proposed)){
        m.checked++;
        if(credit)m.credit++;
        else if(!changed)m.stalled++;
        else m.changed++;
        if(!credit&&n){
          this.future=true;
          const facts=circumstances(s,c,n);
          if(!facts?.includes('response/bearers/none')&&facts)m.confirmed++;
        }
      }else m.interrupted++;
      this.pending=undefined;
    }
    if(credit||!n){this.clear();return}
    const prior=this.last;
    this.last={s,c,changed,previous:prior?.c,run:prior?.length??0,
      length:prior&&sameCommand(prior.c,c)?prior.length+1:1};
  }
}
