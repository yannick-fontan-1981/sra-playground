import {sameCommand} from '../../factors/scene.mjs';
import {generation} from './generation.mjs';
import {position,recognize} from './recurring-roles.mjs';
import {propagate,sameDistribution,reached,distances,available,distribute} from './distribution-conditions.mjs';

const read=(x,s)=>x.destinations.map(j=>Number(s.pool.includes(j)));

export function identify(s,menu,g,pattern,opts){
  const x=recognize(s,menu,g,pattern,opts);
  if(!x)return;
  const witnesses=x.destinations.map(j=>x.points[j]);
  const readings=read(x,x.state);
  return {...x,mode:'distributed',laws:['contact','static','rigid'],
    features:['repeated-contact','unassigned-markers','balanced-classes','available-direction'],
    report:{relation:'registration',readings,requirements:readings.map(()=>1),witnesses,maintain:false}};
}

export function reanchor(x,s,menu,cost){
  const g=generation(cost,'continue-distribution');
  if(!g.spend('comparisons',menu.length+x.dirs.length)||!x.dirs.every(d=>menu.includes(d)))
    x.failed='control-changed';
  return {continuing:!x.failed,work:g.stats,roles:x.state,marks:x.report.readings,
    ...(x.failed&&{stop:x.failed})};
}

function project(x,command,g){
  if(!x.dirs.includes(command.d)||!g.spend('comparisons',x.laws.length*(x.state.pool.length+2)))return;
  return x.laws.map(law=>({law,after:propagate(x,x.state,command.d,law)??x.state}));
}

function review(x,plan,ctx,g){
  if(!plan?.length||plan.length>ctx.remaining||
    !g.spend('comparisons',plan.length*(2+x.state.pool.length)))return;
  let v=x.state;
  for(const {d,after}of plan){
    if(!ctx.menu.includes(d))return;
    v=propagate(x,v,d);
    if(!sameDistribution(v,after))return;
  }
  return reached(x,v)?plan:null;
}

export function construct(x,r,ctx,allows,g,opts,why){
  if(!allows('multiplicity','rebind')||x.failed||!ctx.remaining||!x.laws.includes('contact')){
    why.stop=x.failed??'unavailable-transmission';return;
  }
  const {cost}=ctx;
  const series=why.distribution={positions:x.state,destinations:x.destinations,
    live:x.laws,scale:x.pattern.size,alignment:x.pattern.alignment,obligations:x.report.readings,roles:x.state.pool.length};
  let plan=!opts.noSuffixCheck&&review(x,x.plan,ctx,g);
  series.restored=!!plan;
  if(!plan){
    const rows=distances(x,g,opts);
    if(!rows){why.stop='missing-distance';return}
    const certificate=!opts.noPriorSupply&&available(x,rows,ctx,g,opts);
    if(certificate){
      const {status,cause,work,confirmed,allowed,consultation,optimistic,warranted}=certificate;
      series.capacity={status,cause,work,confirmed,allowed,consultation,optimistic,warranted};
      if(status==='insufficient'||status==='unresolved'){
        why.stop=cause??status;return;
      }
    }
    plan=distribute(x,rows,ctx,g,opts,series);
    if(!plan){why.stop=series.stop;return}
  }
  const command={d:plan[0].d};
  const options=project(x,command,g);
  if(!options||cost.available<=2||!g.spend('formed',1+plan.length,1))return;
  const selected=options.find(t=>t.law===(opts.forceRigid?'rigid':'contact'));
  if(!selected||!sameDistribution(selected.after,plan[0].after))return;
  const completion=reached(x,selected.after);
  const area=x.pattern.size**2,features=x.pattern.shapes.reduce((n,v)=>n+v.length,0);
  const receipt=completion?0:x.sites.length*(2*area+8+features)+options.length*(1+x.state.pool.length);
  if(receipt>cost.budget.edges){why.stop='cannot-observe';return}
  const event={expected:selected.after,alternatives:options,remaining:plan.length,
    exposure:receipt,completion};
  series.forecast=event;
  x.projection={event,command,plan};
  if(opts.withholdDistribution){why.stop='right-removed';return}
  return {ref:r.ref,scope:[r.id],earliest:plan.length,effect:r.law.effect,steps:plan.map(v=>({d:v.d})),
    basis:[{id:r.id,operation:'fill-remaining-roles',remaining:r.law.missing,expected:event}],
    done:[r.law.missing],info:[{in:1,test:r.law.test}],exposure:0,
    sideEffects:['unrealized-transmission','partial-visibility','blocked-access'],
    terminal:completion,revalidated:series.restored};
}

export function anticipate(x,s,command,cost){
  const p=x.projection;
  if(!cost.assess(0,2))return;
  if(p&&sameCommand(p.command,command)){
    return {owned:true,command,test:false,inquiry:false,
      view:{change:p.event.completion?'credit':'redistribution',expected:p.event}};
  }
  const g=generation(cost,'projection-on-another-choice');
  const alternatives=project(x,command,g);
  if(!alternatives)return;
  return {owned:false,command,test:false,inquiry:false,
    view:{change:'other-operation',expected:{alternatives},work:g.stats}};
}

export function reflect(x,before,after,t,cost,opts){
  const g=generation(cost,'observe-assignment');
  const fail=(status,stop)=>({status,stop,work:g.stats});
  if(t.view.change==='credit')return fail('contradicted','terminal-condition-denied');
  const actual=position(after,x,g);
  if(!actual)return fail('unmeasured','uncertain-identity');
  const {expected,alternatives}=t.view.expected;
  if(!g.spend('comparisons',alternatives.length*(actual.pool.length+1)))return fail('unmeasured','reading-limit');
  const compatible=alternatives.filter(v=>sameDistribution(v.after,actual)).map(v=>v.law);
  if(!compatible.length)return {...fail('contradicted','unknown-motion'),actual};
  const confirmed=!!expected&&sameDistribution(expected,actual);
  const old=x.laws;
  if(!opts.ignoreRevisions)x.laws=compatible;
  x.state=actual;
  x.report.readings=read(x,actual);
  x.plan=confirmed&&t.owned?x.projection.plan.slice(1):undefined;
  return {status:t.owned?confirmed?'confirmed':'contradicted':'measured',work:g.stats,
    actual,old,compatible,kept:x.laws,residual:x.plan?.length??0};
}
