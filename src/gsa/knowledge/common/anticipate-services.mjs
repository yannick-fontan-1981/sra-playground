// C only, before an intervention. Regression over declarations, never over
// measured outcomes. No transition procedure or episode is imported here.
import {measure} from '../atlas/address-effort.mjs';
import {generation} from './generation.mjs';
import {rank} from './comparison.mjs';
import {connects} from './effect-properties.mjs';

const sum=(xs,key)=>xs.reduce((n,x)=>n+key(x),0);
const port=p=>({kind:p.kind,type:p.unit,space:p.subject,
  phase:p.scope,meaning:p.role,select:'whole'});
const project=(a,b,o)=>connects(port(a),port(b),{}).valid&&
  (o.identityOff||b.origin==null||a.origin===b.origin)&&
  (o.powerOff||a.power>=b.power);
const equalOrigin=(a,b)=>a.kind===b.kind&&a.origin===b.origin&&
  a.subject===b.subject&&a.scope===b.scope&&a.role===b.role&&a.unit===b.unit;
const range=(s,o)=>s.lag.map(t=>s.duration+(o.receiptOff?0:1+t));
const costOf=(xs,o)=>[0,1].map(i=>sum(xs,x=>range(x,o)[i]));
const later=(v,t)=>t==null||v<=t;
const multiply=a=>a.reduce((v,row)=>v.map((u,i)=>Math.min(u,row[i])),[1,1]);
const either=a=>a.reduce((v,row)=>v.map((u,i)=>Math.max(u,row[i])),[0,0]);
const certain=x=>x[0]===x[1];
const eitherOrder=(forward,reverse)=>
  forward[0]>reverse[1]?'forward':forward[1]<reverse[0]?'reverse':
  certain(forward)&&certain(reverse)?'equal':'open';
export function interaction([a,b,c,d]){
  const min=d[0]-b[1]-c[1]+a[0],max=d[1]-b[0]-c[0]+a[1];
  return {min,max,sign:min>0?'positive':max<0?'negative':min===0&&max===0?'zero':'open'};
}

// A lasting premise must hold before, immediately after each destruction,
// and at each receipt. A prerequisite of a method is read at entry.
// Compare a lifetime to the elapsed time *since its producer*.
function reduce(frame,chain,cost,g,o){
  if(!g.spend('formed',1,1))return;
  const fees=costOf(chain,o),window=frame.deadline-frame.now;
  const possible=[+later(fees[1],window),+later(fees[0],window)];
  const claims=[],blocks=[],supports=[];
  const simple=chain.map(m=>m.id);
  function claim(fact,end,afterRemoval,role){
    const witnesses=[],causes=new Set();
    for(let j=-1;j<end;j++){
      const ready=chain[j]?.gives??frame.stock;
      const paid=costOf(chain.slice(j+1,end),o);
      for(const candidate of ready){
        if(!g.spend('comparisons',1))return false;
        if(candidate.kind!==fact.kind)continue;
        if(!connects(port(candidate),port(fact),{}).valid){causes.add('incompatible-port');continue}
        if(!o.identityOff&&fact.origin!=null&&candidate.origin!==fact.origin){
          causes.add('other-origin');continue;
        }
        if(!o.powerOff&&candidate.power<fact.power){causes.add('weaker');continue}
        const intervening=chain.slice(j+1,end+Number(afterRemoval));
        if(!g.spend('constraints',1+sum(intervening,x=>x.removes.length)))return false;
        const loss=intervening.find(t=>t.removes.some(a=>equalOrigin(a,candidate)));
        if(loss&&!o.lossOff){causes.add('withdrawn');continue}
        const lifetime=j<0?candidate.until==null?null:candidate.until-frame.now:candidate.ttl;
        const usable=paid.map(n=>o.lifetimeOff||later(n,lifetime));
        if(!usable[0]){causes.add('expired');continue}
        const guaranteed=!candidate.possible&&usable[1];
        if(!guaranteed)causes.add(candidate.possible?'uncertain-effect':'expiry-at-receipt');
        witnesses.push({by:j<0?null:simple[j],origin:candidate.origin,
          life:lifetime??null,elapsed:paid,band:[+guaranteed,1]});
      }
    }
    const band=either(witnesses.map(t=>t.band));
    const key={role,at:end,fact};
    if(!band[0])blocks.push({...key,band,causes:causes.size?[...causes]:['missing']});
    if(witnesses.length)supports.push({...key,witnesses});
    claims.push({role,band});
    return true;
  }
  for(let i=0;i<=chain.length;i++){
    for(const p of frame.preserve){
      if(!claim(p,i,false,'preserve'))return;
      if(i<chain.length&&!claim(p,i,true,'preserve'))return;
    }
    for(const p of i<chain.length?chain[i].needs:frame.goal)
      if(!claim(p,i,false,i<chain.length?'input':'goal'))return;
  }
  if(!possible[0])blocks.push({role:'reception',at:chain.length,
    causes:['deadline'],required:fees,available:window,band:possible});
  const safe=multiply(claims.filter(t=>t.role==='preserve').map(t=>t.band));
  const result=multiply([o.horizonOff?[1,1]:possible,...claims.map(t=>t.band)]);
  return {path:simple,fees,result,safe,blocks,supports,
    residual:[window-fees[1],window-fees[0]],reads:chain.length};
}

function evidence(base,first,second,forward,reverse,reason){
  const both=either([forward.result,reverse.result]);
  const arms=[base.result,either([base.result,first.result]),either([base.result,second.result]),
    either([base.result,first.result,second.result,both])];
  const bestOrder=eitherOrder(forward.result,reverse.result);
  const strict=arms[3][0]&&!arms[1][1]&&!arms[2][1];
  const closure=forward.supports.filter(z=>z.witnesses.some(w=>w.by===first.path[0]));
  return {pair:forward.path,why:reason,arms,forward:forward.result,reverse:reverse.result,
    safety:[forward.safe,reverse.safe],time:[forward.fees,reverse.fees],
    interaction:interaction(arms),order:bestOrder,strict:!!strict,
    bound:closure.map(z=>[z.role,z.fact.kind,z.fact.subject,z.fact.origin??null]),
    missing:second.blocks[0]??first.blocks[0]??null};
}

// Find suppliers only for a defect of a goal-producing operation. Also
// admit suppliers of redundant proofs to ask whether an apparent pair
// is unnecessary. Never scan the product of unrelated services.
export function anticipate(frame,allowance,options={}){
  const cost=measure({...allowance},{direct:!!options.direct});
  const g=generation(cost,'preselection-by-contract');
  const index=new Map(),rows=[],tested=[],excluded=[],byService=new Map();
  const ceiling=options.limit??15;
  const seen=new Set();
  const result=data=>({rows,tested,excluded,...data,effort:g.stats,charge:cost.report()});
  const cut=reason=>result({open:reason,choose:null});
  function score(chain){
    if(rows.length>=ceiling){g.cut('preselection-width');return}
    const row=reduce(frame,chain,cost,g,options);
    if(row){rows.push(row);g.held(rows.length)}
    return row;
  }
  for(const m of frame.catalog){
    if(!g.spend('inspected',1+m.gives.length+m.needs.length+m.removes.length))return cut('budget');
    for(const candidate of m.gives){
      if(!index.has(candidate.kind))index.set(candidate.kind,new Set());
      index.get(candidate.kind).add(m);
    }
  }
  const before=score([]);
  if(!before)return cut('budget');
  function bind(p,group){
    for(const m of index.get(p.kind)??[]){
      if(!g.spend('links',1+m.gives.length))return false;
      if(m.gives.some(t=>project(t,p,options))){
        if(!group.includes(m))group.push(m);
      }else excluded.push({subject:p.subject,kind:p.kind,id:m.id,reason:'scope-origin-or-authority'});
    }
    return true;
  }
  const roots=[];
  for(const p of frame.goal)if(!bind(p,roots))return cut('budget');
  const single=m=>{
    if(!byService.has(m))byService.set(m,score([m]));
    return byService.get(m);
  };
  for(const m of roots)if(!single(m))return cut('budget');
  const frontier=[];
  for(const last of roots){
    const gaps=single(last).blocks.filter(t=>t.fact);
    const missing=gaps.concat(frame.goal.map(fact=>({fact,role:'overlap'})));
    for(const {fact,role}of missing){
      const sources=[];
      if(!bind(fact,sources))return cut('budget');
      for(const first of sources){
        if(first===last)continue;
        const id=[first.id,last.id].sort((a,b)=>a-b).join('/');
        if(seen.has(id)){g.stats.hits++;continue}
        if(!g.spend('links'))return cut('budget');
        seen.add(id);
        frontier.push({first,last,reason:role,need:fact});
      }
    }
  }
  // Read invitations before duplicates and keep a bounded residue.
  frontier.sort((a,b)=>Number(a.reason==='overlap')-Number(b.reason==='overlap'));
  for(const [i,{first,last,reason,need}] of frontier.entries()){
    const price=2+Number(!byService.has(first))+Number(!byService.has(last));
    if(rows.length+price>ceiling){
      g.cut('preselection-width');
      g.stats.frontier=frontier.length-i;
      break;
    }
    const a=single(first),b=single(last),ab=score([first,last]),ba=score([last,first]);
    if(!a||!b||!ab||!ba)return cut('budget');
    const link=evidence(before,a,b,ab,ba,reason);
    tested.push({...link,need});
  }
  if(options.third){
    // Only lift a named residual premise of an existing order.
    for(const row of rows.filter(t=>t.path.length===2&&!t.result[1])){
      const open=row.blocks.find(k=>k.role==='input'||k.role==='goal');
      if(!open||rows.length>=ceiling)continue;
      const names=row.path.map(id=>frame.catalog.find(t=>t.id===id));
      const repairs=[];
      if(!bind(open.fact,repairs))return cut('budget');
      for(const add of repairs){
        if(names.includes(add)||rows.length>=ceiling)continue;
        if(!g.spend('constraints',1+add.needs.length*frame.stock.length))return cut('budget');
        if(!add.needs.every(p=>frame.stock.some(v=>project(v,p,options))))continue;
        const trial=score([add,...names]);
        if(!trial)return cut('budget');
        trial.repair={premise:open.fact,of:row.path};
      }
    }
  }
  const value=row=>[...row.result,...row.safe,-row.fees[1],-row.fees[0],-row.path.length];
  const gains=rows.map(value),preference=gains[0].map((_,i)=>i);
  const best=rank(gains,preference,cost);
  if(!best?.length)return cut('rank-unavailable');
  const ranked=rows.map((t,i)=>i).sort((a,b)=>{
    for(const i of preference)if(gains[b][i]!==gains[a][i])return gains[b][i]-gains[a][i];
    return a-b;
  });
  const choice=rows[best[0]];
  const individual=ranked.find(i=>rows[i].path.length===1);
  const choose=choice.result[1]?choice.path:null;
  const alternative=ranked.map(i=>rows[i]).find(t=>t!==choice&&t.result[1]);
  const risk=choice.blocks[0]??null;
  const expire=choice.path.length?{minimumTime:choice.fees[0],latestStart:frame.deadline-choice.fees[1],
    witness:choice.supports.find(z=>z.witnesses.some(w=>w.by!=null))?.fact??null}:null;
  return result({choose,best,ranked,individual:individual==null?null:rows[individual].path,
    alternative:alternative?.path??null,risk,expire,
    open:choose==null?(g.stats.cuts.length?'capacity':'no-supported-order'):
      !choice.result[0]?'conditional':null});
}
