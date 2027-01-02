// No question is accepted from a host. Build the competing ends before
// mobilising an operator. These are hypotheses of meaning, not rewards.
import {untested} from './contact-status.mjs';
import {occupies} from './means.mjs';
import {knowledge} from './knowledge.mjs';
import {packet,distinct} from './relations.mjs';

function describe(view,remaining){
  const goals=[];
  function pose(effect,missing,test,signal,assumption,extra={}){
    if(!missing.length)return;
    goals.push({effect,missing,test,signal,assumption,...extra});
  }
  if(view.relation==='response'&&view.sites.length){
    if(view.witness)pose('apply-change',['new-contact'],view.question,'measured-continuity',
      view.witness.mode==='move'?'reachable-contact':'repeatable-address');
    else pose('distinguish',['response'],view.question,'localized-change',
      view.observed?'reusable-consequence':'public-operation-has-an-effect');
  }
  if(view.relation==='contact'){
    const {places,at,visited,residue,outlets,association}=view;
    // A singled-out receiving site suggests arrival. It neither states a
    // reward nor rules out other obligations, including all first visits.
    if(outlets.length!==1||outlets[0]===at)return goals;
    const end=outlets[0];
    pose('occupy',[end],'relocation','arrival','arrival-alone');
    const free=places.flatMap((_,i)=>visited.includes(i)?[]:[i]);
    if(residue!=='restored'&&free.length>1&&free.length<=remaining&&free.includes(end)){
      pose('occupy',free,'departure-signature','persistent-mark','leave-no-gap',
        {once:true,protect:residue==='trail',end});
    }
    if(association&&!association.released&&association.receiver===end){
      const due=association.members.filter(i=>!association.touched.includes(i));
      if(due.length)pose('occupy',[...due,end],'receiver-change','associated-release',
        'all-associated-or-less',{end,contacts:due,bounds:association.bounds});
    }
  }
  if(view.relation==='exchange'){
    const pending=view.empty.flatMap((_,i)=>view.bindings.some(([,j])=>j===i)?[]:[i]);
    for(const sign of [1,-1]){
      // A public response can support a proposed reading without
      // changing any verified physical assignment. Keep its origin.
      if(view.syntax?.witness&&view.syntax.witness!==sign)continue;
      const fits=view.targets.filter(t=>t.sense===sign&&
        view.bindings.every(([i,j])=>t.contents[j]===view.types[i]));
      if(!fits.length)continue;
      const outcomes=distinct(fits.map(t=>t.contents));
      pose(pending.length?'fill':'check',pending.length?pending:['credit'],
        pending.length?'selection-and-two-ends':'credit-only',
        pending.length?'repeat-visible-content':'all-places-occupied',
        'orientation/'+sign,{sense:sign,outcomes});
    }
  }
  if(view.relation==='reserve'){
    const remaining=view.states.flatMap((v,i)=>v<2?[i]:[]);
    for(const kind of view.live){
      pose('settle',remaining,'replenishment-or-expense','quantity-at-commitment',
        'settle/'+kind,{exchange:kind,retained:kind===view.recall?.kind});
    }
  }
  if(view.relation==='commitment'){
    if(view.staged){
      pose('resolve-hold',[view.staged.index],'observable-change','release-at-settlement','escrow-until-confirmation');
    }else if(view.quantity&&view.open.length){
      pose('use-available',view.open,'renewal-before-next-debit','decrease-outstanding','discharge-each-position');
    }else if(view.canUndo&&view.last!==null&&view.open.length){
      pose('reclaim',[view.last],'identical-positions-and-quantity','reopen-capacity','recover-one-expenditure');
    }
  }
  if(view.relation==='mobility'){
    const {marks,state:s}=view;
    const pending=marks.flatMap((t,i)=>occupies(s,t)?[]:[i]);
    // Preserve obligations already met. An apparently occupied goal
    // cannot be spent as a free bearer without a restoration proof.
    const identities=marks.map((_,i)=>i);
    for(const role of ['agent','cargo']){
      const members=identities.filter(i=>marks[i].role===role);
      pose('align',pending.filter(i=>members.includes(i)),'contact-response',role+'-alignment',
        role+'-marks',{members});
    }
    // A contact with no known recipient may be a source of change.
    // Keep this as an experimental end with its own criterion. Reaching
    // this point is never evidence that the actual goal is satisfied.
    if(pending.length&&view.pool?.encountered){
      // A known connection does not exclude additional consequences
      // concealed by a movable obstacle on the only remaining passage.
      const unseen=view.pool.conditions.filter(c=>!c.gates.length||view.pool.interference).flatMap(c=>c.plates)
        .filter(i=>!view.pool.encountered.includes(i));
      for(const i of new Set(unseen))
        pose('align',[i],'observe-remote-change',view.pool.interference?
          'interrupted-route':'previously-unpaired-contact',
          (view.pool.interference?'additional-consequence/':'unresolved-trigger/')+i,{sample:i});
    }
    // The assignment of recipients is itself a premise. A shared visible
    // form may bind a movable participant or an environmental condition.
    // Keep these possibilities open until a discriminating observation.
    if(view.appearance&&pending.length&&remaining>1){
      const {pairs,readings}=view.appearance;
      const observed=new Set(readings.map(r=>r.site));
      for(const site of new Set(pairs.flat())){
        if(observed.has(site)||site===s.agents[s.turn])continue;
        const peers=pairs.filter(p=>p.includes(site)).flat().filter(u=>u!==site);
        const unresolved=peers.some(p=>!observed.has(p));
        const transfer=readings.some(t=>t.active===t.site&&peers.includes(t.site));
        // An inferred member can be pivotal even after its counterpart
        // has been tested. A refusal there is not a positive measurement
        // of control here.
        const inferred=view.appearance.derivations?.some(p=>p.source===site&&
          readings.some(r=>r.site===p.target&&r.active===r.from));
        if(s.agents.includes(site)&&!unresolved&&!transfer&&!inferred)continue;
        pose('align',[site],'observe-control','recipient-of-control','membership/'+site,
          {identity:{site,peers,transfer}});
      }
    }
    if(pending.length&&remaining>1&&view.neighbours?.[s.turn]?.length&&view.laws[s.turn].length>1){
      const holder=s.agents[s.turn];
      pose('align',[holder],'compare-contact','motion-under-contact','local-effect/'+holder,
        {discriminate:{holder,near:view.neighbours[s.turn],count:view.laws[s.turn].length}});
    }
    if(pending.length&&remaining>1)for(const due of untested(view))
      pose('align',due.missing,'observe-combined-effect','joint-activation',
        'response-to-conjunction/'+due.gates.join('-'),{activate:due});
    if(new Set(marks.map(t=>t.role)).size>1)
      pose('align',pending,'joint-occupancy','simultaneous-alignment','concurrent-marks',{members:identities});
  }
  if(view.relation==='expression'){
    const {words,links,lines,focus}=view;
    if(lines.length){
      const cells=new Set(lines.flat());
      const holes=[...cells].filter(i=>words[i].symbols.includes(null));
      const external=words.flatMap((w,i)=>!cells.has(i)&&!w.symbols.includes(null)?[i]:[]);
      const marked=holes.filter(i=>[...cells].every(j=>j===i||words[i].kind!==words[j].kind));
      if(external.length>1)for(const i of marked.length?marked:holes){
        const spans=lines.flatMap((l,j)=>l.includes(i)&&l.every(k=>k===i||!holes.includes(k))?[j]:[]);
        if(spans.length)pose('complete',[i],'check-substitution','support-agreement',
          'restore-gap/'+i,{spans,external,salient:marked.length===1});
      }
    }else if(focus){
      const samples=new Set(links.flat());
      const free=words.flatMap((_,i)=>samples.has(i)?[]:[i]);
      if(free.length===2){
        const fixed=samples.has(focus.word);
        const missing=fixed?[...samples].sort((a,b)=>a-b):[focus.word];
        pose('complete',missing,'check-substitution','support-agreement',
          fixed?'revise-correspondence':'complete-consequence',{free,fixed});
      }
    }
  }
  if(view.relation==='registration'){
    const missing=view.requirements.flatMap((v,i)=>v!=null&&v!==view.readings[i]?[i]:[]);
    if(view.visibility&&view.visibility.required.length)
      pose('distinguish',['unresolved-effect'],'check-effect-or-exposure',
        'unresolved-relation','contextual-evidence');
    else if(missing.length&&view.variation)
      pose('distinguish',['change-scope'],'compare-another-variation',
        'new-pattern-same-attribute','repeatable-partial-edit');
    else if(missing.length||view.maintain)
      pose('conform',missing.length?missing:['preserve'],'compare-with-public-reference',
        'reduce-observed-discrepancy',missing.length?'restore-agreement':'preserve-agreement');
  }
  if(view.relation==='constraint'){
    const missing=view.permitted.flatMap((t,i)=>t&&!t.includes(view.values[i])?[i]:[]);
    pose('conform',missing,'effect-and-reference','agreement-after-contact','compatible-readings');
  }
  if(view.relation==='match'){
    for(const [i,target] of view.alternatives.entries()){
      const differences=view.values.flatMap((v,j)=>v===target[j]?[]:[j]);
      if(view.incidence){
        for(const terms of view.incidence.live)
          pose('conform',differences,'intermediate-service','agreement-after-contact',
            'supported-pattern/'+i+'/'+terms.join('/'),{target,terms});
      }else pose('conform',differences,'affected-subset','agreement-after-contact',
        'supported-pattern/'+i,{target});
    }
  }
  return goals;
}
function information(x,g){
  if(g.effect==='apply-change')return {needs:'continuity-at-new-position',by:'before-contact',
    rivals:['substitution','position-specific-control','incidental-motion'],previous:x.location};
  if(g.effect==='distinguish'&&x.relation==='registration'&&x.visibility)return {
    needs:x.visibility.absent.length?'recover-missing-means':'verify-contextual-change',
    by:'before-losing-reachability',visibility:x.visibility,requirements:x.requirements,
    rivals:['permanent-absence','obscured','changed-operation']};
  if(g.effect==='distinguish'&&x.relation==='registration')return {
    needs:'which-part-can-vary-again',by:'before-losing-local-contact',
    variation:x.variation,requirements:x.requirements,
    rivals:['fixed-output','local-cycle','loss-of-preserved-feature']};
  if(g.effect==='distinguish')return {needs:x.question,by:'before-repeating-an-unexplained-operation',
    rivals:['local-rewrite','shift','stationary','elsewhere'],previous:x.observed};
  if(g.effect==='complete')return {
    needs:g.spans?'which-features-extrapolate':g.fixed?'which-rule-is-changeable':'which-properties-are-preserved',
    by:'before-a-substitution',
    rivals:g.spans?['whole-value','separable-attributes','incidental-correlation']:
      ['fixed-appearance','common-transformation','changed-alphabet']};
  if(g.sense!=null&&g.effect!=='check'){
    if(x.syntax?.witness)return {reading:x.syntax.witness,early:x.syntax.witness,
      needs:'indicated-end',by:'before-incompatible-placement'};
    const seen=new Set(x.changes.filter(t=>t.changes>=2).map(t=>-t.direction));
    const early=new Set(x.changes.filter(t=>t.changes>=1).map(t=>-t.direction));
    // Parallel orientation remains a convention, not a physical refutation.
    if(x.syntax)return {reading:seen.size===1?[...seen][0]:null,early:early.size===1?[...early][0]:null,
      needs:x.syntax.asked?'unresolved-after-contact':'end-versus-incidental-frontier',
      by:'before-incompatible-placement',rivals:['return-to-caller','leave-caller'],
      neutral:x.syntax.ends,opportunity:!x.held&&!x.syntax.asked};
    return {reading:seen.size===1?[...seen][0]:null,early:early.size===1?[...early][0]:null,
      needs:'direction-while-safe',by:'before-incompatible-placement'};
  }
  if(x.relation==='commitment')return {
    needs:x.staged?'read-release':!x.quantity?'restore-means':x.open.length>x.quantity?
      'unpriced-renewal':'which-obligations-remain',
    capacity:x.quantity,open:x.open.length,deficit:Math.max(0,x.open.length-x.quantity),
    by:'next-unsupported-use',rivals:['spend','recover','incomplete-activation','refusal']};
  if(g.effect==='settle')return {
    needs:g.missing.length>x.vector[0]?'make-up-deficit':'avoid-losing-access',
    units:x.vector[0],partial:x.states.includes(1),before:'last-affordable-operation',
    revoked:x.rejected,contrast:'change-of-quantity'};
  if(g.once)return {needs:'residue-after-departure',by:'before-premature-arrival'};
  if((x.access?.closed.length||x.access?.local?.length)&&g.effect==='occupy'){
    const a=x.access;
    return {needs:'duration-of-missing-access',by:'before-reusing-a-missing-link',
      rivals:['only-this-source','until-a-change','spontaneous-change','misleading-appearance'],
      contrast:a.closed,opposite:a.opened,possibleCauses:a.controls,status:a.status,
      ...a.local&&{previouslyOccupied:a.local},...a.origin&&{priorAvailability:a.origin},observations:a.observed,confirmed:a.confirmations,also:g.contacts?'response-of-another-site':null};
  }
  if(g.contacts)return {needs:'response-of-another-site',by:'before-arrival'};
  if(g.effect==='align'&&g.discriminate)return {
    needs:'joint-effect-of-an-active-body',by:'before-planning-with-an-unmeasured-contact',
    affected:g.discriminate.near,alternatives:g.discriminate.count,
    rivals:['no-contact','relative-displacement','permutation','obstruction']};
  if(g.effect==='align'&&g.identity)return {
    needs:'which-bodies-can-act',by:'before-projecting-on-a-disputed-population',
    rivals:['retains-control','receives-control','confounded-change'],
    affected:g.missing,alternatives:g.identity.peers};
  if(g.effect==='align'&&g.activate)return {
    needs:'scope-of-consequence',by:'before-committing-to-unavailable-access',
    rivals:['expected-release','no-release','additional-effect','displacement'],
    affected:g.activate.gates,requires:g.activate.plates};
  if(g.effect==='align'&&g.sample!=null)return {
    needs:x.pool?.interference?'effect-on-blocking-condition':'effect-without-known-receiver',
    by:'before-spending-last-accessible-unit',
    rivals:['no-change','revealed-passage','hidden-condition','unexpected-loss'],affected:[g.sample]};
  if(g.effect==='align')return {
    needs:'how-to-realize-correspondences',by:'before-consuming-available-support',
    rivals:['independent-occupancy','maintained-dependency','reusable-support'],
    affected:g.missing.map(i=>x.marks[i]),present:g.members.filter(i=>!g.missing.includes(i))};
  if(g.effect==='conform'&&x.relation==='registration')return {
    needs:'where-change-controls-disagreement',by:'before-losing-reference',
    affected:g.missing,readings:x.readings,requirements:x.requirements,
    rivals:['unrelated-representations','competing-change','independent-controls']};
  if(g.effect==='conform'&&x.relation==='constraint')return {
    needs:'which-interventions-preserve-agreement',by:'before-reusing-an-uncertain-effect',
    unknown:x.footprints.flatMap((t,i)=>t.length>1?[i]:[]),
    directions:x.orders,affected:g.missing};
  if(g.effect==='conform'&&x.incidence)return {
    needs:'admissible-intermediate-occupancy',by:'before-risking-a-service',
    sites:x.incidence.guards,alternatives:x.incidence.live,affected:g.missing};
  if(g.effect==='conform')return {needs:'extent-of-change',by:'before-next-restoration'};
  return {needs:g.test,by:'next-observation'};
}
const affects={'apply-change':'where-to-interact',distinguish:'which-effect-to-project',complete:'consistency-of-representations',align:'allocate-mobile-means','use-available':'keep-future-use','resolve-hold':'identify-release',
  reclaim:'avoid-exhaustion',settle:'protect-accessible-units',occupy:'where-to-approach',fill:'which-binding-remains-compatible',
  check:'whether-to-test-completion',conform:'which-discrepancy-to-remove'};

export function agenda({frame,menu,remaining},facts,{episode=0,tick=0,without=[]}={}){
  const book=knowledge({episode,tick});
  const view=book.put('observation','screen',{phase:'before',image:frame,menu,remaining,
    event:null,origin:'public-screen'},{status:'observed',sources:['screen/'+episode+'/'+tick]});
  const current=packet(facts),requests=[],unknown=[];
  for(const [i,x] of current.entries()){
    const ref='reading/'+i;
    book.put('assertion',ref,{subject:'display',relation:x.relation,domain:x},
      {premises:[view.id],until:tick,withdraw:['inconsistent-measurement','lost-grounding']});
    const readings=describe(x,remaining);
    if(!readings.length){unknown.push({ref,reason:'no-actionable-difference'});continue}
    for(const [j,g]of readings.entries()){
      const id=ref+'/'+j,reading=g.assumption;
      const rivals=readings.filter(h=>h!==g).map(h=>h.assumption);
      const measurement=information(x,g);
      const claim=book.put('hypothesis','candidate/'+id,{
        assumptions:[reading],excludes:rivals,discriminants:[g.test],
        forecasts:[g.signal],counterexamples:['missing-credit','unexpected-effect']
      },{premises:[ref],status:'assumed',until:tick});
      const end=book.put('goal','end/'+id,{
        result:g,evidence:[ref],completion:g.test,rivals,signal:g.effect==='distinguish'||g.sample!=null||g.activate||g.identity||g.discriminate?'public-response':'public-credit'
      },{premises:[claim.id],status:'assumed'});
      const due=book.put('obligation','due/'+id,{
        condition:g.missing,mode:'establish',beneficiary:end.id,due:remaining,
        means:[g.effect],capacity:1,witness:g.signal
      },{premises:[end.id]});
      const need=book.put('need','need/'+id,{missing:g.missing,affected:affects[g.effect],
        value:g.signal,measurement,lastUseful:Math.max(0,remaining-1)
      },{premises:[due.id]});
      if(without.includes(g.signal)){
        book.retract(claim.id,'withheld-assumption','expired');
        unknown.push({ref,reason:'withdrawn',signal:g.signal});
        continue;
      }
      // Derive the dispatch key by reading the obligation in the store.
      // Neither the emitter nor a measurement adapter supplies that key.
      const obligation=book.current(need.premises[0]);
      requests.push({id,ref,need:need.id,effect:obligation.value.means[0]});
    }
  }
  if(!current.length)unknown.push({ref:view.id,reason:'no-anchored-operator'});
  return {book,requests,unknown};
}

export function resolve(book,r){
  const need=book.current(r.need);
  if(!need)return;
  const due=book.current(need.premises[0]),source=book.current(r.ref);
  const goal=due&&book.current(due.value.beneficiary);
  if(!source||!goal)return;
  return {id:r.id,ref:r.ref,premise:r.need,law:goal.value.result,condition:due.value,
    relation:source.value.domain,measure:need.value.measurement};
}
