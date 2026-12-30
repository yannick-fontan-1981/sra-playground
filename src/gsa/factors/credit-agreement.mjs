// Credit is a hypothesis about the whole transition. Compare the proposed
// intervention with earlier nonterminal uses from the same universe.
// A cross-universe vote concerns the effect of the preparation only.
import {opKey} from './effects.mjs';
import {CreditedRelations} from './credited-relations.mjs';
import {lookup,contrastAt} from './contribution-table.mjs';

export const columns='observed credited cold warm available protected choices ties matches changed challenged admitted compared approved refused issued tried confirmed denied idle unavailable restored'.split(' ');
export const agreementCounts=()=>Object.fromEntries(columns.map(k=>[k,0]));
const ordinary=t=>t&&!t.route&&!t.course&&!t.agreement&&
  (t.relation==='responseTo'||t.relation==='response'||t.relation==='activation');
const eps=1e-8;

export function distinguish(options){
  const scores=options.map(t=>t.score.combined);
  if(!scores.length||scores.some(x=>!Number.isFinite(x)))return;
  const top=Math.max(...scores),accepted=options.filter(t=>top-t.score.combined<eps);
  return accepted.length===1?accepted[0]:undefined;
}
export function improvement(best,held,floor){
  return best.combined>floor+eps&&best.combined>held.combined+eps&&
    best.role>0&&best.delta+best.relation>0;
}

export class CreditAgreement{
  constructor({counts=agreementCounts(),weights,apply=false,confirm=false}={}){
    this.memory=new CreditedRelations();this.floor=0;
    this.stats=counts;this.apply=apply;this.confirm=confirm;
    if(confirm)this.table=lookup(weights);
    this.interrupt();
  }
  interrupt(restored=false){
    if(restored)this.stats.restored++;
    if(this.pending)this.stats.unavailable++;
    this.pending=undefined;this.memory.restart();
  }
  decide(s,main,options,actual,tried,guard){
    const m=this.stats,history=this.memory;
    if(!history.episodes.length){m.cold++;return}
    m.warm++;
    if(!options?.length)return;
    m.available++;
    if(guard||!ordinary(main)){m.protected++;return}
    const read=history.read(s),list=[],known=new Set();
    for(const t of [main,...options]){
      if(!ordinary(t))continue;
      const c=actual(t.command,t),id=opKey(c);
      if(known.has(id)||t!==main&&tried(t.command))continue;
      known.add(id);
      const features=read(c);
      list.push({t,c,id,features,score:history.scores(features)});
    }
    if(list.length<2)return;
    m.choices+=list.length;
    const winner=distinguish(list),held=list[0];
    if(!winner){m.ties++;return}
    if(winner===held){m.matches++;return}
    m.changed++;
    if(!improvement(winner.score,held.score,this.floor))return;
    m.challenged++;
    let contrast;
    if(this.confirm){
      const prev=history.prior;
      if(!prev)return;
      const delta=contrastAt(prev.s,prev.command,s,this.table);
      const target=delta(winner.c),replaced=delta(held.c);
      m.compared++;
      const difference=target.change-replaced.change;
      if(difference<=eps){m.refused++;return}
      m.approved++;contrast={target,replaced,difference};
    }
    m.admitted++;
    if(!this.apply)return;
    const proof={earlier:history.episodes.length,retained:history.proof(winner.features).slice(0,6),
      proposed:winner.id,prior:held.id,choice:winner.score,baseline:held.score,
      threshold:this.floor,contrast,expected:'public progress',alternative:'repeatable intermediate operation'};
    this.pending=winner.id;m.issued++;
    return {choice:winner.t,proof};
  }
  observe(s,c,n,credit){
    const m=this.stats,history=this.memory;
    m.observed++;
    const top=history.episodes.length?history.scores(history.read(s)(c)).combined:0;
    if(!credit)this.floor=Math.max(this.floor,top);
    if(this.pending){
      if(opKey(c)===this.pending){
        m.tried++;
        if(credit)m.confirmed++;
        else{
          m.denied++;
          if(n&&s.rows.length===n.rows.length&&s.rows.every((r,i)=>r.length===n.rows[i].length&&
            r.every((v,j)=>v===n.rows[i][j])))m.idle++;
        }
      }else m.unavailable++;
      this.pending=undefined;
    }
    history.advance(s,c,n,credit);
    if(credit){
      m.credited++;
      this.floor=0;
      for(const e of history.episodes)for(const row of e.other)
        this.floor=Math.max(this.floor,history.scores(row).combined);
    }
  }
}
