// Unknown contacts are possible questions. Visible rarity, agreement
// with a previous functional role and the cost of reaching a contact are
// independent quantities. No destination is supplied by the examiner.
import {key,at} from './scene.mjs';
import {explorePlacements,translationRules} from './translation-rules.mjs';
import {describe,scoreSites} from './contact-intent.mjs';

export function inquiryRoutes(s,model,menu,left,history=[],options={}){
  const actor=model.past?.actor;
  if(!actor||!s.objects.some(t=>actor.signature===t.signature)||!(left>0))return;
  const contexts=options.systems??translationRules(model,actor,menu,options);
  const sites=new Map(),edges=[],regions=new Map(),questions=[];
  const counters={origins:contexts.length,positions:0,contacts:0,cut:0,tests:0};
  for(const ctx of contexts){
    const z=explorePlacements(s,actor,ctx,left,options);
    if(options.order)regions.set(ctx.ground,z);
    counters.positions+=z.paths.size;
    counters.contacts+=z.frontier.length;
    counters.cut+=Number(z.cut);counters.tests+=z.tested;
    const controls=new Map(ctx.rules.map(q=>[q.d,q]));
    const stride=[0,1].map(j=>Math.max(1,...ctx.rules.map(t=>Math.abs(t.vector[j]))));
    for(const query of z.frontier){
      const items=query.touching.map(i=>s.all[i]).filter(t=>t?.bounded);
      if(!items.length||items.length>6)continue;
      const name=items.map(t=>t.signature).sort().join(';');
      if(!sites.has(name))sites.set(name,{name,pos:items[0].p,items,terms:describe(s,actor,stride,items)});
      edges.push({name,query,controls,path:z.paths.get(query.here),ground:ctx.ground});
    }
  }
  const ratings=scoreSites(sites,history),best=new Map();
  for(const {name,query,controls,path,ground}of edges){
    if(options.excluded?.has(name))continue;
    const site=sites.get(name);
    const e=ratings.get(name);
    const support=e.strong?e.roles+.5*e.colour:0;
    const rarity=Math.max(...site.items.map(t=>1/Math.sqrt(t.copies)));
    const cost=path.length+1;
    const indirect=path.reduce((n,t)=>n+Number(!controls.get(t.action).observed),0)+Number(!query.rule.observed);
    const score=support+rarity-.12*indirect/cost-.4*cost/left;
    const expected=path.length?path[0].to:key(query.q);
    const position=at(actor.p,controls.get(path[0]?.action??query.rule.d).vector);
    const proposal={site,ground,support,rarity,score,indirect,expected,position,cost,
      commands:path.map(t=>t.action).concat(query.rule.d),direction:query.rule.d,stance:query.here};
    if(options.order)questions.push(proposal);
    if((best.get(name)?.score??-Infinity)<score)best.set(name,proposal);
  }
  const routes=[...best.values()].sort((a,b)=>b.score-a.score);
  return {routes,sites,actor,counters,questions,regions};
}

export function purpose(alternatives){
  if(!alternatives?.routes.length)return;
  const [first,second]=alternatives.routes;
  // Opposite hypotheses can authorize a shared prefix.
  if(second&&Math.abs(first.score-second.score)<1e-9&&
    alternatives.routes.some(q=>Math.abs(q.score-first.score)<1e-9&&q.commands[0]!==first.commands[0]))return;
  return first;
}
