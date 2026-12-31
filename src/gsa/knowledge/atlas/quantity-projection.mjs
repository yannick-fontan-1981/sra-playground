import {firstRoutes} from './first-routes.mjs';
import {preservePossibilities} from './preserve-possibilities.mjs';
import {featuresAt,distanceTo} from './quantity-links.mjs';
import {projectCount,settle,view,key} from './quantity-effects.mjs';
import {conditional} from './condition-scope.mjs';

export function quantityContact(scene,state,act,h,relation,options,scope){
  const idle=settle(scene,h,state);
  if(act<0)return {idle,pass:idle,expected:idle};
  const pass=projectCount(scene,h,idle,act);
  const allowed=relation&&conditional(relation,featuresAt(scene,state,act,options.ignoreFree),scope);
  return {pass,idle,allowed,expected:allowed===false?idle:pass};
}

export function compareRank(a,b){
  for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]-b[i];
  return 0;
}

const current=(s,h)=>({...s.reading,queue:h.queue});
const minCost=(paths,fallback)=>paths.reduce((n,p)=>Math.min(n,p.steps?.length??fallback),fallback);

function opportunities(cases,choices,remaining,q){
  const width=Math.floor(128/(choices.length+1));
  const essential=[];
  for(let start=0;start<cases.length;start+=width){
    const pack=cases.slice(start,start+width);
    const base=pack.map(c=>({price:0,remaining:c.price}));
    const rows=choices.map((_,i)=>pack.map(c=>{
      const item=c.routes[i];
      if(item.status==='unknown')return null;
      return {price:1,remaining:item.steps?item.steps.length-1:remaining};
    }));
    const guard=preservePossibilities(remaining,base,rows,q);
    if(!guard)return;
    essential.push(...guard.kept.map(i=>i+start));
    for(const [i,row]of guard.choices.entries()){
      choices[i].loss.push(...row.lost.map(j=>j+start));
      choices[i].unknown.push(...row.uncertain.map(j=>j+start));
    }
  }
  return essential;
}

function nextState(scene,model,relation,options){
  return (s,a)=>quantityContact(scene,s,a,model.law,relation,options,model.scope).expected;
}

// The relaxed path for each hypothesis is an existence certificate, not
// a policy for distinguishing it. Do not call a combination certain when
// the consequences agree only for the first operation.
export function projectQuantities(context,q){
  const {scene,goals,models,acts,remaining,relation,limits,options}=context;
  const {avoid,study}=context;
  const choices=acts.map(act=>({act,branches:[],loss:[],unknown:[]}));
  const cases=[],used={search:0,edges:0};
  const room=(k,number)=>Math.max(0,Math.floor((limits[k]-used[k])/number));
  for(const [j,h]of models.entries()){
    const s=current(scene,h);
    if(used.edges+acts.length>limits.edges)return {lack:'forecast-budget',used};
    for(const choice of choices){
      const p=quantityContact(scene,s,choice.act,h.law,relation,options,h.scope);
      choice.branches.push({model:h.id,expected:view(p.expected),allowed:p.allowed,
        pass:view(p.pass),idle:view(p.idle),queue:p.pass.queue});
      used.edges++;
    }
    if(study)continue;
    const n=models.length-j;
    const share={search:room('search',n),edges:Math.max(0,room('edges',n)-acts.length)};
    const result=firstRoutes(s,acts,remaining,key,nextState(scene,h,relation,options),
      goals.map(g=>z=>!distanceTo(g,z.values)),share);
    used.search+=result.paid.search;
    used.edges+=result.paid.edges;
    for(const [goal,routes]of result.choices.entries()){
      cases.push({model:h.id,goal,limited:result.limited,price:minCost(routes,remaining+1),routes});
    }
  }
  const seen=new Set(avoid);
  const possible=opportunities(cases,choices,remaining,q);
  if(!possible)return {lack:'unverified-horizon',used};
  const spending=cases.some(c=>c.limited);
  for(const [i,c]of choices.entries()){
    const unique=new Set(),changed=new Set();
    let stalled=0;
    for(const p of c.branches){
      const step=p.pass.join(),idle=p.idle.join();
      unique.add(p.expected.join());
      if(step!==idle)changed.add(step);
      if(p.expected.join()===view(scene.reading).join())stalled++;
    }
    c.contrasts=changed.size;
    c.readings=unique.size;
    c.stalled=stalled;
    c.repeated=seen.has(c.act);
    const viable=possible.flatMap(k=>{
      const item=cases[k].routes[i];
      return item.steps?[item.steps.length]:[];
    });
    c.price=viable.reduce((n,d)=>n+d,0);
    c.immediate=viable.filter(d=>d===1).length;
    c.shortest=possible.filter(k=>cases[k].routes[i].steps?.length===cases[k].price).length;
    c.viable=viable.length;
    // A source investigation may prefer contrasting outcomes. In a free
    // target episode the ability to continue takes precedence over a test.
    c.rank=study?[Number(c.repeated),-c.contrasts,-c.readings,c.stalled,i]:
      [Number(c.repeated),...(options.noProtection?[]:[-c.viable,c.loss.length]),
        -c.immediate,-c.shortest,c.price,-c.readings,c.stalled,i];
  }
  const order=choices.slice().sort((a,b)=>compareRank(a.rank,b.rank));
  const receipt={choices,cases,possible,used,spending};
  const eligible=study?order.filter(t=>t.contrasts&&!t.repeated):
    order.filter(t=>t.viable&&!t.repeated);
  if(!eligible.length&&relation&&!study&&!options.noChallenge&&!possible.length&&!spending){
    // A borrowed premise can close every path. Try to refute it only
    // where a disputed transition would reduce an outstanding discrepancy.
    const disputes=[];
    for(const candidate of order)if(candidate.act>=0&&!candidate.repeated){
      const support=candidate.branches.filter(b=>b.allowed===false&&goals.some(g=>
        distanceTo(g,b.pass.slice(0,scene.start.length))<distanceTo(g,scene.reading.values)));
      if(support.length)disputes.push({act:candidate.act,models:support.map(b=>b.model)});
    }
    if(disputes.length){
      disputes.sort((a,b)=>b.models.length-a.models.length);
      return {...receipt,act:disputes[0].act,challenge:disputes};
    }
  }
  if(!eligible.length)return {...receipt,lack:study?'no-new-contrast':!possible.length?
    spending?'search-limit':'no-supported-continuation':'recurrent-objection'};
  const best=eligible[0];
  if(!study&&!options.noProtection&&remaining===1&&(best.loss.length||best.unknown.length))
    return {...receipt,lack:'irreversible-disagreement'};
  return {...receipt,act:best.act};
}

function carriers(scene,act,feature){
  const t=scene.links[act];
  if(feature==='own')return [act];
  if(feature==='elsewhere')return scene.points.flatMap((_,j)=>j===act?[]:[j]);
  if(feature==='nearest')return t.nearest;
  return [t[feature]];
}

// The ranking above uses the full state and every legal first act. This
// compact witness only describes the chosen option. A projected release
// is not an observation. Rebuild it, including the carrier, on every turn.
export function quantityWindow(context,projection){
  const {scene,relation,models,options,limits,goals}=context;
  const {choices,act,used}=projection;
  if(!relation||act==null||!choices?.length)return;
  const i=choices.findIndex(c=>c.act===act);
  const candidates=projection.cases.filter(c=>c.routes[i].steps)
    .sort((a,b)=>a.routes[i].steps.length-b.routes[i].steps.length);
  let proof;
  for(const c of candidates){
    const steps=c.routes[i].steps;
    if(used.edges+steps.length>limits.edges)break;
    const model=models.find(m=>m.id===c.model);
    let state=current(scene,model);
    const needs=[],threats=[],relocations=[];
    for(const [j,a]of steps.entries()){
      const effect=quantityContact(scene,state,a,model.law,relation,options,model.scope);
      used.edges++;
      if(a>=0&&effect.allowed&&effect.pass!==effect.idle){
        const holder=carriers(scene,a,relation.feature);
        const quantity=featuresAt(scene,state,a,options.ignoreFree)[relation.feature];
        const violations=[];
        for(const rival of choices){
          const branch=rival.branches.find(t=>t.model===c.model);
          const v=branch.expected,n=scene.points.length;
          const after={values:v.slice(0,n),loose:v.slice(n)};
          const was=featuresAt(scene,scene.reading,a,options.ignoreFree);
          const now=featuresAt(scene,after,a,options.ignoreFree);
          if(!conditional(relation,was,model.scope))continue;
          const positions={act:rival.act,neededBy:a,until:j,holder};
          if(conditional(relation,now,model.scope)===false){
            violations.push(rival.act);
            threats.push({...positions,remaining:now[relation.feature]});
          }else if(holder.some(u=>after.loose[u]>scene.reading.loose[u])&&
            conditional(relation,featuresAt(scene,after,a,true),model.scope)===false){
            relocations.push(positions);
          }
        }
        needs.push({at:j,act:a,holder,quantity,violations});
      }
      state=effect.expected;
    }
    if(distanceTo(goals[c.goal],state.values))throw Error('Missing schedule witness');
    // Prefer an illustration that exposes a genuine trade-off on the
    // first choice. It has no additional vote in the decision.
    const informative=threats.some(t=>t.act!==act)||relocations.length>0;
    const result={model:c.model,goal:c.goal,steps,needs,threats,relocations};
    proof??=result;
    if(informative)return result;
  }
  return proof;
}

// If a borrowed precondition leaves no supported nonrepeating course,
// ask what would become feasible if that premise were withdrawn. The
// counterfactual only ranks an experiment. Its alternative forecast is
// kept separate and never used to score the actual observation.
export function reopenQuantities(context,proposal,q){
  const {models,relation,study,options,limits,remaining}=context;
  if(study||!relation||!options.reopen||
    !['recurrent-objection','no-supported-continuation'].includes(proposal.lack)||
    proposal.spending||!proposal.choices?.length)return proposal;
  const cap={search:limits.search-proposal.used.search,edges:limits.edges-proposal.used.edges};
  if(cap.search<1||cap.edges<1)return proposal;
  // Retain a branch for the measured return and one for counterexamples.
  const width=Math.floor(128/(context.acts.length+1));
  const debit=2*Math.ceil(models.length*context.goals.length/width);
  if(models.length+2*debit+1+1+10>32)return proposal;
  const alternative=projectQuantities({...context,models:models.map(({scope,...h})=>h),
    relation:undefined,limits:cap},q);
  proposal.used.search+=alternative.used.search;
  proposal.used.edges+=alternative.used.edges;
  proposal.relaxation={origin:proposal.lack,reason:alternative.lack,act:alternative.act,
    explored:alternative.used,possible:alternative.possible};
  if(alternative.act==null)return proposal;
  const i=context.acts.indexOf(alternative.act);
  const tests=[];
  for(const spec of alternative.cases){
    const plan=spec.routes[i].steps;
    if(!plan||proposal.used.edges+plan.length>limits.edges)continue;
    const model=models.find(m=>m.id===spec.model);
    let state=current(context.scene,model);
    for(const [j,step]of plan.entries()){
      const p=quantityContact(context.scene,state,step,model.law,relation,options,model.scope);
      proposal.used.edges++;
      if(p.allowed===false&&key(p.pass)!==key(p.idle)){
        tests.push({id:model.id,at:j,contact:step,prefix:plan.slice(0,j),
          alternative:view(p.pass),expected:view(p.idle),pathLength:plan.length});
        break;
      }
      state=p.pass;
    }
  }
  if(!tests.length||remaining<1)return proposal;
  const {lack,...result}=proposal;
  result.relaxation.tests=tests;
  result.act=alternative.act;
  return result;
}
