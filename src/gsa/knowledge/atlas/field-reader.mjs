import {scan,contains} from '../../factors/scene.mjs';
import {compileAtlas} from './catalogue.mjs';
import {account} from './consult.mjs';
import {initialEffort} from './projects.mjs';
import {inspectFields,populations} from './coherent-field.mjs';

let atlas;
const indices=n=>Array.from({length:n},(_,i)=>i);
const possible=['contact','same-reading','global','unchanged'];

function observe(field,frame){
  const values=[];
  for(const [x,y,u,v]of field.boxes){
    const value=frame[y]?.[x];
    if(value==null)return;
    for(let j=y;j<=v;j++)for(let i=x;i<=u;i++)if(frame[j]?.[i]!==value)return;
    values.push(value);
  }
  return values;
}

function predict(field,where,rule,live){
  const before=field.values;
  return live.map(scope=>{
    const changes=indices(before.length).filter(i=>before[i]!==rule.target[i]&&
      (scope==='contact'&&i===where||scope==='same-reading'&&before[i]===before[where]||scope==='global'));
    return {scope,changes,values:before.map((v,i)=>changes.includes(i)?rule.target[i]:v)};
  });
}

// Control with the same sensor. It tests whether the rarest class
// alone is enough. Its expected replacement is the most frequent class.
function rarity(scene){
  const [field]=populations(scene);
  if(!field)return {lack:'no-comparable-places'};
  const values=field.values;
  const classes=[...Map.groupBy(values,t=>t)].sort((a,b)=>a[1].length-b[1].length);
  if(classes.length<2||classes[0][1].length===classes[1][1].length)
    return {lack:'no-rare-class'};
  const [rare]=classes[0],[usual]=classes.at(-1);
  const discrepancies=indices(values.length).filter(i=>values[i]===rare);
  return {field,considered:1,guesses:1,alternatives:[{operation:{rare:true},
    strength:values.map(()=>1),excluded:[rare],cost:0,discrepancies,
    target:values.map(v=>v===rare?usual:v)}]};
}

function contradict(forecasts,measured,q){
  if(!q)return forecasts.map(t=>t.values.findIndex((v,i)=>v!==measured[i]));
  return q.ask('evidence.counterexample',{
    'evidence.forecasts':forecasts.map(t=>t.values),
    'evidence.return':measured,'evidence.measured':indices(measured.length)
  },'scope-and-objective').value;
}

// A level-local proposal through the public U617 contract. No access to
// a prior player's command until commit, even when the reader abstains.
export function createFieldReader(options={}){
  let tick,budget,state,pending,record,done,previous;
  function dropLastInference(){
    if(!previous||!state||pending)return false;
    // Keep the public observations and all prior measurements. Withdraw
    // only the scope update caused by this last measurable transition.
    Object.assign(state,previous);
    previous=undefined;
    return true;
  }
  function boundary(change){
    if(!change?.host||!budget)budget=initialEffort();
    tick=0;state=pending=record=done=previous=undefined;
  }
  boundary();
  const meter=(kind,fn)=>{
    if(!options.charge)return fn();
    const start=performance.now();
    try{return fn()}finally{options.charge(kind,performance.now()-start)}
  };
  const trace=item=>options.trace?.(structuredClone(item));
  function consider({frame,menu,remaining},shared){
    if(pending)throw Error('Missing public feedback');
    previous=undefined;
    if(shared)budget=shared.budget;
    const q=options.direct?undefined:shared?.ledger??account(atlas??=compileAtlas(),{limit:32,withdraw:options.withdraw??[]});
    const report=record={at:++tick,remaining,menu:menu.slice(),q};
    function stop(reason){
      const {q:query,...current}=report;
      const entry={...current,reason,budget:{...budget}};
      trace(entry);return undefined;
    }
    if(!menu.includes(6))return stop('no-point-address');
    if(done)return stop(done);
    if(shared&&shared.capacity<5)return stop('branch-limit');
    if(!state){
      const image=shared?.scene??meter('sensors',()=>scan(frame));
      const request=shared?{...options,capacity:shared.capacity}:options;
      const r=meter('analysis',()=>options.rare?rarity(image):inspectFields(image,budget,q,request));
      if(shared){
        // Queries on the common ledger already debit each induction.
        shared.ledger.cost.branches+=(r.considered??0)+(q?0:r.guesses??0);
      }
      report.frames=r.otherFrames===undefined?0:r.otherFrames+1;
      report.considered=r.considered??0;
      report.guesses=r.guesses??0;
      report.scored=r.scored??0;
      if(r.lack){done=r.lack;return stop(done)}
      const {field,alternatives}=r;
      const rule=alternatives[0];
      if(alternatives.some(t=>t.discrepancies.length>remaining)){
        done='insufficient-guaranteed-horizon';return stop(done);
      }
      if(options.completeOnly&&rule.excluded.length===0)return stop('no-separated-mask');
      const live=options.local?['contact','unchanged']:possible.slice();
      state={field,rule,alternatives,live,known:0};
      report.grounds={points:field.points,sites:field.sites,values:field.values,
        models:alternatives.map(t=>({operation:t.operation,target:t.target,compression:t.cost,excluded:t.excluded}))};
    }
    const {field,alternatives,rule,live}=state;
    const conflicts=rule.discrepancies.filter(i=>rule.target[i]!==field.values[i]);
    if(!conflicts.length)return stop('satisfied-without-credit');
    if(conflicts.length>remaining)return stop('insufficient-guaranteed-horizon');
    if(conflicts.length>budget.edges)return stop('projection-budget');
    budget.edges-=conflicts.length;
    const agreed=conflicts.filter(i=>alternatives.every(t=>rule.target[i]===t.target[i]));
    if(!agreed.length)return stop('conflicting-intents');
    // A directly useful measurement precedes a lower-support conjecture.
    agreed.sort((a,b)=>rule.strength[b]-rule.strength[a]);
    const at=agreed[0];
    const forecast=meter('projection',()=>predict(field,at,rule,live));
    const branches=(report.considered??0)+(report.guesses??0)+live.length+1;
    if(branches>(shared?.capacity??32))return stop('branch-limit');
    if(shared)shared.ledger.cost.branches+=live.length+(q?0:1);
    const command={d:6,p:field.sites[at].slice()};
    const project={intent:'restore-correspondences',operation:rule.operation,residual:conflicts,
      other:alternatives.length-1,source:state.known?'local-measurement':'proposed',
      ...(options.sharePlaces&&{places:agreed.map(i=>field.boxes[i].slice())}),
      roles:{site:at,prior:field.values[at],target:rule.target[at],margin:rule.strength[at]},
      expected:forecast.map(t=>({scope:t.scope,changes:t.changes})),
      terms:[...new Set(q?.records.flatMap(t=>t.used)??[])],branches,budget:{...budget}};
    report.project=project;
    report.command=command;
    const {q:query,...proof}=report;
    trace(proof);
    return {command,proof:structuredClone(proof)};
  }
  function commit({command}){
    const at=record.at;
    pending={at};
    if(!state||done||!record.project||command.d!==6)return;
    const {field,rule,live}=state;
    const i=field.boxes.findIndex(box=>contains(box,command.p));
    if(i<0)return;
    const forecast=meter('projection',()=>predict(field,i,rule,live));
    pending={at,forecast,site:i};
    return {site:i,before:field.values[i],expected:forecast.map(t=>({scope:t.scope,
      changes:t.changes.map(j=>[j,t.values[j]])}))};
  }
  function receive({frame,credit}){
    if(!pending)throw Error('Missing command');
    const {at,forecast,site}=pending;
    pending=undefined;
    if(credit)return {at,status:'credit',measured:false};
    if(!state||done)return {at,status:'unmeasured'};
    const values=meter('sensors',()=>observe(state.field,frame));
    if(!values){done='lost-support';return {at,status:done}}
    const changed=indices(values.length).filter(i=>state.field.values[i]!==values[i]);
    state.field.values=values;
    if(!forecast){
      if(changed.length)done='unexplained-effect';
      return {at,status:done??'unmeasured'};
    }
    const rejected=meter('revision',()=>contradict(forecast,values,record.q));
    if(!rejected){done='no-contradiction-test';return {at,status:done}}
    // Give the rarity control credit for every local replacement of
    // the unusual class, even if it predicted the wrong destination.
    if(options.rare&&changed.length===1&&changed[0]===site&&values[site]!==state.rule.excluded[0]){
      state.rule.target[site]=values[site];
      return {at,site,status:'deletion',measured:true,changed:[[site,values[site]]],
        wrongReplacement:rejected.every(t=>t>=0)};
    }
    const live=forecast.filter((_,j)=>rejected[j]<0).map(t=>t.scope);
    if(!live.length)done='unexplained-effect';
    if(!changed.length)done='refused';
    if(!options.frozen){
      if(options.withdrawScope&&!done&&live.length&&changed.length)
        previous={live:state.live,known:state.known};
      state.live=live;
      state.known+=Number(live.length>0&&changed.length>0);
    }
    const receipt={at,site,status:done??'measured',measured:true,changed:changed.map(i=>[i,values[i]]),
      contradicted:forecast.flatMap((t,j)=>rejected[j]>=0?[[t.scope,rejected[j]]]:[]),
      live,terms:[...new Set(record.q?.records.flatMap(t=>t.used)??[])]};
    return receipt;
  }
  return {consider,commit,receive,boundary,...(options.withdrawScope&&{dropLastInference})};
}
