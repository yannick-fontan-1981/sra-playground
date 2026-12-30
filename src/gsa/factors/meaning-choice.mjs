// The active path begins at the current world graph, before an action
// is proposed. The prior and the local learner use the same reader.
// Co-occurring labels do not provide independent votes for one event.
import {resolveTie} from './role-comparison.mjs';
import {SuccessGrammar,describeEvent,recallGain,resolveOpportunity} from './success-grammar.mjs';
import {ContextTrials} from './context-trials.mjs';
import {ProjectedContext} from './projected-context.mjs';
import {FunctionalOrder} from './functional-order.mjs';
import {aftermath,hypotheses} from './functional-roles.mjs';
import {MeaningTree,recognize,readings,measureBasis} from './meaning-branches.mjs';
import {opKey} from './effects.mjs';
import {move,displacements} from './scene.mjs';
export const meaningCounts=()=>Object.fromEntries(
  'steps models bound recognized alternatives roots learned branches forecasts inherited local inheritedRight localRight available tested verified contradicted child displaced conflicts proposed selected won localChanges remoteChanges repeated interrupted prior uses frozen adjustments protected first'.split(' ').map(k=>[k,0]));
const basic=p=>p&&!p.route&&['response','responseTo','activation'].includes(p.relation);
const channels=['local','related','finish'];
const live=x=>x.channel==='finish' ? .6 : x.channel==='related' ? .75 : 1;
export function interpret(tree,claims,revise){
  const answers=[],leaders=new Map();
  for(const m of claims)for(const name of channels){
    if(name==='related'&&!m.other.length)continue;
    const prior=tree.expect(m.path,name);
    if(!prior)continue;
    const r=revise?revise(m,prior):prior;
    const support=Math.abs(r.probability-.5)*Math.sqrt(r.evidence/(r.evidence+2));
    const hypothesis={claim:m,r,support};
    answers.push(hypothesis);
    if(!leaders.has(name)||leaders.get(name).support<support)leaders.set(name,hypothesis);
  }
  let value=0;
  for(const {r}of leaders.values()){
    // Absence of immediate credit is the normal intermediate case.
    // It is not, by itself, evidence against a preparatory action.
    const gain=r.probability-.5;
    value+=live(r)*(r.channel==='finish'?Math.max(0,gain):gain);
  }
  return {answers,claims,value,leaders:[...leaders.values()]};
}
export function previousView(view,n,command,claims,credit,functions=false){
  if(credit||!n)return;
  const focus=claims[0]?.subject;
  const positive=!!focus&&measureBasis(claims[0],n,false).local;
  if(functions){
    const window=aftermath(view.scene,n,command,view.previous?.functions);
    return {focus,positive,functions:window,actor:window.actor,rate:window.rate};
  }
  const motion=move(command.d)?displacements(view.scene,n).pairs:[];
  const pair=motion.length===1?motion[0]:undefined;
  return {focus,positive,actor:pair?.now,rate:pair&&Math.abs(pair.d[0])+Math.abs(pair.d[1])};
}
export class MeaningChoice{
  constructor(lessons=[],counts=meaningCounts(),options={}){
    this.counts=counts;this.tree=new MeaningTree(options.context?[]:lessons);this.options=options;
    if(options.context){
      this.context=new ProjectedContext(lessons,options.context,options.pooling?'pooled':'learnt');
    }
    if(this.context&&options.trials)this.trials=new ContextTrials(this.context,options.trials,options.applyCorrections);
    this.reader=this.context??this.tree;
    if(options.grammar)this.grammar=new SuccessGrammar(options.grammar);
    if(options.order)this.order=new FunctionalOrder(this.tree,options.order,{staticOnly:options.frozen});
    this.boundary();
  }
  boundary(restore=false){
    if(!restore)this.order?.boundary();
    this.grammar?.boundary();
    this.previous=undefined;this.view=undefined;this.pending=undefined;
  }
  before(s,graph){
    const r=this.counts;
    this.view=recognize(s,graph,this.previous);
    r.steps++;r.models+=graph.models.length;r.bound+=this.view.marked.size;
  }
  decide(initial,options,left,tried,actual,tie,catalog){
    const r=this.counts,view=this.view,counts=this.options.roles;
    if(!view)return;
    if(counts){
      const w=this.previous?.functions;
      if(w?.authority)counts.governed++;
      else if(w?.actor)counts.guessed++;
      if(w?.index.size)counts.responded++;
      counts.effects+=w?.index.size??0;
    }
    const examine=p=>{
      const c=actual(p.command,p);
      const plan=counts&&!p.bodies?{...p,bodies:initial.bodies}:p;
      const reasoning=interpret(this.reader,readings(view,c,plan),
        this.trials&&((m,r)=>this.trials.apply(m,r)));
      if(counts&&reasoning.claims.some(t=>Object.hasOwn(hypotheses,t.path[2])))counts.invoked++;
      const order=this.order?.evaluate(view,c,reasoning.claims);
      const recall=this.grammar?.forecast(describeEvent(view,c,reasoning.claims));
      const preference=tie&&{...tie(c),order,...recall&&{recall}};
      return {...reasoning,p,c,order,preference};
    };
    const current=examine(initial),seen=new Set([opKey(current.c)]);
    let chosen=current,gain=0;
    if(!this.previous)r.first++;
    if(!basic(initial))r.protected++;
    if(options&&basic(initial)&&left>0)for(const q of options){
      if(!basic(q)||q.relation!==initial.relation||tried(q.command))continue;
      const delta=initial.utility-q.utility;
      if(delta<0||delta>.32)continue;
      const k=opKey(actual(q.command,q));
      if(seen.has(k))continue;
      seen.add(k);r.alternatives++;
      const candidate=examine(q);
      if(this.grammar){
        if(!candidate.claims.length)continue;
        if(this.options.guard&&!resolveOpportunity(current.preference?.fixed,
          current.preference?.recall,candidate.preference?.recall))continue;
        const net=recallGain(current.preference,candidate.preference,delta,this.grammar.counts);
        if(net!=null&&net>gain){chosen=candidate;gain=net}
        continue;
      }
      if(this.order){
        // Reject unsupported changes, even when a raw novelty model
        // predicts an effect. At least one candidate role must bind.
        if(!candidate.claims.length)continue;
        r.available++;
        const net=tie?
          resolveTie(current.preference,candidate.preference,delta,tried(current.c)||this.previous?.positive===false):
          this.order.consider(current.order,candidate.order,delta);
        if(net!==undefined){
          r.proposed++;
          if(net>gain){chosen=candidate;gain=net}
        }
        continue;
      }
      if(!candidate.leaders.length||!current.leaders.length)continue;
      r.available++;
      const net=candidate.value-current.value-delta;
      if(net<.20||candidate.value<=.06||current.value>.04)continue;
      // Require at least one corroborated positive prediction about
      // this role and operation, not just an absence of contradictions.
      if(!candidate.leaders.some(({r:h})=>h.evidence>=2&&h.probability>=.65))continue;
      r.proposed++;
      if(this.context)this.context.counts.proposed++;
      if(net>gain){chosen=candidate;gain=net}
    }
    if(this.options.measureOnly){chosen=current;gain=0}
    r.selected+=Number(gain>0);r.recognized+=Number(!!chosen.claims.length);
    this.pending={chosen,switched:gain>0};
    this.context?.note(chosen,gain>0);
    if(this.trials){
      this.pending.trial=this.trials.prepare(view,chosen,catalog,left,actual,basic(initial),interpret);
      if(gain>0&&chosen.leaders.some(x=>x.r.correction))this.trials.counts.chosen++;
    }
    if(counts){
      const forms=chosen.claims.filter(t=>Object.hasOwn(hypotheses,t.path[2]));
      const grounded=chosen.leaders.filter(t=>forms.includes(t.claim));
      counts.choices+=Number(!!forms.length);
      counts.rivals+=Number(forms.length>1);
      counts.exact+=grounded.filter(t=>!t.r.inherited).length;
      counts.incomplete+=grounded.filter(t=>t.r.inherited).length;
      if(gain>0&&grounded.length)counts.selected++;
      if(gain>0&&current.leaders.some(t=>Object.hasOwn(hypotheses,t.claim.path[2])))counts.displaced++;
    }
    if(this.grammar){
      const z=this.grammar.counts;
      if(!this.grammar.witnesses)z.cold++;
      else if(!this.grammar.history.length)z.started++;
      if(gain>0)z.issued++;
    }
    if(!chosen.claims.length)return;
    r.roots+=chosen.claims.length;r.forecasts+=chosen.leaders.length;
    for(const {r:h}of chosen.leaders){
      if(h.inherited)r.inherited++;
      if(h.fixed)r.prior++;if(h.acquired)r.local++;
      if(h.conflict)r.conflicts++;
    }
    const first=chosen.leaders[0]?.claim??chosen.claims[0];
    return {choice:chosen.p,proof:{
      recognized:first.path,expects:first.expects,rival:first.rival,missing:first.missing,
      votes:chosen.leaders.map(({r})=>r),gain,switched:!!gain,
      candidates:seen.size,before:current.order?.value??current.value,after:chosen.order?.value??chosen.value,
      ...chosen.order&&{order:chosen.order},
      ...chosen.preference?.recall&&{recall:{fixed:chosen.preference.fixed,
        before:current.preference.recall,after:chosen.preference.recall}},
      ...chosen.order&&chosen.preference&&{priority:{fixed:chosen.preference.fixed,terminal:chosen.preference.terminal,
        localBefore:current.order.intent,localAfter:chosen.order.intent}}}};
  }
  observe(n,c,credit,over){
    const view=this.view,t=this.pending,r=this.counts;
    this.view=undefined;this.pending=undefined;
    if(!view||!t)return;
    if(opKey(t.chosen.c)!==opKey(c)||!n&&!credit){
      if(this.context)this.context.counts.interrupted++;
      if(t.trial)this.trials.counts.interrupted++;
      this.previous=undefined;r.interrupted++;return;
    }
    if(t.switched&&credit)r.won++;
    this.order?.observe(view,t.chosen,n,credit,over,t.switched);
    const {claims,leaders}=t.chosen;
    if(this.grammar){
      const z=this.grammar.counts;
      if(t.switched){
        if(credit)z.won++;
        else if(over)z.refused++;
        else if(claims.some(m=>{const b=measureBasis(m,n,false);return b.local||b.related}))z.positive++;
        else z.partial++;
        if(t.chosen.preference.recall.ending>.2)z[credit?'confirmed':'contradicted']++;
      }
      this.grammar.observe(view,c,claims,n,credit,over);
    }
    const results=claims.map(claim=>({claim,path:claim.path,values:measureBasis(claim,over?undefined:n,credit)}));
    this.trials?.observe(results,t.trial);
    this.context?.observe(t.chosen,results,t.switched,credit,over,this.options.frozen);
    for(const {claim,values:measured}of results){
      const old=this.tree.trace(claim.path).length;
      if(old<claim.path.length)r.branches++;
      if(old>=5&&old<claim.path.length)r.child++;
      if(!this.options.frozen){this.tree.learn(claim.path,measured);r.learned++}
      else r.frozen++;
      for(const {r:h,claim:target}of leaders){
        if(target!==claim||measured[h.channel]==null||h.probability===.5)continue;
        const match=measured[h.channel]===(h.probability>.5);
        r.tested++;r[match?'verified':'contradicted']++;
        if(h.inherited&&match)r.inheritedRight++;
        if(h.acquired&&match)r.localRight++;
        if(t.switched)r.uses++;
        if(this.options.roles&&Object.hasOwn(hypotheses,claim.path[2])){
          this.options.roles[match?'confirmed':'contradicted']++;
        }
        if(!match&&!this.options.frozen){
          const revised=this.reader.expect(claim.path,h.channel);
          if(revised&&revised.probability!==h.probability)r.adjustments++;
          if(revised&&(revised.probability>.5)!==(h.probability>.5))r.displaced++;
        }
      }
    }
    const first=claims[0]&&measureBasis(claims[0],n,credit);
    if(t.switched){
      if(first?.local)r.localChanges++;
      if(first?.related)r.remoteChanges++;
      if(first?.local===false&&first?.related!==true)r.repeated++;
    }
    if(this.options.roles&&credit&&leaders.some(t=>Object.hasOwn(hypotheses,t.claim.path[2]))){
      this.options.roles.passed++;
      if(t.switched)this.options.roles.earned++;
    }
    this.previous=over?undefined:previousView(view,n,c,claims,credit,!!this.options.roles);
  }
}
