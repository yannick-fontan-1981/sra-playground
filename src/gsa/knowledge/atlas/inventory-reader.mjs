import {protectSchedule} from './protect-schedule.mjs';
// An experimental consumer of an exchange hypothesis. No manifest,
// action list, truth, screen coordinates or source episode is provided.
import {compileAtlas} from './catalogue.mjs';
import {account} from './consult.mjs';
import {localExchange,projectExchange} from './resource-relation.mjs';
import {inventory} from './inventory.mjs';

const atlas=compileAtlas();
const equal=(a,b)=>a?.length===b?.length&&a?.every((x,i)=>x===b[i]);
const laws=['spent','dependent','any','unrelated'];
const compare=(a,b)=>{
  for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]-b[i];
  return 0;
};
const reasonFor=t=>t.links?'coincident':'independent';
const matching=(a,b)=>a.d===b.d&&(a.d!==6||equal(a.p,b.p));
const due=(missing,free)=>missing+Math.max(0,missing-free);

export function createInventoryReader(memory,options={}){
  let confirmed,live,preferred,source,blocked,sign,prepared,staged,cached,at,used,steps;
  function boundary(){
    live=laws.slice();
    preferred=memory?.kind??'spent';
    source=memory?'external':'expense-prior';
    blocked=new Set();
    confirmed=new Set();
    sign=prepared=staged=cached=undefined;
    at=used=steps=0;
  }
  if(memory&&(!laws.includes(memory.kind)||memory.capacity!==1||memory.paid!==1||
    memory.committed!==1||memory.requires!=='available-before'||memory.scope!=='one-link'||
    memory.until!=='first-disagreement'))throw Error('Unsupported exchange');
  boundary();
  function sensed(frame){
    const t=performance.now();
    const r=inventory(frame,sign);
    if(options.permute&&r.targets?.length){
      const links=r.targets.map(t=>t.links);
      for(const [i,v]of r.targets.entries())v.links=links[(i+1)%links.length];
    }
    options.charge?.('reading',performance.now()-t);
    return r;
  }
  function consider({frame,menu,remaining}){
    if(staged||prepared)throw Error('Missing return');
    const r=cached??sensed(frame);
    cached=undefined;
    const prior={at:++at,remaining,source,live:live.slice(),preferred,blocked:[...blocked]};
    function abstain(reason){
      options.record?.({...prior,reason});
      return undefined;
    }
    if(r.lack)return abstain(r.lack);
    sign??=r.signature;
    if(!Number.isSafeInteger(remaining)||remaining<=0||steps>=32)return abstain('action-budget');
    if(!r.pending.length)return abstain('unconfirmed-saturation');
    if(!live.length)return abstain('contradiction');
    const t=performance.now(),q=account(atlas,{limit:32,withdraw:options.withdraw??[]});
    const candidates=[],table=new Map();
    const [stock]=r.vector;
    const {pending}=r;
    prior.observed={vector:r.vector,targets:r.targets};
    prior.goals=['fill-vacancies','fill-correspondences'];
    prior.need={vacant:pending.length,deficit:pending.length-stock,partial:pending.some(t=>t.state==='partial')};
    const start=performance.now();
    if(menu.includes(6)&&stock){
      for(const cell of pending){
        const category=reasonFor(cell);
        if(blocked.has(category))continue;
        if(!table.has(category)){
          const effects=[];
          for(const kind of live){
            const rule={roles:[0,1,2],kind};
            const condition={before:r.vector,exposed:[0,cell.links,0]};
            const next=options.direct?localExchange(rule,condition):projectExchange(rule,condition,q);
            used++;
            if(next)effects.push({kind,next});
          }
          table.set(category,effects);
        }
        const effects=table.get(category);
        if(effects.length!==live.length)continue;
        const expected=effects.find(e=>e.kind===preferred);
        if(!expected)continue;
        // Fold equivalent readings before comparing prices. An unchanged
        // picture is always an alternative to an apparent affordance.
        const projected=effects.map(e=>1+due(pending.length-1,e.next[0]));
        const price=1+due(pending.length-1,expected.next[0]);
        const range=new Set(effects.map(t=>t.next.join('/'))).size;
        const fromCenter=(cell.p[0]-frame[0].length/2)**2+(cell.p[1]-frame.length/2)**2;
        const rank=options.similar?[-cell.links,fromCenter]:
          options.split?[-range,Math.max(...projected),fromCenter]:
          [Number(price>remaining),price,Math.max(...projected),-expected.next[0],fromCenter];
        candidates.push({command:{d:6,p:cell.p},category,price,rank,effects,
          expected:expected.next,rival:r.vector,opportunity:range});
      }
    }
    let surcharge=0;
    if(options.protect&&menu.filter(t=>t!==6).length===1){
      prior.risk=protectSchedule(r,candidates,remaining,live,confirmed,options,options.direct?undefined:q);
      if(prior.risk)surcharge=2;
      else delete prior.risk;
      used+=surcharge;
    }
    if(options.placeFirst&&remaining>=due(pending.length,stock))
      for(const t of candidates)t.rank.unshift(Number(t.category==='coincident'));
    const search=performance.now()-start;
    options.charge?.('projection',search);
    // No command is smuggled in by the caller. An unassigned menu
    // operation may expose a way forward when all contacts are exhausted.
    const spare=menu.filter(d=>d!==6&&!blocked.has('other/'+d));
    if(spare.length===1){
      const d=spare[0];
      const partial=prior.need.partial;
      const price=(partial?1:2)+due(pending.length-1,stock);
      candidates.push({command:{d},category:'other/'+d,price,
        rank:[partial?-2:2,price],alternatives:['unchanged','new-part','completed-part']});
    }
    const choices=candidates.sort((a,b)=>compare(a.rank,b.rank));
    const cover=options.direct?surcharge+[...table.values()].reduce((n,x)=>n+x.length,0):q.cost.branches;
    if(cover>32||used>256)return abstain('projection-budget');
    if(!choices.length)return abstain(q.records.some(t=>t.status==='missing')?'unavailable':'no-projection');
    const first=choices[0];
    const proof={...prior,choices,choice:first.command,
      branches:cover,totalQuestions:used,
      forms:[...new Set(q.records.flatMap(t=>t.used))],
      origin:options.similar?'correspondence':options.split?'separation':first.effects?source:'unassigned-menu'};
    prepared={r,choices,proof};
    options.charge?.('selection',Math.max(0,performance.now()-t-search));
    options.record?.(structuredClone(proof));
    return {command:structuredClone(first.command),proof:structuredClone(proof)};
  }
  function commit({command}){
    if(!prepared||staged)throw Error('No open proposal');
    steps++;
    staged={r:prepared.r,own:matching(command,prepared.proof.choice),
      projection:prepared.choices.find(t=>matching(command,t.command))};
    prepared=undefined;
  }
  function receive({frame,credit}){
    if(!staged)throw Error('No command');
    const {r,projection,own}=staged;
    staged=undefined;
    const report={at,own,from:source,hypothesis:preferred};
    if(credit)return {...report,status:'credit',measured:false};
    cached=sensed(frame);
    const t=performance.now();
    const before=live;
    const linked=source==='external';
    let status;
    if(cached.lack||!projection)status='unmeasured';
    else{
      const same=equal(cached.vector,r.vector)&&JSON.stringify(cached.targets)===JSON.stringify(r.targets);
      if(projection.effects){
        const effect=projection.effects.filter(e=>equal(e.next,cached.vector));
        report.expected=projection.expected;
        report.activated=effect.map(e=>e.kind);
        report.forecastHit=equal(projection.expected,cached.vector);
        status=same?'refused':effect.length?report.forecastHit?'supported':'refuted':'unexplained';
        if(!options.frozen){
          if(same){
            blocked.add(projection.category);
            if(linked){preferred=live.includes('spent')?'spent':live[0];source='withdrawn'}
          }else{
            confirmed.add(projection.category);
            live=effect.map(e=>e.kind);
            if(!live.includes(preferred)){
              preferred=live[0];
              source=live.length===1?'local-unique':'local-tentative';
            }
          }
        }
      }else{
        status=same?'refused':cached.pending.length<r.pending.length?'completed-part':'new-part';
        if(!options.frozen&&same)blocked.add(projection.category);
      }
      report.observed={vector:cached.vector,targets:cached.targets};
    }
    const answer={...report,status,removed:before.filter(x=>!live.includes(x)),
      retained:live.slice(),following:preferred,source,abandoned:linked&&source!=='external',
      blocked:[...blocked]};
    options.charge?.('revision',performance.now()-t);
    return answer;
  }
  return {consider,commit,receive,boundary};
}
