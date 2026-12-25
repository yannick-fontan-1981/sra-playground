// A recurring support can bear a smaller drawing. Read it using the
// largest uniform sampling unit allowed by all its internal boundaries.
// No colour is designated as foreground, background or marker.
import {frames} from './lattice.mjs';
import {by,key,midpoint,contains} from './scene.mjs';
import {orient} from './orbits.mjs';
import {contrastGroups,apply} from './cases.mjs';
import {proposeInterventions,evidence,learnScope,different} from './interventions.mjs';

const gcd=(a,b)=>b?gcd(b,a%b):a;
export function detail(s,bbox){
  const [x,y,r,v]=bbox;
  if(x<0||y<0||r>=s.w||v>=s.h||x>r||y>v)return;
  let scale=gcd(r-x+1,v-y+1);
  for(let j=y;j<=v&&scale>1;j++)for(let i=x;i<=r;i++){
    if(i>x&&s.rows[j][i]!==s.rows[j][i-1])scale=gcd(scale,i-x);
    if(j>y&&s.rows[j][i]!==s.rows[j-1][i])scale=gcd(scale,j-y);
  }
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
      const group=[...reached],colors=[...new Set(group.map(x=>x.color))];
      if(group.length!==colors.length||known.some(k=>!colors.includes(k)))continue;
      if(![0,1].some(axis=>group.every(u=>u.p[axis]===t.p[axis])))continue;
      possibilities.push({colors,locations:group.map(x=>x.bbox)});
    }
  }
  if(possibilities.length===1)return possibilities[0];
  return {colors:known};
}
function mural(s,grid,story,options){
  const cells=[...grid.carriers.values()].sort((x,y)=>x.d.bbox[1]-y.d.bbox[1]||x.d.bbox[0]-y.d.bbox[0]);
  const values=cells.map(t=>t.base),sites=cells.map(t=>t.d.bbox);
  const observed=[...new Set([...values,...story.rows.map(t=>t.base)])];
  const domain=options.noVocabulary?{colors:observed}:
    extendDomain(s,observed,sites.concat(grid.miniatures.map(x=>x.bbox)));
  const goals=new Map(story.goals.map(x=>[x.bbox.join(),x]));
  const allowed=sites.map(box=>{
    const t=goals.get(box.join());
    return t?domain.colors.filter(k=>fits(t,k)):null;
  });
  const signals=cells.map((x,origin)=>{
    const {d}=x;
    const marks=d.a%2&&d.b%2&&!options.noMarkLink?offsets(d).filter(t=>t.token!==x.base):[];
    const linked=marks.flatMap(t=>{
      const item=grid.get(x.origin,t.delta);
      return item?[cells.indexOf(item)]:[];
    });
    return {variable:origin,origin,linked,sign:marks.map(t=>key(t.delta)).join('/')};
  });
  return {cells,sites,domain,values,signals,allowed};
}
function proposal(s,grid,e,options){
  const rule=e.transmitted?.association;
  const story=interpret(grid,options,rule);
  if(!story)return;
  const picture=mural(s,grid,story,options);
  const {sites,values,domain,signals,allowed,cells}=picture;
  const id=JSON.stringify(sites);
  const history=e.records?.get(id)??evidence();
  const anticipated=proposeInterventions(values,allowed,signals,history,options);
  if(!anticipated)return;
  const {index,op,scope,path,basis,other,prediction,masks,wrong,alternatives}=anticipated;
  const t=cells[index].t;
  const proof={model:story.model,transferred:!!story.transferred,rows:story.rows,
    predicted:story.predicted,goals:story.goals,domain,sites,values,allowed,
    index,scope,prediction,alternatives,wrong,path,basis,other,masks,
    evidence:history.samples.map(t=>t.ref)};
  return {proof,history,id,t,op};
}
export function offer(s,menu,options,e,plans){
  if(!options.interpret||options.noNeighborhood||!menu.includes(6))return;
  for(const grid of granular(s,options)){
    const item=proposal(s,grid,e,{...options,noAmount:options.noCardinality});
    if(!item)continue;
    const {proof,t}=item;
    const command={d:6,p:midpoint(proof.sites[proof.index])};
    const trials=e.tried.get('6@'+key(command.p))??0;
    const utility=Math.log2(1+proof.model.included)+.25*Math.log2(1+proof.rows.length)-trials;
    plans.push({command,utility,terms:[t],relation:'reconciliation',reconcile:item});
  }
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
  const read=n=>remaining(n,study.sites);
  const t=plan.terms[0];
  ask('sitesAffected',t,study.scope,'a different group responds to this operation',n=>{
    const values=read(n);
    return values.every(k=>k!=null)?different(study.values,values):undefined;
  });
  if(study.prediction.every(k=>k!=null)){
    ask('nextValues',t,study.prediction,'the affected variables have different values',read);
    const done=study.allowed.every((a,i)=>!a||a.includes(study.prediction[i]));
    if(done)ask('allObligations',t,true,'another constraint is unsatisfied',()=>false);
  }
}
export function reflect(e,p,n,credit,ref){
  const item=p.plan.reconcile;
  if(!item)return;
  const {proof,op,history,id}=item;
  if(credit){
    const {program,direction,domain,included}=proof.model;
    const source=proof.model.source??p.ref;
    e.transmitted.association={program,direction,domain,included,source,confirmed:ref};
    return {credited:true,source};
  }
  e.records??=new Map();
  e.records.set(id,history);
  return learnScope(history,op,proof.index,proof.values,remaining(n,proof.sites),ref);
}
