// The predictors and their matched withdrawal see the same prefix.
// Compare rankings over the same invitations without reading success,
// feasibility intervals or causal explanations in the type-only route.
import {anticipate} from './anticipate-services.mjs';
import {measure} from '../atlas/address-effort.mjs';
import {generation} from './generation.mjs';

const concord=(p,q)=>p.kind===q.kind&&p.role===q.role&&p.subject===q.subject&&
  p.scope===q.scope&&p.unit===q.unit;
const near=(p,q)=>p.kind===q.kind&&p.unit===q.unit;

// A separate legal service retrieval plain enough to run without
// predictions. Index only the neighborhood of unsatisfied outputs.
function retrieve(f,g){
  const rows=[],seen=new Set(),index=new Map(),roots=new Set();
  for(const s of f.catalog){
    if(!g.spend('inspected',1+s.gives.length*(1+f.goal.length)))return rows;
    for(const v of s.gives){
      if(!index.has(v.kind))index.set(v.kind,new Set());
      index.get(v.kind).add(s);
      if(f.goal.some(p=>near(v,p)))roots.add(s);
    }
  }
  function accept(path){
    const id=path.join('/');
    if(seen.has(id))return true;
    if(rows.length>=15)return g.cut('local-width');
    if(!g.spend('formed',1,1))return false;
    seen.add(id);rows.push(path);g.held(rows.length);return true;
  }
  for(const t of roots)if(!accept([t.id]))return rows;
  for(const t of roots){
    for(const p of t.needs.concat(f.preserve,f.goal)){
      for(const s of index.get(p.kind)??[]){
        if(!g.spend('links',1+s.gives.length))return rows;
        if(s!==t&&s.gives.some(v=>near(v,p))&&!accept([s.id,t.id]))return rows;
      }
    }
  }
  return rows;
}

const sort=(rows,field)=>[...rows].sort((a,b)=>{
  const x=a[field],y=b[field];
  for(let i=0;i<x.length;i++)if(x[i]!==y[i])return y[i]-x[i];
  return a.at-b.at;
}).map(t=>t.path);
function candidates(f,paths,g){
  const by=new Map(f.catalog.map(m=>[m.id,m]));
  const all=f.catalog.flatMap(m=>m.gives);
  const rows=[];
  if(!g.spend('inspected',by.size+all.length))return rows;
  for(const path of paths){
    if(!path.length)continue;
    const steps=path.map(id=>by.get(id)),sources=steps.flatMap(m=>m.gives);
    const final=steps.at(-1),former=steps.slice(0,-1).flatMap(m=>m.gives);
    const wants=steps.flatMap(m=>m.needs);
    const bound=1+steps.length+sources.length*(f.goal.length+all.length)+
      former.length*(final.needs.length+f.preserve.length)+wants.length*(f.stock.length+former.length);
    if(!g.spend('comparisons',bound))return [];
    const obtains=f.goal.filter(p=>sources.some(v=>concord(v,p))).length;
    const joins=final.needs.concat(f.preserve).filter(p=>former.some(v=>concord(v,p))).length;
    const unmet=wants.filter(p=>!f.stock.concat(former).some(v=>concord(v,p))).length;
    const price=steps.reduce((s,t)=>s+t.duration+t.lag[0]+1,0);
    const common=sources.reduce((n,v)=>n+all.filter(t=>near(v,t)).length,0)/steps.length;
    rows.push({path,at:rows.length,match:[obtains,-unmet,joins,-price],
      cheap:[obtains,-price,-unmet],frequent:[common,obtains,-unmet,-price]});
  }
  return rows;
}

function caution(f,r){
  if(!r?.ranked)return null;
  const winner=r.rows[r.ranked[0]];
  const gap=winner.blocks[0]??r.risk;
  const witness=winner.supports.find(p=>p.witnesses.some(t=>t.by!=null));
  const lower=winner.fees[0],upper=winner.fees[1],time=f.deadline-f.now;
  return {
    lower,upper,remaining:time,check:gap??witness??null,
    // This is a local falsifier of the selected order, not a
    // prediction that the next best alternative will succeed.
    invalidate:winner.path.length&&winner.result[1]?
      {deadline:f.now+lower-1,reason:'minimum-receipt-impossible'}:null,
    next:gap?.role==='reception'?'measure-delay':gap?.role??witness?.role??'scope',
    unknown:winner.result[0]!==winner.result[1],
    laterValue:'not-estimated'
  };
}

export function shortList(frame,limit,options={}){
  const r=options.primitive?null:anticipate(frame,limit,options);
  const account=measure({...r?.charge.left??limit},{direct:true},{capacity:32-(r?.charge.branches??0)});
  const g=generation(account,'selection-comparison');
  const paths=r?r.rows.map(t=>t.path):retrieve(frame,g);
  const rows=candidates(frame,paths,g),ranked=r?.ranked??[];
  const effort=1+ranked.length+rows.length*(4+3*Math.ceil(Math.log2(1+rows.length)));
  const affordable=g.spend('comparisons',effort);
  const potential=affordable?sort(rows,'match'):[];
  const ordered=affordable?ranked.map(i=>r.rows[i]).filter(t=>t.result[1]).map(t=>t.path):[];
  const decision=affordable&&r?.choose!=null?[r.choose]:[];
  const single=affordable&&r?.individual?[r.individual]:[];
  const alternatives=affordable?{
    guided:decision,single,expanded:ordered.slice(0,8),near:potential.slice(0,1),
    cheap:sort(rows,'cheap').slice(0,1),frequent:sort(rows,'frequent').slice(0,1),
    search:potential.slice(0,8)
  }:{};
  const prior=r?.charge,selected=account.report();
  const charge={branches:(prior?.branches??0)+selected.branches,
    cuts:(prior?.cuts??0)+selected.cuts,left:selected.left,
    spent:Object.fromEntries(Object.keys(limit).map(k=>[k,limit[k]-selected.left[k]]))};
  const focus=ranked.map(i=>r.rows[i].path).find(t=>t.length===2);
  const nominated=focus==null?null:r.tested.find(t=>focus.every(id=>t.pair.includes(id)))??null;
  return {alternatives,charge,forecast:r,effort:g.stats,ranked:potential,
    primary:nominated,notice:caution(frame,r)};
}
