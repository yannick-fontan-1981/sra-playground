import {sameCommand} from '../../factors/scene.mjs';
import {generation} from './generation.mjs';
import {collections,locate,footprint,sameGroup,distinguishable,frameAround} from './scoped-references.mjs';
import {seekService} from './observation-services.mjs';

const region=parts=>parts.flat().sort((a,b)=>a-b);
const signature=a=>a.join('.');
const eligible=(x,i)=>x.belief.has(i)&&!x.visited.has(i);
export function perceive(s,menu,g){
  const ref=collections(s,menu,g);
  if(!ref)return;
  const all=region(ref.parts);
  return {mode:'scoped',ref,parts:ref.parts,all,belief:new Set(all),
    visited:new Set(),asked:new Set(),unproductive:new Set(),tested:new Set(),
    failedMoves:new Set(),ancestors:[],opposite:false,
    features:['corresponding-vocabularies','partitioned-recipients','point-command'],
    report:{relation:'registration',readings:[0],requirements:[1],
      witnesses:ref.filled,maintain:false}};
}

export function reanchor(x,s,menu,cost){
  const g=generation(cost,'verify-address');
  const next=menu.includes(6)&&locate(s,x.ref,g);
  if(!next||!g.spend('comparisons',x.all.length)||!next.every((q,i)=>sameGroup(q,x.parts[i])))
    x.failed='lost-scope';
  return {continuing:!x.failed,work:g.stats,...x.failed&&{stop:x.failed}};
}

function opportunities(x,ctx,g,options,allows){
  const area=region(x.parts),available=new Set(area),larger=x.ancestors.at(-1);
  if(!g.spend('constraints',area.length*4+x.belief.size+x.ref.auxiliaries.length+x.parts.length))return;
  const fresh=[...x.belief].filter(i=>eligible(x,i)),elsewhere=fresh.some(i=>!available.has(i));
  const groups=x.parts.map((q,i)=>{
    const members=q.filter(j=>eligible(x,j));
    return {i,q,members,scope:signature(q),balance:Math.min(members.length,fresh.length-members.length)};
  }).filter(t=>t.members.length);
  const ranked=groups.sort((a,b)=>b.balance-a.balance||a.q.length-b.q.length||
    (options.reverseMembership?b.i-a.i:a.i-b.i));
  const single=ranked.find(t=>t.q.length===1);
  const test=ranked.find(t=>t.q.length>1&&t.balance>0&&!x.asked.has(t.scope));
  const group=ranked.find(t=>t.q.length>1&&!x.failedMoves.has('narrow/'+t.scope));
  const direct=ranked[0]?.members[0];
  const fallback=larger&&x.ref.auxiliaries.find(p=>!x.failedMoves.has('widen/'+signature(area)+'/'+p));
  const investigable=!!ctx.cost.budget.investigations;
  const permit=name=>investigable||x.tested.has(name);
  const enabled=allows('addressing','nested');
  // A failed descent can strand a live alternative. Reserve the cost
  // of testing both directions before spending on an unrelated probe.
  const protectedTests=enabled&&group&&x.ref.auxiliaries.length&&
    !options.noWider&&!options.spendReserve?
    Number(!x.tested.has('restrict'))+Number(!x.tested.has('restore')):0;
  const counts={remaining:fresh.length,visible:ranked.reduce((n,t)=>n+t.members.length,0),population:x.belief.size};
  const spatial=direct!=null&&distinguishable(x.ref,direct,g);
  const facts={
    open:fresh.length>0,named:x.parts.length===x.ref.filled.length,
    individual:!!single,choice:!!test,
    testable:!options.noBreadth&&permit('spread')&&(!x.unproductive.has('spread')||!!options.ignoreSilence),
    'direct-access':!options.noPoint&&direct!=null&&permit('point')&&x.unproductive.has('spread'),
    'outside-visible':allows('neighborhood','surround')&&spatial,
    'local-test':!x.tested.has('point')||!!x.local,
    targetable:!options.noPoint&&permit('point')&&ctx.cost.budget.investigations>protectedTests&&direct!=null&&!x.tested.has('point')&&
      x.unproductive.has('spread')&&ctx.remaining>1,
    refinable:enabled&&permit('restrict')&&!!group&&ctx.remaining>1,
    elsewhere,wider:enabled&&!options.noWider&&permit('restore')&&!!fallback&&ctx.remaining>1
  };
  return {facts,counts,single,test,group,direct,fallback,area,larger,protectedTests};
}

// Explicit baseline with the same hypotheses, inputs and operators.
function directConnection(f){
  return f.individual?'single':f.choice&&f.testable?'spread':
    f['direct-access']&&f['outside-visible']&&f['local-test']?'select':f.targetable?'point':
    f.refinable?'restrict':f.elsewhere&&f.wider?'restore':undefined;
}

export function construct(x,r,ctx,allows,g,options,why){
  const {cost}=ctx;
  if(x.failed||!cost.budget.probes||!allows('receptionWindow','witnesses')){
    why.stop=x.failed??(!cost.budget.probes?'probe-limit':'no-witness-comparison');return;
  }
  const q=opportunities(x,ctx,g,options,allows);
  if(!q||!g.spend('formed',x.all.length+10))return;
  const {facts,area,counts}=q;
  why.opportunity={facts,counts,reserve:q.protectedTests};
  let action;
  if(options.individualOnly){
    if(q.direct!=null&&(x.tested.has('point')||cost.budget.investigations))action='point';
  }else if(options.directReception)action=directConnection(facts);
  else{
    const link=seekService(facts,cost,g,options);
    why.link=link;
    action=link?.dispatch;
  }
  if(!action||g.stats.cuts.length){why.stop='no-identifying-experiment';return}
  const envelope=action==='select';
  if(envelope)action='point';
  const {ref}=x;
  const local=action==='single'?q.single:action==='spread'?q.test:action==='restrict'?q.group:null;
  const subset=local?.q??(action==='point'?[q.direct]:q.larger);
  const change=action==='restrict'||action==='restore';
  const p=action==='point'?ref.points[q.direct]:action==='restore'?q.fallback:
    ((action==='restrict')!==x.opposite?ref.outlined:ref.filled)[local.i];
  if(!g.spend('links',subset.length+1,1))return;
  const command={d:6,p},finish=action==='single',inquiry=!finish&&!x.tested.has(action);
  const visible={action,envelope,subset,area,counts,finish,change,
    predicted:finish?'credit':change?'scope':action==='spread'?'addressed-or-all':envelope?'new-isolating-contour':'referent-effect',
    rival:finish?'no-credit':change?'unchanged-or-foreign':'no-recipient-change'};
  why.realized=visible;
  // The reduction is conditional on a discriminating return. After
  // censorship that calculation is no longer eligible for this view.
  const gain=action==='spread'?local.balance:1;
  const hypotheses=action==='spread'?counts.remaining:2;
  const measurement={before:hypotheses,after:hypotheses-gain,
    signal:visible.predicted,alternative:visible.rival,separated:gain};
  x.projection={command,visible,inquiry};
  return {ref:r.ref,scope:[r.id],steps:[command],earliest:1,effect:r.law.effect,
    basis:[{id:r.id,operation:'distinguish-recipients',remaining:r.law.missing,expected:visible}],
    ...!options.noReceptionValue&&{measurement},
    done:[r.law.missing],info:[{in:1,test:r.law.test}],exposure:0,
    sideEffects:['lost-visibility','consumed-charge','wrong-control-role'],terminal:finish};
}
export function anticipate(x,s,command,cost){
  const p=x.projection;
  if(!p||!sameCommand(p.command,command)||!cost.assess(0,p.visible.subset.length+2))return;
  return {owned:true,command,test:true,inquiry:p.inquiry,view:{change:p.visible.predicted,
    expected:p.visible,rival:p.visible.rival}};
}

export function reflect(x,before,after,t,cost,options){
  const g=generation(cost,'compare-scope');
  const {visible,command}=x.projection;
  const {action,area,subset}=visible;
  const next=locate(after,x.ref,g);
  const moved=footprint(before,after,x.ref,g);
  if(!next||!moved||!g.spend('comparisons',6*x.all.length+x.belief.size)){
    x.failed=next?'measurement-budget':'unknown-address-map';
    return {status:'unmeasured',stop:x.failed,work:g.stats};
  }
  const now=region(next),stationary=sameGroup(now,area),matched=sameGroup(now,subset);
  const beforeCount=x.belief.size;
  const finish=(status,revision)=>({status,revision,before:beforeCount,retained:x.belief.size,
    tried:x.visited.size,moved,visible:now.length,work:g.stats,...x.failed&&{stop:x.failed}});
  x.tested.add(action);
  x.parts=next;
  if(!stationary){
    if(matched&&now.length<area.length){
      x.ancestors.push(area);
      if(action==='spread')x.opposite=!x.opposite;
      return finish(action==='restrict'?'confirmed':'contradicted',
        action==='spread'?'exchange-control-roles':'refined-without-pruning');
    }
    const rank=x.ancestors.findIndex(a=>sameGroup(a,now));
    if(rank>=0){
      x.ancestors.length=rank;
      return finish(matched?'confirmed':'contradicted','restored-reference');
    }
    x.failed='unexplained-remapping';
    return finish('contradicted');
  }
  if(action==='restrict'||action==='restore'){
    x.failedMoves.add(action==='restrict'?'narrow/'+signature(subset):
      'widen/'+signature(area)+'/'+command.p);
    return finish('contradicted','keep-original-view');
  }
  if(action==='single'){
    // A non-credit establishes only that this command failed at this
    // instant. Avoid repeating it without deleting a world hypothesis.
    x.visited.add(subset[0]);
    return finish('contradicted','attempted-without-credit');
  }
  if(action==='point'){
    if(visible.envelope){
      const frame=frameAround(before,after,x.ref,subset[0],g);
      if(frame===undefined){x.failed='observation-limit';return finish('unmeasured')}
      x.local=!!frame;
      if(frame){
        x.visited.add(subset[0]);
        return {...finish('measured','unique-contour'),frame};
      }
      return finish('contradicted','unconfirmed-contour');
    }
    if(options.individualOnly)x.visited.add(subset[0]);
    return finish(moved.length?'measured':'unmeasured',
      moved.length?'direct-influence':'no-direct-footprint');
  }
  x.asked.add(signature(subset));
  if(!moved.length&&!options.silenceMeansOutside){
    x.unproductive.add('spread');
    return finish('unmeasured','contrast-unavailable');
  }
  const spread=sameGroup(moved,x.all),contained=sameGroup(moved,subset);
  if(!spread&&!contained&&moved.length)return finish('unmeasured','ambiguous-footprint');
  const selected=new Set(subset);
  const keep=[...x.belief].filter(i=>selected.has(i)===spread);
  if(!keep.length)return finish('contradicted','refuse-empty-support');
  x.belief=new Set(keep);
  return finish('measured',spread?'global-reach':contained?'bounded-reach':'assumed-negative');
}
