// A recurring support can bear a smaller drawing. Read it using the
// largest uniform sampling unit allowed by all its internal boundaries.
// No colour is designated as foreground, background or marker.
import {externalScale} from './quantity.mjs';
import {combine} from './inventory.mjs';
import {sharedDomains} from './capacity-routes.mjs';
import {implied} from './regularities.mjs';
import {inspect} from './autonomy.mjs';
import {frames} from './lattice.mjs';
import {by,key,midpoint,contains,period} from './scene.mjs';
import {orient} from './orbits.mjs';
import {vocabulary} from './symbols.mjs';
import {contrastGroups,apply} from './cases.mjs';
import {proposeInterventions,evidence,learnScope,different,courses} from './interventions.mjs';
import {responseScope,diagnosticEdit,measureScope,repeatTest} from './scope-study.mjs';
import {sameSequence} from './collections.mjs';
import {reviseIntervention} from './response-patterns.mjs';

export function detail(s,bbox){
  const [x,y,r,v]=bbox;
  if(x<0||y<0||r>=s.w||v>=s.h||x>r||y>v)return;
  const scale=period(r-x+1,v-y+1,(i,j)=>s.rows[y+j][x+i]);
  const tokens=[];
  for(let j=y;j<=v;j+=scale)for(let i=x;i<=r;i+=scale)tokens.push(s.rows[j][i]);
  return {a:(r+1-x)/scale,b:(v+1-y)/scale,scale,tokens,bbox,p:midpoint(bbox)};
}
const translate=([x,y],[dx,dy],[u,v])=>[x+dx*u,y+dy*v];
const anchor=d=>d.tokens[(d.tokens.length-1)/2];
export function offsets(d){
  const {a,b,tokens}=d;
  return tokens.flatMap((token,i)=>{
    const delta=[i%a-(a-1)/2,Math.floor(i/a)-(b-1)/2];
    return delta.some(Boolean)?[{delta,token}]:[];
  });
}
export function granular(s,options={}){
  const grids=[];
  for(const cohort of by(frames(s),f=>key(f.size)+'/'+key(f.step)).values()){
    const {step,size}=cohort[0],[a,b]=size;
    if(Math.max(a,b)<3)continue;
    const members=cohort.flatMap(f=>f.members);
    const sites=new Map(),hints=new Map();
    for(const t of members){
      sites.set(key([t.x,t.y]),t);
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
        const p=translate([t.x,t.y],step,[i,j]);
        const k=key(p);
        if(!hints.has(k))hints.set(k,{p,n:0});
        hints.get(k).n++;
      }
    }
    const miniatures=[],carriers=new Map();
    for(const [k,{p,n}] of hints){
      const t=sites.get(k);
      if(!t&&n<2)continue;
      const [x,y]=p;
      const d=detail(s,[x,y,x+a-1,y+b-1]);
      if(!d)continue;
      const middle=d.a%2&&d.b%2&&d.tokens.length>1;
      const base=middle?anchor(d):t?.color;
      const unique=middle&&d.tokens.filter(c=>c===base).length===1;
      if(unique&&d.a*d.b<=members.length*2+1)miniatures.push({...d,base,origin:p});
      if(t&&!unique&&t.area*2>a*b)carriers.set(k,{t,base:t.color,d,origin:p});
      // Occluding ink can separate a substrate into several parts.
      // Require a majority spanning both axes inside the same window.
      if(!options.noSplit&&!t&&!unique&&middle&&n>=2){
        const mass=d.tokens.flatMap((z,i)=>z===base?[i]:[]);
        if(mass.length*2<=d.tokens.length||!mass.some(i=>i%d.a===0)||!mass.some(i=>i%d.a===d.a-1)||
           !mass.some(i=>i<d.a)||!mass.some(i=>i>=d.tokens.length-d.a))continue;
        const center=s.label(d.p);
        if(center?.bounded)carriers.set(k,{t:center,base,d,origin:p,split:true});
      }
    }
    if(carriers.size)grids.push({step,size,carriers,miniatures,
      get:(p,delta=[0,0])=>carriers.get(key(translate(p,step,delta)))});
  }
  return grids;
}
export function readNeighbors(grid,direction){
  const cases=[];
  for(const x of grid.miniatures){
    const view=orient(x,direction),points=offsets(view);
    for(const {delta,token} of points){
      const target=grid.get(x.origin,delta);
      if(!target)continue;
      cases.push({fields:{items:[token]},label:x.base===target.base,
        reference:x.bbox,site:target.d.bbox,delta,base:x.base,source:token});
    }
  }
  return cases;
}
const location=caseRow=>caseRow.reference.join();
export function hypotheses(grid,options={}){
  const candidates=[];
  for(let direction=0;direction<8;direction++){
    const rows=readNeighbors(grid,direction);
    const ideas=contrastGroups(rows,location,options);
    for(const idea of ideas){
      const domain=[...new Set(rows.filter(t=>location(t)!==idea.omit).map(t=>t.source))];
      if(rows.some(t=>!domain.includes(t.source)))continue;
      candidates.push({...idea,direction,domain,rows});
    }
  }
  return candidates.sort((a,b)=>b.score-a.score);
}
export function restrictions(rows,assignments){
  const sites=new Map();
  for(const [i,r]of rows.entries()){
    const k=r.site.join();
    if(!sites.has(k))sites.set(k,{bbox:r.site,except:[],uses:[]});
    const entry=sites.get(k);
    entry.uses.push(i);
    if(assignments[i]){
      if(entry.value!=null&&entry.value!==r.base)return;
      entry.value=r.base;
    }else if(!entry.except.includes(r.base))entry.except.push(r.base);
    if(entry.except.includes(entry.value))return;
  }
  return [...sites.values()];
}
export const fits=(test,base)=>base!=null&&(test.value==null||test.value===base)&&!test.except.includes(base);
export function interpret(grid,options={},prior){
  if(!grid.miniatures.length)return;
  if(prior&&!options.noInherit){
    const rows=readNeighbors(grid,prior.direction);
    if(rows.length&&rows.every(t=>prior.domain.includes(t.source))){
      const predicted=rows.map(r=>apply(prior.program,r.fields));
      const goals=restrictions(rows,predicted);
      if(goals&&predicted.every(t=>t!=null))return {goals,rows,predicted,model:prior,transferred:true};
    }
  }
  if(grid.miniatures.length<3)return;
  let best;
  for(const possible of hypotheses(grid,options)){
    if(best&&best.model.score>possible.score)break;
    const {rows,predicted,...model}=possible;
    const goals=restrictions(rows,predicted);
    if(!goals)continue;
    if(best&&JSON.stringify(goals)!==JSON.stringify(best.goals))return;
    best??={goals,rows,predicted,model};
  }
  return best;
}
// A separate run of touching, differently coloured swatches can
// complete a domain only if it covers *all* its observed values.
export function extendDomain(s,known,occupied){
  const possibilities=[];
  for(const items of s.shapes.values()){
    if(!items[0].rectangular||items.length<known.length)continue;
    const remainder=new Set(items.filter(t=>!occupied.some(box=>contains(box,t.p))));
    for(const t of remainder){
      const reached=new Set([t]);
      for(const other of reached){
        remainder.delete(other);
        for(const i of other.neighbors){
          const u=s.all[i];
          if(remainder.has(u))reached.add(u);
        }
      }
      if(reached.size<2)continue;
      const list=vocabulary([...reached]);
      if(!list?.axes.length||known.some(k=>!list.groups.has(k)))continue;
      possibilities.push({colors:list.labels,locations:list.locations});
    }
  }
  if(possibilities.length===1)return possibilities[0];
  return {colors:known};
}
export function mural(s,grid,story,options){
  const cells=[...grid.carriers.values()].sort((x,y)=>x.d.bbox[1]-y.d.bbox[1]||x.d.bbox[0]-y.d.bbox[0]);
  const values=cells.map(t=>t.base),sites=cells.map(t=>t.d.bbox);
  const observed=[...new Set([...values,...story.rows.map(t=>t.base)])];
  const domain=options.noVocabulary?{colors:observed}:
    extendDomain(s,observed,sites.concat(grid.miniatures.map(x=>x.bbox)));
  const goals=new Map(story.goals.map(x=>[x.bbox.join(),x]));
  const view={locate:site=>sites.findIndex(b=>b.join()===site.join()),
    conditions:story.goals.map(t=>({site:t.bbox,accept:t.value==null?null:[t.value],except:t.except}))};
  const allowed=options.capacityLaws?sharedDomains(sites.map(()=>domain.colors),[view]):sites.map(box=>{
    const t=goals.get(box.join());
    return t?domain.colors.filter(k=>fits(t,k)):null;
  });
  if(!allowed)return;
  const signals=cells.map((x,origin)=>{
    const {d}=x;
    const marks=d.a%2&&d.b%2&&!options.noMarkLink?offsets(d).filter(t=>t.token!==x.base):[];
    const linked=marks.flatMap(t=>{
      const item=grid.get(x.origin,t.delta);
      return item?[cells.indexOf(item)]:[];
    });
    return {variable:origin,origin,linked,sign:marks.map(t=>key(t.delta)).join('/')};
  });
  const points=cells.map(c=>c.origin.map((x,k)=>(x-cells[0].origin[k])/grid.step[k]));
  return {cells,sites,domain,values,signals,allowed,points};
}
// Explicit examples and inferred regularities end in the same question.
// Which command changes the still unsatisfied variables, and only those?
function realization(picture,e,options,implicit=false){
  const {sites,values,signals,allowed}=picture;
  const id=JSON.stringify(sites),history=e.records?.get(id)??evidence();
  const ordinary=proposeInterventions(values,allowed,signals,history,options);
  if(options.scopeRevision&&!options.noCoupling&&!options.noPlan&&(!ordinary||implicit&&history.revise)){
    const anticipated=reviseIntervention(picture,history,options.horizon,options.rivalGoals,options);
    if(anticipated)return {id,history,anticipated};
    if(implicit&&history.revise)return;
  }
  const anticipated=ordinary;
  if(!anticipated)return;
  if(!options.scopeInquiry)return {id,history,anticipated};
  const study=responseScope(history.experiments??[],values,allowed,signals);
  const {wrong}=anticipated;
  const trial=implicit&&!study.rules.length&&diagnosticEdit(study,wrong.filter(i=>
    anticipated.masks[i].length===1&&anticipated.masks[i][0]===i));
  if(trial&&trial.index!==anticipated.index){
    const i=trial.index;
    anticipated.index=i;anticipated.scope=anticipated.masks[i];
    anticipated.op=courses(signals,options)[i];
  }
  const {index,scope}=anticipated;
  const forecast=study.predict(index);
  const facts=study.describe(index);
  const experiment={interventions:study.interventions,origins:study.origins,
    rules:study.rules,...trial&&{probe:trial},...forecast&&{forecast,agrees:sameSequence(scope,forecast)}};
  return {id,history,anticipated,experiment,facts};
}
function proposal(s,grid,e,options){
  const rule=e.transmitted?.association;
  const story=interpret(grid,options,rule);
  if(!story)return;
  const picture=mural(s,grid,story,options);
  if(!picture)return;
  const job=realization(picture,e,options);
  if(!job)return;
  const {sites,values,domain,allowed,cells}=picture;
  const {id,history,anticipated}=job;
  const {index,op,scope,path,basis,other,prediction,masks,wrong,alternatives}=anticipated;
  const t=cells[index].t;
  const proof={model:story.model,transferred:!!story.transferred,rows:story.rows,
    predicted:story.predicted,goals:story.goals,domain,sites,values,allowed,
    index,scope,prediction,alternatives,wrong,path,basis,other,masks,...anticipated.revision&&{revision:anticipated.revision},...anticipated.demand&&{demand:anticipated.demand},...job.experiment&&{experiment:job.experiment},
    evidence:history.samples.map(t=>t.ref)};
  return {proof,history,id,t,op,facts:job.facts};
}
const plainSignals=sites=>sites.map((_,origin)=>({variable:origin,origin,linked:[],sign:''}));
function inferred(s,menu,issue,e,options){
  if(issue.stop)return;
  const {model,sites,allowed}=issue;
  const values=remaining(s,sites);
  if(values.some(v=>v==null))return;
  const signals=plainSignals(sites);
  const job=realization({sites,values,signals,allowed,points:model.points,continuation:issue.continuation},e,options,true);
  if(!job)return;
  const {id,history,anticipated}=job;
  const {index,scope,op,wrong}=anticipated;
  const t=s.label(midpoint(sites[index]));
  const {revision}=anticipated;
  if(!t?.bounded||!revision&&(scope.length!==1||scope[0]!==index))return;
  const evidence=history.samples.map(x=>x.ref);
  const estimate=inspect(e,s,menu,midpoint(sites[index]),remaining)?.requests.find(r=>r.id===id)?.forecast;
  if(!estimate)return;
  if(revision){
    const {masks,prediction,path,basis,alternatives,demand}=anticipated;
    const provisional=revision.support.length<2||revision.alternatives!==1||!!revision.open||!!revision.unknown.length;
    const proof={model,sites,values,allowed,index,scope,prediction,path,wrong,estimate,evidence,masks,basis,
      revision,alternatives,demand,provisional};
    return {proof,history,id,t,op,issue};
  }
  // A change in the addressed site does not prove that it will
  // immediately adopt the requested value. Test that separately.
  const confident=evidence.length>0||estimate.confidence>.5;
  const prediction=values.slice();
  prediction[index]=allowed[index][0];
  let path=wrong;
  const experiment=job.experiment;
  if(experiment){
    if(experiment.agrees===false)return;
    const suffix=[index,...wrong.filter(i=>i!==index)];
    // A single response is evidence only for that intervention. Offer
    // one experiment; extrapolate after independent contrasting trials.
    path=experiment.agrees&&experiment.origins.length>1?suffix:[index];
    const repeat=repeatTest(values,allowed,history.samples.at(-1),suffix,options.phaseLaws);
    if(repeat)experiment.repeat=repeat;
  }
  const proof={model,sites,values,allowed,index,scope,prediction,path,wrong,estimate,evidence,
    ...job.anticipated.demand&&{demand:job.anticipated.demand},...experiment&&{experiment},provisional:!confident};
  // A shrinking gauge might track the number of unresolved sites.
  // Its progress alone cannot distinguish this from a gesture budget.
  const scale=!options.noCounterLimit&&externalScale(e.accord?.quantity,s,sites);
  const residual=scale&&scale.remaining===wrong.length?scale:undefined;
  return {proof,history,id,t,op,issue,residual,facts:job.facts};
}
export function offer(s,menu,options,e,plans,left){
  if(!menu.includes(6))return;
  if(options.scopeRevision)options={...options,horizon:left};
  if(options.tally&&!options.noPlan&&!options.noCoupling)combine(e,s,plans,options,left);
  function propose(item,importance){
    const {proof,t}=item;
    const command={d:6,p:midpoint(proof.sites[proof.index])};
    const trials=e.tried.get('6@'+key(command.p))??0;
    const utility=importance-trials;
    if(e.phaseCounts&&isPhase(proof))e.phaseCounts.proposals++;
    plans.push({command,utility,terms:[t],relation:'reconciliation',reconcile:item});
  }
  if(options.interpret&&!options.noNeighborhood)for(const grid of granular(s,options)){
    const item=proposal(s,grid,e,{...options,noAmount:options.noCardinality});
    if(item)propose(item,Math.log2(1+item.proof.model.included)+.25*Math.log2(1+item.proof.rows.length));
  }
  if(!options.regular)return;
  const restored=options.noCarry?undefined:e.transmitted?.regularity;
  const earlierGoal=!options.noCarry&&e.transmitted?.goalStructure;
  e.implicit??=implied(s,{...options,restored,earlierGoal,phaseCounts:e.phaseCounts});
  const proposed=new Set(),pending=new Map();
  for(const issue of e.implicit){
    // Keep corroborating explanations from bidding against themselves.
    // Reopen competing objectives once a prediction becomes impossible.
    if(options.rivalGoals&&proposed.has(issue.sites))continue;
    const item=inferred(s,menu,issue,e,options);
    if(!item)continue;
    const {model,estimate,evidence}=item.proof;
    // The very pixels supporting an explicit example can themselves
    // fit a second model. A productive prediction made from them is
    // evidence against treating them as a defect to correct.
    const locus=midpoint(item.proof.sites[item.proof.index]);
    const conflict=!options.noPreserve&&plans.some(p=>p.reconcile?.proof.rows?.some(r=>contains(r.reference,locus)));
    if(conflict&&!evidence.length)continue;
    const revision=item.proof.revision;
    const locality=revision?revision.support.length/(revision.support.length+revision.alternatives):
      estimate.confidence*(model.tentative&&!evidence.length?.5:1);
    const agreement=item.residual?Math.log2(1+item.residual.seen):0;
    const importance=Math.log2(1+model.chosen.bits)*locality+agreement;
    if(options.rivalGoals&&revision?.purpose==='investigate'){
      if(!pending.has(issue.sites))pending.set(issue.sites,{item,importance});
      continue;
    }
    propose(item,importance);
    proposed.add(issue.sites);
  }
  for(const [sites,{item,importance}]of pending)if(!proposed.has(sites))propose(item,importance);
}
export function remaining(s,sites){
  return sites.map(box=>{
    const d=detail(s,box);
    if(!d)return;
    const group=[...by(d.tokens,k=>k)].find(([,g])=>2*g.length>d.tokens.length);
    return group?.[0];
  });
}
export function bindIntervention(plan,ask){
  const study=plan.reconcile?.proof;
  if(!study)return;
  const read=plan.reconcile.inventory?.read??(n=>remaining(n,study.sites));
  const t=plan.terms[0];
  ask('sitesAffected',t,study.scope,'a different group responds to this operation',n=>{
    const values=read(n);
    return values?.every(k=>k!=null)?different(study.values,values):undefined;
  });
  if(study.prediction.every(k=>k!=null)){
    ask('nextValues',t,study.prediction,'the affected variables have different values',read);
    const done=study.allowed.every((a,i)=>!a||a.includes(study.prediction[i]));
    const scale=plan.reconcile.residual;
    if(scale&&!done)ask('outstandingRepairs',t,scale.remaining-1,
      'the external scale does not follow the outstanding edits',scale.read);
    if(done)ask('allObligations',t,true,'another constraint is unsatisfied',()=>false);
  }
}
// Observe interventions chosen for another reason on exactly the same
// public field. Do not read through a new level, a restart or an undo.
function remember(e,id,history,op,index,values,after,ref,issue,revision){
  e.records??=new Map();
  e.records.set(id,history);
  const effect=learnScope(history,op,index,values,after,ref);
  if(!effect||!revision)return effect;
  effect.context=values.slice();
  if(issue){
    const fits=effect.changed.length===1&&effect.changed[0]===index&&issue.allowed[index]?.includes(after[index]);
    if(!fits)history.revise=true;
    if(issue.allowed.every((a,i)=>!a||a.includes(after[i])))issue.stop=ref;
  }
  return effect;
}
const isPhase=proof=>proof.model.chosen?.operation?.drift||proof.revision?.forms?.some(k=>k.startsWith('phase-'));
export function reflect(e,p,n,credit,ref,revision=false){
  const item=p.plan.reconcile;
  if(revision&&!credit&&n&&p.field&&e.implicit?.length){
    const done=new Set([item?.id]);
    for(const {id,index,values,sites}of p.field.requests){
      if(done.has(id))continue;
      const target=e.implicit.find(t=>!t.stop&&JSON.stringify(t.sites)===id);
      if(!target)continue;
      const history=e.records?.get(id)??evidence();
      remember(e,id,history,courses(plainSignals(sites))[index],index,values,remaining(n,sites),ref,target,true);
      done.add(id);
    }
  }
  if(!item||item.inventory)return;
  const {proof,op,history,id,issue}=item;
  if(e.phaseCounts&&isPhase(proof)){
    const counts=e.phaseCounts;
    counts.selected++;
    if(credit)counts.credit++;
    else if(n){
      const actual=remaining(n,proof.sites);
      if(actual.every(v=>v!=null)&&proof.prediction.every(v=>v!=null))
        counts[sameSequence(actual,proof.prediction)?'confirmed':'contradicted']++;
    }
  }
  if(issue&&credit){
    const closed=revision?proof.allowed.every((a,i)=>!a||a.includes(proof.prediction[i])):proof.wrong.length===1;
    if(closed){
      e.transmitted.regularity=ref;
      if(proof.model.candidates)e.transmitted.goalStructure={ref,operation:proof.model.chosen.operation};
    }
    return {credited:true,closed};
  }
  if(credit){
    const {program,direction,domain,included}=proof.model;
    const source=proof.model.source??p.ref;
    e.transmitted.association={program,direction,domain,included,source,confirmed:ref};
    return {credited:true,source};
  }
  if(!n)return;
  const effect=remember(e,id,history,op,proof.index,proof.values,remaining(n,proof.sites),ref,issue,revision);
  if(item.facts&&effect)measureScope(history.experiments??=[],item.facts,effect.changed,ref);
  if(!issue)return effect;
  if(proof.model.candidates){
    issue.continuation=proof.revision?.purpose==='restore'&&effect&&
      sameSequence(proof.prediction,remaining(n,proof.sites))?proof.path.slice(1):undefined;
  }
  const local=effect&&effect.changed.length===1&&effect.changed[0]===proof.index;
  const restored=local&&effect.after[0]===proof.prediction[proof.index];
  // A full restoration without credit refutes sufficiency too.
  if(!revision?(!restored||proof.wrong.length===1):!effect)issue.stop=ref;
  return {effect,local:!!local,restored:!!restored,stop:issue.stop??null};
}
