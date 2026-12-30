// Hypotheses of completed distributions. One state transition and one
// cost model apply whether the objective is grouping or assignment.
import {retain,continueDistribution,advanceDistribution} from './confirmed-distribution.mjs';
import {compose,transfer,complete,identity,lifting} from './allocation.mjs';
import {chronology} from './timing.mjs';
import {imprint,inferReferences,previews} from './references.mjs';
import {distributions} from './populations.mjs';
import {locus,taxicab,key} from './scene.mjs';
import {contours} from './carriage.mjs';
import {distill,expandGroup,fragments} from './subdivision.mjs';
import {stockSignature,Stock,matchesStock} from './residual-stock.mjs';
import {encoded} from './collections.mjs';
import {bindStock,evidence} from './observed-stock.mjs';

function terms(s,p){
  const t=locus(s,p);
  if(t)return [t];
  const choices=s.objects.slice().sort((a,b)=>taxicab(a.p,p)-taxicab(b.p,p));
  return choices.slice(0,1);
}
// Offer compiled calls alongside the ordinary finite search. Each
// application is checked on the current state, including the source
// already selected by the player. Keep a cheaper independent plan.
export function grouped(spec,places,left,focus,patterns,flat,permit){
  if(!patterns?.length)return flat;
  const cap=Math.floor((left+Number(focus!=null))/2);
  let best=flat;
  for(const [from,v]of places.entries()){
    if(focus!=null&&focus!==from||v.length<2)continue;
    for(const to of spec.items[v.at(-1)].where){
      if(from===to||to==null||!places[to])continue;
      let size=0;
      while(size<v.length&&spec.items[v.at(-1-size)].where.includes(to))size++;
      if(size<2||places[to].length+size>spec.capacity[to])continue;
      // Only members of the requested group may move in a recursive
      // call. Its other contacts are the exposed resident and the number
      // of spare slots. Compare permissions for every resident in transit.
      const equivalence=(state,members,origin)=>({
        inside:members.map(i=>members.map(k=>!!spec.precedence?.[i]?.includes(k))),
        classes:state.map((station,j)=>{
          const base=station.length-(j===origin?members.length:0);
          return encoded([Math.min(members.length,spec.capacity[j]-base),
            members.map(i=>[!spec.items[i].admissible||spec.items[i].admissible.includes(j),
              base>0&&!!spec.precedence?.[station[base-1]]?.includes(i)])]);
        })
      });
      const {answer,stats}=expandGroup(patterns,places,{from,to,size},
        (q,i,j)=>permit&&!permit()?undefined:transfer(spec,q,i,j),{maxSteps:cap,equivalence});
      if(!answer||answer.moves.length>cap)continue;
      const {moves,next,...binding}=answer;
      const rest=complete(spec,next)?[]:compose(spec,next,2*(cap-moves.length),undefined,undefined,undefined,permit)?.moves;
      if(!rest)continue;
      const route=moves.concat(rest);
      if(best&&(best.moves.length<route.length||best.subdivision&&best.moves.length===route.length))continue;
      const cost=2*route.length-Number(focus!=null);
      const subdivision={binding,stats,request:[from,to,size],tail:rest.length,
        primitive:flat?.moves.length,rule:patterns[binding.index]};
      best={moves:route,expanded:stats.expanded,cut:stats.cut,cost,subdivision};
    }
  }
  return best;
}
export function singleCommitment(spec,places){
  // A partial move followed by an unrestricted tail can exhaust the
  // allowance before independent goals are considered. Invest in the
  // procedure first when all unsettled items, including their covers,
  // have one common required destination and one source. Otherwise
  // select destinations and coordinate all their dependencies jointly.
  const pending=places.map((v,j)=>{
    const first=v.findIndex(i=>!spec.items[i].where.includes(j));
    return first<0?[]:v.slice(first).map(i=>spec.items[i].where);
  }).filter(a=>a.length);
  return pending.length===1&&pending[0].length>=2&&
    pending[0].every(goal=>goal.length===1&&goal[0]===pending[0][0][0]);
}
// Spend a fixed number of primitive transition queries. A successful
// reduction gives an upper bound for further search. Failure leaves the
// entire outstanding contract to the finite planner. A reduction is
// retained if both independent plans have the same price.
export function invest(spec,places,left,focus,patterns,max,scope=true){
  let paid=0;
  const visit=()=>{
    if(paid>=max)return false;
    paid++;
    return true;
  };
  const group=(!scope||singleCommitment(spec,places))?grouped(spec,places,left,focus,patterns,undefined,visit):undefined;
  const spent=paid,stop=group?group.cost-2:left;
  const plain=stop>=0&&paid<max&&lifting(spec,places)*2-Number(focus!=null)<=stop?
    compose(spec,places,stop,focus,undefined,max+1,visit,lifting):undefined;
  return {answer:plain??group,paid,spent,upper:group?.cost};
}
function nominate(spec,places,focus,left,verify,patterns,estimate,scope,stock,counts){
  const budgeted=estimate&&patterns?.length?invest(spec,places,left,focus,patterns,6400,!!scope):undefined;
  // Keep the independent historical fallback if a restricted search
  // cannot build a complete route. Report the two prices separately.
  // A verifiable residual avoids enumerating independent orderings
  // of the same allocation. Keep other methods for genuinely layered
  // assignments and for an exchange not yet justified by observation.
  const residual=stock?.residual(focus);
  let trail=residual??budgeted?.answer??grouped(spec,places,left,focus,patterns,compose(spec,places,left,focus));
  let recipientsProof;
  if(counts&&focus!=null&&!stock&&!complete(spec,places)){
    counts.examined++;
    const result=recipients(spec,places,focus,left-Number(!!(verify&&spec.approval)));
    if(result){
      const {best,...proof}=result;
      counts.alternatives+=proof.trials.length;
      if(best&&(!trail||best.cost<trail.cost)){
        trail={...best,cut:proof.cut};counts.replaced++;
      }
      recipientsProof=proof;
    }
  }
  if(!trail)return;
  const path=trail.moves.flatMap(move=>move.map(i=>spec.sites[i].p));
  if(focus!=null)path.shift();
  if(!path.length){
    if(!verify)return;
    path.push(5);
  }
  else if(verify&&spec.approval)path.push(5);
  if(path.length>left)return;
  const phase=trail.moves.length?(focus==null?'select':'apply'):'confirm';
  const [from,to]=trail.moves[0]??[];
  return {phase,path,moves:trail.moves,from,to,...recipientsProof&&{recipientsProof},object:from!=null?places[from].at(-1):undefined,expanded:trail.expanded??0,cut:trail.cut??false,subdivision:trail.subdivision,
    ...residual&&{residual:{projection:residual.projection,observed:residual.observed,
      remaining:residual.remaining,next:residual.moves.length?stock.expect(from,to):null}},
    ...(budgeted&&{pricing:{paid:budgeted.paid,procedure:budgeted.spent,upper:budgeted.upper,
      fallback:!budgeted.answer,chosen:trail.cost}})};
}
function proposition(q,spec){
  const {facts}=spec;
  return {origin:q.ref,coherences:Object.keys(facts).filter(k=>facts[k]===true),facts,
    sites:spec.sites.map(t=>t.p),counts:spec.capacity,desired:spec.items.map(t=>t.where),
    precedence:spec.precedence,explanation:spec.explanation};
}
export class Commitments{
  constructor(options,counts){
    this.options=options;this.counts=counts;
    if(options.nestTests)this.learned=new Map();
    Object.assign(counts,{formulated:0,decisions:0,supported:0,discarded:0,acquired:0,fulfilled:0,encoded:0,substitutions:0,cycles:0,ambiguous:0});
    this.boundary();
  }
  boundary(){this.current=undefined;this.rejected=new Set();this.initial=true}
  abandon(){
    const t=this.current;
    if(t){this.counts.discarded++;this.rejected.add(t.identity);this.current=undefined}
  }
  offer(q,scene,menu,left,plans){
    if(this.options.noAllocation||!menu.includes(6))return;
    const patterns=this.learned&&Array.from(this.learned.values());
    const preview=this.initial&&this.template&&!this.options.noPreview&&!this.options.noSubstitution;
    this.initial=false;
    if(!this.current&&(q?.mark||preview)){
      const possible=[];
      const context=q??{old:scene,ref:scene.observation};
      const extensions=preview?previews(scene,this.template,this.options):
        this.template&&!this.options.noSubstitution?inferReferences(q,this.template,this.options):[];
      for(const raw of extensions.length?extensions:q?.mark?distributions(q):[]){
        const spec=this.options.noConstraints?{...raw,precedence:undefined}:raw;
        const claim=proposition(context,spec);
        const id=JSON.stringify([claim.sites,claim.desired]);
        if(this.rejected.has(id))continue;
        const trial=nominate(spec,spec.places,spec.focus,left,menu.includes(5),patterns,this.options.liftTests,this.options.scopeTests);
        if(!trial)continue;
        possible.push({identity:id,claim,spec,memorize:this.options.reference&&imprint(context.old,spec),places:spec.places,focus:spec.focus,observed:0});
      }
      if(possible.length===1){
        this.current=possible[0];
        if(this.learned)this.current.effects=[this.current.places];
        const manifest=this.options.exchangeTests&&stockSignature(this.current.spec,context.old);
        if(manifest)this.current.stock=new Stock(manifest,this.options.scopedPrograms);
        if(this.options.trackContents)
          this.current.census=bindStock(context.old,this.current.claim.sites,this.current.places);
        if(this.current.spec.explanation){
          const x=this.current.spec.explanation;
          this.counts.substitutions++;this.counts.cycles+=+x.cycle;
          this.counts.ambiguous+=+(x.rivals>0);
        }
        this.counts.formulated++;
      }
    }
    const h=this.current;
    if(!h)return;
    const {spec,places,focus}=h;
    const resume=this.options.continueDistribution&&!h.stock&&spec.precedence;
    const v=(resume&&continueDistribution(spec,places,focus,left,menu.includes(5),h.saved))||
      nominate(spec,places,focus,left,menu.includes(5),patterns,this.options.liftTests,this.options.scopeTests,h.stock,this.options.reservations);
    if(!v){this.abandon();return}
    const phase=v.phase;
    if(phase==='apply'&&!q?.mark){this.abandon();return}
    const target=v.path[0];
    const command=Array.isArray(target)?{d:6,p:target}:{d:target};
    const t=terms(scene,command.p??spec.sites.at(-1).p);
    if(!t.length){this.abandon();return}
    if(resume&&!v.continuation){
      h.saved=retain(spec,places,focus,v.moves);
      if(h.saved)h.saved.origin=scene.observation;
    }
    const prior=h.observed+Number(!!h.spec.explanation);
    const predicted=prior/(prior+1);
    const application={phase,from:v.from,to:v.to,object:v.object,proposal:h.claim,
      ...v.recipientsProof&&{recipients:v.recipientsProof},...v.continuation&&{continuation:v.continuation},
      ledger:identity(places),observed:h.observed,...v.residual&&{residual:v.residual},...v.pricing&&{pricing:v.pricing},...v.subdivision&&{subdivision:v.subdivision}};
    plans.push({command,terms:t,relation:'distribute',route:v.path,allocation:application,
      expanded:v.expanded,cut:v.cut,utility:1+predicted});
  }
  bind(graph,plan,ask){
    const t=plan.allocation;
    if(!t)return;
    this.counts.decisions++;
    if(t.phase==='confirm')return;
    const group=graph.node('material','population',{size:this.current.spec.items.length});
    const site=graph.node('requested','population',{destinations:t.proposal.desired});
    const h=graph.echo(graph.link(group,'equalCount',site,'hypothesis'),[{ref:t.proposal.origin,goal:t.proposal.desired}]);
    const select=t.phase==='select';
    ask(select?'accessible':'assigned',plan.terms[0],true,h.alternative,
      ()=>this.confirmed);
  }
  observe(p,next,credit,effect,film){
    this.confirmed=undefined;
    const h=this.current;
    if(!h)return;
    const t=p.plan.allocation;
    // Check a sibling's intervention and a planned delivery against
    // the very same register, independently of the local pixel packet.
    let witness;
    const delivery=(from,to,item,packet)=>{
      const back=!!h.stock&&h.stock.state[to]!=null;
      const test=evidence(h.census,next,from,to,back,item);
      witness=test?.receipt;
      if(witness&&(witness.confirms===false||witness.kind==='silent'||back&&!witness.confirms))
        return {accepted:false};
      const observed=h.stock?.record(from,to,next);
      if(h.stock&&!observed)return {accepted:false};
      const accepted=!!observed||!!packet||!!witness?.confirms;
      if(accepted)h.census=test?.advance;
      return {accepted,observed};
    };
    if(!t){
      if(h.stock&&next&&h.focus!=null&&p.c.p){
        const to=h.spec.sites.findIndex(z=>key(z.p)===key(p.c.p));
        const changed=to>=0&&delivery(h.focus,to).observed;
        if(changed){
          h.observed++;h.focus=undefined;
          h.places=h.stock.state.map(i=>i==null?[]:[i]);
          return {participated:false,exchange:changed,...witness&&{witness}};
        }
      }
      this.current=undefined;return;
    }
    if(credit){
      if(h.memorize&&h.observed){
        const timing=!this.options.noTiming&&chronology(p.s.rows,film,h.spec.reference,h.memorize.axis);
        this.template={...h.memorize,timing,approval:t.phase==='confirm'};
        this.counts.encoded++;
      }
      this.counts.fulfilled++;
      let learned;
      if(this.learned&&h.observed){
        const end=t.phase==='apply'?transfer(h.spec,h.places,t.from,t.to):h.places;
        if(end&&complete(h.spec,end)){
          if(t.phase==='apply')h.effects.push(end);
          const rules=distill(h.effects);
          if(this.options.reservations){
            const novel=fragments(h.effects).parts.filter(t=>!rules.some(r=>encoded(r)===encoded(t.rule)));
            this.options.reservations.fragments+=novel.length;
            for(const part of novel)rules.push(part.rule);
          }
          for(const rule of rules)this.learned.set(encoded(rule),rule);
          learned={precedingVerified:h.observed,finalOnCredit:t.phase==='apply',rules};
        }
      }
      this.current=undefined;return {credit:true,phase:t.phase,...learned&&{learned},...h.memorize&&{timing:this.template?.timing}};
    }
    const {spec,places}=h;
    if(t.phase==='select'){
      const r=contours(p.s.rows,next.rows,p.c.p);
      this.confirmed=!!r.length&&(!h.stock||matchesStock(next,h.stock.contract,h.stock.state));
      if(this.confirmed){this.counts.acquired++;h.focus=t.from}
    }else if(t.phase==='apply'){
      const item=spec.items[t.object];
      const site=spec.sites[t.to],size=Math.max(...[0,1].map(j=>site.box[j+2]-site.box[j]+1));
      const qualified=effect?.packets.some(a=>a.tone===item.tone&&
        a.count===item.mass&&taxicab(a.to,site.p)<=size);
      const {accepted,observed:received}=delivery(t.from,t.to,item,qualified);
      this.confirmed=witness?.kind==='silent'?undefined:accepted;
      if(this.confirmed){
        this.counts.supported++;h.observed++;
        h.places=received?received.positions.map(i=>i==null?[]:[i]):transfer(spec,places,t.from,t.to);
        h.effects?.push(h.places);
        h.focus=undefined;
      }
    }else this.confirmed=false;
    const result={phase:t.phase,confirmed:this.confirmed,complete:complete(h.spec,h.places),...witness&&{witness}};
    if(h.saved)h.saved=advanceDistribution(h.saved,t.phase,this.confirmed,h.places);
    if(!this.confirmed)this.abandon();
    return result;
  }
}

// The origin is paid for and selected, not debited. Reprice whole
// continuations from that same origin, including any later extraction.
// A truncated suffix is inconclusive. The caller can keep its incumbent.
export function recipients(spec,places,focus,left,{limit=2400,avoid=new Set()}={}){
  if(!Number.isSafeInteger(focus)||!places[focus]?.length||left<1||limit<1)return;
  const item=places[focus].at(-1);
  const trials=[];
  let best,spent=0,cut=false;
  for(const [to,stock]of places.entries()){
    if(to===focus||avoid.has(to))continue;
    const moved=transfer(spec,places,focus,to);
    if(!moved)continue;
    const need=lifting(spec,moved);
    trials.push({to,need,stock:stock.length,complete:complete(spec,moved),moved});
  }
  trials.sort((a,b)=>a.need-b.need||a.stock-b.stock||a.to-b.to);
  for(const q of trials){
    const remaining=Math.min(left-1,best?best.cost-1:left-1);
    if(q.need*2>remaining){q.deferred=true;continue}
    if(spent>=limit){cut=true;break}
    const rest=compose(spec,q.moved,remaining,undefined,new Set(),limit-spent,()=>{
      if(spent>=limit){cut=true;return false}
      spent++;return true;
    },lifting);
    if(!rest)continue;
    q.cost=1+rest.cost;
    q.reopen=rest.moves.findIndex(([from])=>from===q.to);
    const moves=[[focus,q.to],...rest.moves];
    if(!best||q.cost<best.cost)best={moves,cost:q.cost,expanded:rest.expanded};
  }
  return {item,trials:trials.map(({moved,...trial})=>trial),best,spent,cut};
}
