// Infer a correspondence from demonstrations without imposing the same
// sizes, colours or number of targets. A mark can be a retained tool
// setting rather than the final response to a question.
import {readClass,induceClasses} from './descriptive-classes.mjs';
import {generation} from './generation.mjs';
import {markedControl} from './illustrated-parts.mjs';
import {schedule,projections,informativePrefix} from './connected-assignments.mjs';

const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);

export function transfer(x,g,options,why){
  const fit=induceClasses(x.records,g,options);
  if(!fit||g.stats.cuts.length){why.stop='no-consistent-class';return}
  const answers=[],labels=x.palette.labels,target=x.values.slice();
  why.inference={examples:fit.evidence,columns:fit.columns,tests:fit.tests,total:fit.total,
    retained:fit.support,implicit:x.context.implicit,context:x.context.color,answers};
  if(!g.spend('inspected',x.values.length+x.records.length+x.queries.length))return;
  if(!options.onlyObjects&&labels.includes(x.context.color))target[0]=x.context.color;
  const predictions=options.compareClassification?x.queries.map(q=>
    readClass(fit,x.records,q.fields,g,options,why)):null;
  if(g.stats.cuts.length){why.stop='classification-limit';return}
  for(const [n,q]of x.queries.entries()){
    const answer=predictions?predictions[n]:readClass(fit,x.records,q.fields,g,options,why);
    if(!answer||!labels.includes(answer.label)){why.stop='uncertain-class';return}
    const slot=target[q.i]=answer.label;
    const examples=x.records.filter(t=>t.label===slot);
    const interior=new Set(examples.flatMap(t=>t.inside));
    const [value]=interior;
    if(!g.spend('links',x.records.length+examples.reduce((n,t)=>n+t.inside.length,0)+q.members.length))return;
    const usable=!options.onlyObjects&&interior.size===1&&labels.includes(value);
    if(usable)for(const i of q.members)target[i]=value;
    answers.push({site:q.i,attributes:q.fields,answer,members:q.members,
      setting:usable?value:null});
  }
  if(options.withholdCategory){
    why.classHeld=target;why.stop='classification-withheld';return;
  }
  return target;
}
function bindings(x){
  return {values:x.values,targets:x.target,neighbors:x.neighbors,active:x.reading,labels:x.palette.labels};
}
function command(x,step){
  const point=step.select==null?x.points[step.apply]:x.palette.list.find(a=>a.t.color===step.select).t.p;
  return {d:6,p:point.slice()};
}
export function construct(x,r,{cost,remaining},allows,g,options,why){
  if(!allows('distinction','derive')||!allows('designation','correspond')||
     !allows('scope','parts')||!allows('binding','retained'))return;
  if(x.failed||cost.available<5||remaining<1){why.stop=x.failed??'verification-reserve';return}
  if(!x.target){
    x.target=transfer(x,g,options,why);
    if(!x.target)return;
  }
  if(!g.spend('links',x.values.length*2))return;
  const laws=x.laws??=options.noUnion?['individual']:options.joinedOnly?['connected']:
    ['individual','connected',...options.noRelevance||!allows('applicability','conditional')?[]:['compatible']];
  let plan=x.plan;
  if(plan&&same(x.before,x.values)&&x.last===x.reading&&plan.length<=remaining)why.rechecked=true;
  else{
    const strict=laws.includes('connected');
    let proposal=schedule(bindings(x),cost,remaining,{disjoint:!strict,noTemporary:options.noSpare});
    why.search=proposal.stats;
    // An over-conservative forecast may itself exhaust the opportunity.
    // If another hypothesis is still live, plan under that hypothesis
    // and make the first differentiating effect a paid experiment.
    if(!proposal.plan&&strict&&laws.length>1&&!options.noReopen){
      why.unresolved=proposal.reason;
      const combineTests=!x.observedApplication&&!x.observedSelection&&!options.noJointTests;
      const probe=!options.noContrast&&informativePrefix(bindings(x),laws,cost,g);
      if(probe)why.contrast={...probe,spent:{...cost.budget},influence:!options.withholdContrast};
      const priority=probe&&!options.withholdContrast?[probe.best.first,probe.best.second]:undefined;
      proposal=schedule(bindings(x),cost,remaining,{disjoint:true,combineTests,priority});
      why.fallback=proposal.stats;
    }
    if(!proposal.plan?.length){why.stop=proposal.reason??'already-conformant';return}
    plan=proposal.plan;
  }
  if(!g.spend('formed',plan.length+x.values.length,1)||cost.available<3)return;
  const steps=plan.map(s=>command(x,s));
  const first=plan[0],select=first.select!=null;
  const alternatives=select?[]:projections(bindings(x),first.apply,first.selected,laws,g);
  if(!alternatives)return;
  const distinct=alternatives.some(t=>!same(t.expected,alternatives[0].expected));
  const unsettled=select?!x.observedSelection:!x.observedApplication||distinct;
  if(unsettled&&(!cost.budget.probes||!cost.budget.investigations)){
    why.stop='verification-reserve';return;
  }
  const effect=select?'select-setting':'apply-setting';
  const best=alternatives.find(t=>same(t.expected,first.expected))??alternatives[0];
  const forecast={setting:first.select??first.selected,values:best?.expected??first.expected,
    touched:best?.affected??[],temporary:!!first.temporary,alternatives};
  const basis={id:r.id,remaining:r.law.missing,operation:effect,expected:forecast,
    reference:x.target,selected:x.reading};
  x.projection={command:steps[0],effect,select,forecast,plan,unsettled};
  why.planned={commands:steps.length,offset:first.apply??null,targets:x.target,
    controls:plan.filter(t=>t.select!=null).length,expected:forecast};
  return {ref:r.ref,scope:[r.id],effect:r.law.effect,steps,basis:[basis],
    done:[r.law.missing],earliest:steps.length,info:[{in:1,test:r.law.test}],
    ...unsettled&&!options.noRoleCheck&&{measurement:{after:1,before:2,signal:effect,
      alternative:select?'immediate-response':'setting-only',affects:[],defer:!!options.neutralReadings}},
    exposure:unsettled?1:0,sideEffects:['merge-neighbors','different-range'],
    terminal:steps.length===1,revalidated:!!why.rechecked};
}
export function anticipate(x,scene,command,cost){
  const p=x.projection;
  if(!p||command.d!==6||!same(p.command.p,command.p)||!cost.assess(0,x.values.length))return;
  return {command,owned:true,test:p.unsettled,inquiry:p.unsettled,
    view:{change:p.effect,expected:p.forecast,
      rival:p.select?'instant-change':'independent-sites'}};
}
export function reflect(x,before,after,t,cost){
  const g=generation(cost,'compare-application');
  const fail=(stop,status='unmeasured')=>({work:g.stats,status,stop});
  if(!g.spend('inspected',x.points.length*4))return fail('unread-targets');
  const setting=markedControl(after,x.palette,g),values=x.points.map(p=>after.label(p)?.color);
  if(setting==null||values.includes(undefined))return fail('lost-setting-or-site');
  const {select,plan}=x.projection;
  const expected=t.view.expected;
  if(!g.spend('comparisons',values.length*(expected.alternatives.length+2)))return fail('unpaid-revision');
  const live=select?x.laws:expected.alternatives.filter(a=>same(values,a.expected)).map(a=>a.rule);
  const ok=setting===expected.setting&&live.length>0&&(!select||same(values,expected.values));
  const actual={setting,values,changed:values.flatMap((v,i)=>v===x.values[i]?[]:[i]),
    matched:same(values,expected.values),live};
  if(!ok){
    x.failed='unexplained-setting-transition';x.plan=undefined;
    return {...fail(x.failed,'contradicted'),actual};
  }
  if(select)x.observedSelection=true;
  else x.observedApplication=true;
  x.laws=live;x.reading=setting;x.values=values;
  x.before=values.slice();x.last=setting;
  x.plan=same(values,plan[0].expected)?plan.slice(1):undefined;
  x.report={relation:'registration',readings:values.slice(),requirements:x.target.slice(),
    witnesses:x.points,maintain:false};
  return {work:g.stats,status:actual.matched?'confirmed':'contradicted',actual,
    revision:{retained:x.plan?.length??0,tested:select?'setting':'application'}};
}

export function reanchor(x,scene,menu,cost){
  const g=generation(cost,'reanchor-sites');
  if(!menu.includes(6)||!g.spend('comparisons',x.points.length*2)||
      markedControl(scene,x.palette,g)!==x.reading||
      !x.points.every((p,i)=>scene.label(p)?.color===x.values[i])){
    x.failed='different-setting-or-recipient';x.plan=undefined;
  }
  return {continuing:true,support:g.stats,...x.failed&&{stop:x.failed}};
}
