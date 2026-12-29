// The ordinary policy proposes and protects its own plans. This
// adviser resolves exploratory comparisons left open by that policy.
// All in-game evidence comes from public transitions in this run.
import {opKey} from './effects.mjs';
import {rank,update} from './paired-preferences.mjs';
export const comparisonCounts=()=>Object.fromEntries(
  'opportunities actions compared applied terms disputes live used changes selected reached avoided chosen denied advances novel repeats losses credits conditions pairs opposed repeated conflicts withdrawn'.split(' ').map(k=>[k,0]));

export class PairAdvice{
  constructor(prior,live,counts=comparisonCounts()){
    this.prior=prior;this.local=live;this.counts=counts;
    this.visited=new Map();
  }
  choose(initial,options,threshold){
    if(!options?.length)return;
    const m=this.counts;
    m.opportunities++;
    // A finite comparison budget is shared by all gestures. Ignore
    // duplicates upstream, keep the incumbent, prefer inexpensive ties.
    const rows=[initial,...options.slice().sort((a,b)=>b.p.utility-a.p.utility||b.fixed-a.fixed).slice(0,11)];
    m.actions+=rows.length;
    const r=rank(rows.map(q=>q.f),this.prior,{live:this.local});
    m.compared+=r.comparisons;m.applied+=r.applied;m.terms+=r.terms;
    m.live+=r.local;m.disputes+=r.conflict;
    if(!r.applied)return;
    m.used++;
    const scores=r.rows.map(t=>(t.change+t.credit+t.safety)/3);
    let gain=0,pick=0;
    for(let i=1;i<rows.length;i++){
      const q=rows[i];
      const advantage=scores[i]-scores[0];
      if(advantage<=0)continue;
      const value=q.value-initial.value+advantage-(initial.p.utility-q.p.utility);
      if(value>threshold&&value>gain){pick=i;gain=value}
    }
    if(!pick)return;
    m.changes++;
    const a=r.rows[pick],b=r.rows[0];
    if(a.change>b.change)m.selected++;
    if(a.credit>b.credit)m.reached++;
    if(a.safety>b.safety)m.avoided++;
    return {best:rows[pick],gain,proof:{count:rows.length,support:r.terms,
      before:b,after:a,live:r.local,conflicts:r.conflict}};
  }
  observe(f,value,selected,matched,snapshot,previous){
    const m=this.counts;
    if(selected){
      if(!matched)m.denied++;
      else {
        m.chosen++;
        if(value>0)m.advances++;
        m[value===2?'credits':value===1?'novel':value===0?'repeats':'losses']++;
      }
    }
    if(!this.local||!snapshot?.hash||snapshot.menu==null)return;
    const context=previous?[opKey(previous.command),previous.positive,previous.run]:[];
    const id=JSON.stringify([snapshot.hash,snapshot.menu,snapshot.status,context]);
    if(!this.visited.has(id)){
      this.visited.set(id,new Map());
      if(this.visited.size>128)this.visited.delete(this.visited.keys().next().value);
      m.conditions++;
    }
    const prior=this.visited.get(id),key=opKey(f.command);
    if(prior.has(key)){
      m.repeated++;
      const old=prior.get(key);
      if(old&&old.value!==value){
        m.conflicts++;
        for(const x of prior.values())if(x&&x!==old){
          update(this.local,x,old,-1);m.withdrawn++;
        }
        prior.set(key,undefined);
      }
      return;
    }
    const now={mask:f.mask,values:f.values.slice(),value};
    for(const x of prior.values())if(x){
      m.pairs++;
      if(x.value!==value)m.opposed++;
      update(this.local,x,now);
    }
    prior.set(key,now);
  }
}
