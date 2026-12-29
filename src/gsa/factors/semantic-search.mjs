// Test the paid hypotheses suggested by the active meanings of the
// scene. Training sees only the executed action, irrespective of which
// organ supplied it. A change is a possible experiment, never a goal.
import {readings,recognize} from './meaning-branches.mjs';
import {previousView} from './meaning-choice.mjs';
import {describeSituation,partitions,evaluateChoices,response} from './semantic-partitions.mjs';
import {interior} from './response-learning.mjs';
import {opKey} from './effects.mjs';
export const partitionCounts=()=>Object.fromEntries(
  'decisions observed positive grounded candidates compared enumerated merged evaluated fit choices alternatives simple pair triple disputed cut work adaptive guarded agreeing unsupported changed executed interrupted contradictions fresh retry credits failed'.split(' ').map(k=>[k,0]));
const eligible=p=>p&&!p.route&&!p.inference&&!p.movement&&!p.course&&
  ['response','responseTo','activation'].includes(p.relation);
export class SemanticSearch{
  constructor(){
    this.history=new Map();this.counts=partitionCounts();this.boundary();
  }
  boundary(){
    this.view=this.previous=this.pending=this.last=undefined;this.seen=new Set();
  }
  before(s,graph){
    this.view=recognize(s,graph,this.previous);
    this.seen.add(interior(s.rows));
  }
  input(c){
    const claims=readings(this.view,c);
    return {claims,item:describeSituation(this.view.scene,c,claims,this.last)};
  }
  decide(plan,options,left,tried,realize){
    this.pending=undefined;
    const r=this.counts;r.decisions++;
    if(!this.view||!eligible(plan)||!options?.length||left<2)return;
    const initial=realize(plan.command,plan);
    const first=this.input(initial).item,records=this.history.get(first.m);
    if(!records||records.length<4)return;
    const unique=new Set([opKey(initial)]),items=[first],plans=[plan];
    for(const q of options){
      if(!eligible(q)||q.relation!==plan.relation||tried(q.command))continue;
      const penalty=plan.utility-q.utility;
      if(penalty<0||penalty>.3)continue;
      const c=realize(q.command,q),k=opKey(c);
      if(unique.has(k))continue;
      const x=this.input(c).item;
      if(x.m!==first.m)continue;
      unique.add(k);items.push(x);plans.push(q);
      if(plans.length===10)break;
    }
    if(plans.length<2)return;
    r.candidates+=plans.length;r.compared++;
    const {rules,stats}=partitions(records,items);
    r.enumerated+=stats.possible;r.merged+=stats.equivalent;r.evaluated+=stats.visited;
    r.fit+=stats.fit;r.cut+=Number(stats.cut>0);
    if(!rules.length||stats.cut)return;
    r.choices++;r.alternatives+=rules.length;
    r[['simple','pair','triple'][rules[0].axes.length-1]]++;
    if(rules[0].contradicted)r.disputed++;
    const q=evaluateChoices(rules,items,{left:Math.min(left,3)});
    r.work+=q.work;
    if(q.cut){r.cut++;return}
    if(!q.tree?.choice||q.tree.height<2)return;
    r.adaptive++;
    const i=q.tree.choice.i;
    if(!i){r.agreeing++;return}
    const a=q.guesses[0],b=q.guesses[i];
    if(!a.n||!b.n){r.unsupported++;return}
    // Keep every immediate outcome already predicted as useful.
    // Models with no reading cannot authorize a replacement.
    if(b.probability<=a.probability||
      rules.slice(0,16).some((h,k)=>h.predictions[0]==='progress'&&!q.tree.cases.includes(k))){
      r.guarded++;return;
    }
    r.changed++;
    this.pending={key:opKey(items[i].command),before:a,after:b};
    return {choice:plans[i],proof:{law:'semanticPartition',retained:q.tree.hits,roles:first.m,
      alternatives:items.length,criteria:rules.length,basis:rules[0].axes,
      depth:q.tree.height,before:a,after:b,margin:plans[i].utility-plan.utility}};
  }
  observe(c,n,won,over){
    if(!this.view)return;
    const {claims,item}=this.input(c),r=this.counts;
    const symbol=response(this.view.scene,n,won,over,this.seen);
    if(symbol){
      r.observed++;r.positive+=Number(symbol==='fresh'||symbol==='credit');
      r.grounded+=Number(claims.length>0);
      this.last={...item,symbol};
      if(!this.history.has(item.m))this.history.set(item.m,[]);
      const log=this.history.get(item.m);
      log.push(this.last);if(log.length>28)log.shift();
    }
    if(this.pending){
      if(this.pending.key!==opKey(c))r.interrupted++;
      else{
        r.executed++;
        if(won)r.credits++;
        else if(over)r.failed++;
        else if(symbol==='fresh')r.fresh++;
        else if(symbol)r.retry++;
        if(symbol&&symbol!=='credit'&&symbol!=='fresh')r.contradictions++;
      }
    }
    this.previous=over?undefined:previousView(this.view,n,c,claims,won,true);
    this.view=this.pending=undefined;
  }
}
