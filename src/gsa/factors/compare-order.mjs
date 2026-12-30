// Propose a first operation from an unordered pair of independent weak
// suggestions. A predicted preparation is always a question. The next
// operation is decided from the next observation, never forced.
import {OrderReader,subtract,general} from './order-readings.mjs';
import {readContributions,recentlyMoved} from './credited-relations.mjs';
import {orderScores} from './order-contrast.mjs';
import {unpackOrder} from './order-weights.mjs';
import {opKey} from './effects.mjs';
import {sameCommand} from './scene.mjs';

const tags='decisions ordinary protected short challenged pairs ambiguous drawings priors simulations changed contents conflicting prepared supported issued tried disrupted silent response instant pending measured traces exact imperfect opposite unforeseen later follows laterCredit both restored observed credits';
export const priorityCounts=()=>Object.fromEntries(tags.split(' ').map(k=>[k,0]));
const eps=1e-9;
const ordinary=t=>t&&!t.route&&!t.agreement&&!t.course&&!t.access&&!t.inference&&
  !t.continuationTest&&!t.accessChanges&&['response','responseTo','activation'].includes(t.relation);
export function advantage(questions,{present=false,permission=false,requireChange=false}={}){
  const sorted=[];
  for(const t of questions){
    const {scores,delta,record}=t;
    const score=present?scores.now:permission?scores.possible:scores.effect;
    if(score<=delta+eps)continue;
    if(requireChange&&(!record.predictions.length||scores.possible>delta+eps))continue;
    sorted.push({...t,gain:score-delta});
  }
  sorted.sort((a,b)=>b.gain-a.gain);
  if(sorted.length>1&&sorted[0].gain<sorted[1].gain+eps)return {tied:true};
  return {best:sorted[0]};
}
export function checkOrder(s,c,n,motion,b,predictions){
  const prior={s,motion,command:c};
  const plain=readContributions(s,prior,motion)(b);
  const received=readContributions(n,prior,recentlyMoved(s,c,n,motion))(b);
  const actual=subtract(general(received),general(plain)),values=new Map(actual);
  const outcomes=predictions.map(({model,delta})=>{
    const confirmed=delta.filter(([k,v])=>values.get(k)===v).length;
    const opposed=delta.filter(([k,v])=>values.get(k)===-v).length;
    return {model,confirmed,opposed,n:delta.length,actual:actual.length};
  });
  return outcomes;
}
export class ComparativeOrder{
  constructor({models,stats=priorityCounts(),apply=false,present=false,permission=false,requireChange=false}={}){
    this.table=unpackOrder(models);this.stats=stats;this.apply=apply;
    this.scope={present,permission,requireChange};
    this.reader=new OrderReader();
  }
  interrupt(back=false){
    if(back)this.stats.restored++;
    if(this.pending)this.stats.disrupted++;
    this.pending=undefined;this.later=undefined;this.reader.reset();
  }
  decide(s,main,menu,left,actual,tried,protectedChoice=false){
    const m=this.stats;m.decisions++;
    if(left<2){m.short++;return}
    if(protectedChoice||!menu?.length||!ordinary(main)||this.pending){m.protected++;return}
    m.ordinary++;
    const held=actual(main.command,main),seen=new Set([opKey(held)]),candidates=[];
    for(const plan of menu){
      if(!ordinary(plan)||tried(plan.command))continue;
      const c=actual(plan.command,plan),key=opKey(c);
      if(seen.has(key))continue;
      seen.add(key);
      candidates.push({c,plan,delta:Math.max(0,main.utility-plan.utility)});
      if(candidates.length===3)break;
    }
    if(!candidates.length)return;
    m.challenged++;
    const prepare=this.reader.prepare(s,true);
    const comparisons=candidates.map(t=>{
      const record=prepare(t.c,held),scores=orderScores(this.table,record);
      m.pairs++;
      if(record.projected)m.simulations++;
      if(record.changed)m.changed++;
      if(scores.now>t.delta+eps)m.priors++;
      if(Math.abs(scores.effect)<eps)m.drawings++;
      if(scores.effect>t.delta+eps&&scores.possible<=t.delta+eps)m.contents++;
      if(scores.effect*scores.now<0)m.conflicting++;
      return {...t,record,scores};
    });
    const {best,tied}=advantage(comparisons,this.scope);
    if(tied)m.ambiguous++;
    if(!best)return;
    m.supported++;
    if(best.record.predictions.length)m.prepared++;
    if(!this.apply)return;
    const proof={question:'does doing this first change what the other operation can use?',
      proposed:best.c,other:held,domain:best.record.kind,comparisons:comparisons.length,
      scores:best.scores,price:best.delta,gain:best.gain,predictions:best.record.predictions};
    m.issued++;this.pending=proof;
    return {choice:best.plan,proof};
  }
  observe(s,c,n,credit,changed){
    const m=this.stats;m.observed++;if(credit)m.credits++;
    if(this.later){
      m.later++;
      const used=sameCommand(this.later,c);
      if(used)m.follows++;
      if(credit)m.laterCredit++;
      if(credit&&used)m.both++;
      this.later=undefined;
    }
    const q=this.pending;
    this.pending=undefined;
    if(q){
      if(!sameCommand(c,q.proposed))m.disrupted++;
      else{
        m.tried++;
        if(credit)m.instant++;
        else{
          if(changed)m.response++;else m.silent++;
          this.later=q.other;
          if(q.predictions.length){
            m.pending++;
            if(n){
              m.measured++;
              const results=checkOrder(s,c,n,this.reader.motion,q.other,q.predictions);
              for(const t of results){
                m.traces++;
                if(t.confirmed===t.n&&t.n===t.actual)m.exact++;
                else if(t.opposed)m.opposite++;
                else if(t.confirmed)m.imperfect++;
                else m.unforeseen++;
              }
            }
          }
        }
      }
    }
    this.reader.observe(s,c,n,credit);
  }
}
