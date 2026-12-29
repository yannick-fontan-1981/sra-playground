// Inspect the frozen proposal at decision time. All attributes are
// independent of the future route and of the outcome of the command.
export function routeEvidence(study,menu){
  const q=study?.pending,t=q?.proposal;
  if(!q||!t||!study.surface)return;
  const r=q.all.routes.find(a=>a.site.name===t.subject);
  const exact=q.all.questions.find(a=>a.site.name===t.subject&&a.commands[0]===t.command.d&&
    a.cost===t.suffix&&a.stance===t.stance)??r;
  if(!exact||exact.commands[0]!==t.command.d||exact.cost!==t.suffix)return;
  const other=q.all.routes.filter(a=>a.commands[0]!==t.command.d);
  const distinct=other.every(a=>a.support+a.rarity<exact.support+exact.rarity);
  const first=exact.commands[0];
  const controls=study.surface.contexts(q.all.actor,menu,{locations:false});
  const rule=controls.flatMap(a=>a.rules.filter(r=>r.d===first))[0];
  const stable=study.surface.samples.some(t=>t.authority);
  const established=!!rule?.observed&&rule.direct>=2;
  const terms=['all',q.assumption?'unseen':q.inferred?'material':'direct',
    t.terminal?'terminal':t.contact?'test':'route',
    t.proof.retained?'continued':'opening',t.proof.learned?'learned':'unknown',
    other.length?'competition':'single',distinct?'distinct':'shared',
    stable?'stable':'weak',established?'replicated':rule?.observed?'observed':'extrapolated',
    t.suffix<=2?'short':t.suffix<=5?'moderate':'far'];
  if(t.proof.learned&&distinct)terms.push('recognized');
  if(distinct&&t.proof.retained)terms.push('priorProgress');
  if(!t.proof.learned&&distinct&&other.length)terms.push('visible');
  if(t.proof.learned&&established)terms.push('learnedControl');
  if(distinct&&established)terms.push('establishedChoice');
  if(t.proof.learned&&t.proof.retained)terms.push('learnedContinuation');
  return {terms,t,exact,other,established,stable,distinct,rule,subject:q.all.actor};
}
