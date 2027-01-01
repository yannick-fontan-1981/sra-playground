import {generation} from './generation.mjs';
import {recognizeBands,readBands} from './ordered-bands.mjs';
import {frontier,advance,stepCost,reduceMenu,agreement} from './shared-prefixes.mjs';
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const goal=x=>x.words.map(w=>w.length);
const laws=['interrupt','overlap','independent'];

// Only a proven correspondence between a normalized sign and a
// response may cross a credit boundary. No former word, plan or
// geometry is read on the next screen.
export function createLexicon(){
  let entries,choices;
  return {
    boundary(revoked){if(revoked)entries=choices=undefined},
    read(signs,cmds,g){
      if(!entries||!g.spend('inspected',signs.length+cmds.length)||!same(choices,cmds))return;
      return signs.map(s=>entries.get(s)??null);
    },
    settle(x,cost){
      if(!x.projection?.finish||!cost.assess(0,2*x.signs.length+x.cmds.length))return;
      entries=new Map();choices=x.cmds.slice();
      for(const [i,s]of x.signs.entries())if(x.domains[i].length===1)
        entries.set(s,x.domains[i][0]);
      return {bindings:entries.size,observed:x.receipts,projectedComplete:true};
    }
  };
}
export function perceive(s,menu,g,dictionary,options){
  const found=recognizeBands(s,menu,g);
  if(!found)return;
  const {signs,cmds,positions,words,strips}=found;
  const memory=dictionary?.read(signs,cmds,g);
  const domains=reduceMenu(signs.map((_,i)=>memory?.[i]?[memory[i]]:cmds),g);
  if(!domains)return;
  const witnesses=strips.map(v=>v.source[0].at);
  const model=options.independentWords?['independent']:options.initialAutonomy?laws.toReversed():
    options.overlapFirst?['overlap','interrupt','independent']:laws.slice();
  return {mode:'streams',features:['ordered-sites','active-border','finite-alphabet',
    'discrete-control','bounded-row'],...found,domains,model,receipts:0,
    recalled:memory?.filter(Boolean).length??0,
    local:memory?.some(Boolean)?signs.map(()=>cmds.slice()):null,
    report:{relation:'registration',readings:positions,requirements:words.map(w=>w.length),
      witnesses,maintain:false}};
}

export function reanchor(x,s,menu,cost){
  const g=generation(cost,'renew-sequence');
  const pos=readBands(s,x.strips,g);
  if(!pos||!same(pos,x.positions)||x.cmds.some(k=>!menu.includes(k)))x.failed='unreadable-prefix';
  return {continuing:!x.failed,work:g.stats,...x.failed&&{stop:x.failed}};
}
function alternatives(x,d,g,options){
  const candidates=frontier(x.words,x.positions).filter(k=>x.domains[k].includes(d));
  const fixed=x.domains.findIndex(v=>v.length===1&&v[0]===d);
  const neutral=fixed<0?(x.cmds.length>x.signs.length||
    x.domains.some((a,k)=>!candidates.includes(k)&&a.includes(d))):!candidates.includes(fixed);
  const results=[];
  if(neutral)results.push({symbol:null,law:null,next:x.positions.slice()});
  for(const symbol of candidates)for(const law of x.model){
    if(!g.spend('comparisons',stepCost(x.words,law),1))return;
    const next=advance(x.words,x.positions,symbol,law,!options.noProtection);
    results.push({symbol,law,next});
  }
  return results;
}
function seek(x,g,cost,remaining,options,why){
  if(x.route?.length&&!options.reestimate){
    why.rechecked=true;
    return x.route;
  }
  const path=agreement(x.words,x.positions,x.model,remaining,g,cost,options);
  why.search=path;
  if(!path?.plan){
    why.stop=path?.stop??'search-limit';
    return;
  }
  x.forecast=path.law;
  return path.plan;
}
export function construct(x,r,{cost,remaining},allows,g,options,why){
  if(!allows('succession','ordered')||!allows('synchrony','common'))return;
  if(x.failed||!x.model.length||cost.available<4){why.stop=x.failed??'no-forecast';return}
  if(!g.spend('links',x.cmds.length*x.signs.length+x.positions.length))return;
  const route=seek(x,g,cost,remaining,options,why);
  if(!route||!route.length||route.length>remaining)return;
  const symbol=route[0],choices=x.domains[symbol];
  const command={d:choices[0]};
  const possible=alternatives(x,command.d,g,options);
  if(!possible?.length||!g.spend('formed',route.length+possible.length,1))return;
  const next=possible.find(t=>t.symbol===symbol&&t.law===x.forecast)?.next;
  if(!next){why.stop='missing-projection';return}
  const finish=same(next,goal(x));
  const test=new Set(possible.map(t=>t.next.join(','))).size>1;
  if(test&&(!cost.budget.investigations||!cost.budget.probes)){
    why.stop='measurement-limit';return;
  }
  // The intended sequence can exceed the realized prefix. A command
  // for a later sign is never committed under an unresolved binding.
  const steps=[command];
  if(!test)for(const k of route.slice(1)){
    const domain=x.domains[k];
    if(domain.length!==1)break;
    steps.push({d:domain[0]});
  }
  const effect='advance-visible-frontiers';
  const evidence={symbol,choices:choices.slice(),next,possible,finish};
  why.planned={...evidence,route:route.slice(),positions:x.positions.slice(),
    forecast:x.forecast,model:x.model.slice(),recalled:x.recalled,test};
  x.projection={effect,evidence,command,test,route,finish};
  return {ref:r.ref,scope:[r.id],effect:r.law.effect,steps,earliest:steps.length,
    basis:[{id:r.id,operation:effect,remaining:r.law.missing,expected:evidence}],
    done:[r.law.missing],info:[{in:1,test:r.law.test}],
    ...test&&{measurement:{after:1,before:2,signal:effect,affects:[],alternative:'interrupted-or-still'}},
    exposure:test?1:0,sideEffects:['interrupt-partial','misbound-control'],
    terminal:finish&&!test,revalidated:!!why.rechecked};
}
export function anticipate(x,s,command,cost){
  const p=x.projection;
  if(!p||p.command.d!==command.d||!cost.assess(0,p.evidence.possible.length+3))return;
  return {owned:true,test:p.test,inquiry:p.test,command,view:{
    change:p.finish&&!p.test?'credit':p.effect,expected:p.evidence,rival:'other-frontier'}};
}
function constrain(x,d,pos,p,g){
  const prior=x.domains,old=x.positions;
  const accepted=p.evidence.possible.filter(t=>same(t.next,pos));
  if(!accepted.length)return;
  const still=same(pos,old);
  const active=frontier(x.words,old);
  const revised=prior.map((a,i)=>{
    if(still&&active.includes(i))return a.filter(v=>v!==d);
    if(still)return a;
    if(accepted.every(t=>t.symbol===i))return [d];
    if(accepted.every(t=>t.symbol!==i))return a.filter(v=>v!==d);
    return a.slice();
  });
  const domains=reduceMenu(revised,g);
  if(!domains)return;
  const model=x.model.filter(k=>accepted.some(t=>!t.law||t.law===k));
  return {domains,model,still,accepted};
}
export function reflect(x,before,after,t,cost,options){
  const g=generation(cost,'control-prefix');
  const pos=readBands(after,x.strips,g),p=x.projection;
  function stop(reason,actual){
    x.failed=reason;
    return {work:g.stats,status:actual?'contradicted':'unmeasured',stop:reason,...actual&&{actual}};
  }
  if(!pos||!p)return stop('lost-positions');
  if(!g.spend('comparisons',p.evidence.possible.length*x.positions.length+
    2*x.signs.length*x.cmds.length))return stop('update-limit');
  const d=p.command.d;
  let update=constrain(x,d,pos,p,g),removed=false;
  // A disagreement can concern just the inherited correspondence.
  // Reconstruct locally from observed increments only, never from a
  // previous preference. No extra command or counterfactual is issued.
  if(x.local&&!options.rigidLexicon){
    if(!g.spend('comparisons',3*x.positions.length+x.signs.length*x.cmds.length))
      return stop('binding-limit');
    const moved=x.positions.flatMap((v,i)=>pos[i]===v+1?[x.words[i][v]]:[]);
    const active=frontier(x.words,x.positions);
    const local=reduceMenu(x.local.map((a,i)=>{
      if(moved.length)return moved.includes(i)?a.filter(k=>k===d):a.filter(k=>k!==d);
      return active.includes(i)?a.filter(k=>k!==d):a;
    }),g);
    if(!local)return stop('unstable-sign',pos);
    x.local=local;
    if(!update){
      const symbol=moved[0];
      const model=x.model.filter(law=>g.spend('comparisons',stepCost(x.words,law),1)&&
        same(pos,advance(x.words,x.positions,symbol,law,!options.noProtection)));
      if(!model.length||g.stats.cuts.length)return stop('unsupported-dynamics',pos);
      update={domains:local,model,still:same(pos,x.positions)};
      x.recalled=0;x.local=null;removed=true;
    }
  }
  if(!update)return stop('unsupported-receipt',pos);
  const {domains,model,still}=update;
  const changed=!same(pos,p.evidence.next);
  const residual=still?p.route:changed?undefined:p.route.slice(1);
  const revision={domains,model,still,changed,removed,erased:pos.flatMap((j,i)=>j<x.positions[i]?[i]:[])};
  if(!options.noWordRevision){x.domains=domains;x.model=model}
  x.positions=pos;x.report.readings=pos;x.receipts++;
  x.route=residual?.length?residual:undefined;
  return {work:g.stats,status:removed?'contradicted':'confirmed',actual:pos,revision};
}
