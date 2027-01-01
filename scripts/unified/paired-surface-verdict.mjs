// Ex post labels never enter the decision process. Match the predicted
// endpoint to a physical site by its public coordinates, not its reader id.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,sum} from './harness.mjs';
import {sha} from './continuing-draw.mjs';
import {center} from './access-arcade.mjs';
import {draw,tasks,families} from './paired-surface-draw.mjs';
import {laws} from './paired-surface.mjs';
import {physics,settings,list} from './paired-surface-study.mjs';
import {verified,totals,diff,agreement} from './access-arcade-verdict.mjs';

export const source='ee81072ef004a11ab663bdd99303660d773d8698';
export const asset='docs/unified/evidence/U758b-trials.json.gz';
export const archive='docs/unified/evidence/U758b-verdict.json.gz';
const graph='c5b0bf1817ba971c2749b524927893dd1fa710c946ddea4248f71d963e0dc8b7';
const roster='5cb96805046f81b879df71d7d548f29ede1d9be0c40a42962960a6ee2f2dddea';
const count=(a,f)=>a.filter(f).length;

export function match(entry,{spec},i){
  const moves=[],reads=[],routes=[];
  physics.exact(spec).check(entry.steps,moves);
  const physical=t=>center(spec,[t%spec.cols,Math.floor(t/spec.cols)]);
  const equal=(p,q)=>p.every((x,j)=>Math.abs(x-q[j])<=3);
  const supports=new Map();
  for(const [j,e]of entry.events.entries()){
    const a=e.remote,m=moves[j],v=e.landing;
    if(e.travel){
      const {commands,landings,routes:links}=e.travel;
      assert.equal(commands.length,landings.length);
      for(const [k,address]of commands.entries()){
        const rule=links.find(t=>t[0]===address),destination=landings[k];
        assert.equal(rule?.[1]??address,destination);
        if(!rule)continue;
        const support=rule[2]?supports.get(address):supports.get(destination);
        assert(support&&support.to===(rule[2]?destination:address));
        routes.push({i,at:j+1,in:k+1,address,destination,seen:rule[2],basis:support.j});
      }
    }
    if(!e.command)continue;
    if(!a){
      if(m.displaced)reads.push({i,at:j+1,actual:true,offered:false,kept:false});
      assert(!v);
      continue;
    }
    assert(a.address!==a.alternative&&a.carriers.length&&a.predictions.length);
    const remote=a.expected===a.alternative;
    assert(remote||a.expected===a.address);
    const previous=supports.get(a.alternative);
    const reverse=remote&&previous?.to===a.address&&supports.get(a.address)?.to!==a.alternative;
    const actual=m.address==null?null:m.displaced;
    const aligned=actual===true?equal(physical(m.next),a.position):actual===false&&equal(physical(m.next),e.command.p);
    const measured=!!v&&(v.atPeer||v.atTarget);
    if(v){
      for(const k of ['alternative','address','expected'])assert.equal(a[k],v[k]);
      if(v.actual!=null){
        assert.equal(v.status,a.expected===v.actual?'confirmed':'contradicted');
        if(v.atPeer){
          assert(v.current.some(t=>t.arrival&&t.pixels&&t.released));
          supports.set(v.address,{j:j+1,to:v.actual});
        }else supports.delete(v.address);
      }
    }
    const claimed=v?.actual!=null;
    const identified=claimed&&aligned&&v.atPeer===actual;
    reads.push({i,at:j+1,offered:true,actual,aligned,remote,reverse:!!reverse,measured,
      observed:claimed?!!v.atPeer:null,identified,kept:identified&&v.actual===e.reached,
      status:v?.status??'unmeasured',unchanged:m.at===m.next});
  }
  return {reads,routes,missed:count(moves,t=>t.address===undefined)};
}

function stats(rows,series){
  const tests=rows.map((r,i)=>match(r,series[i],i));
  const reads=tests.flatMap(t=>t.reads),routes=tests.flatMap(t=>t.routes);
  const events=reads.filter(t=>t.offered);
  const claims=events.filter(t=>t.observed!=null);
  const foreign=reads.filter(t=>t.actual===true);
  return {reads,routes,invalid:sum(tests,t=>t.missed),
    transfers:foreign.length,predicted:count(foreign,t=>t.offered),aligned:count(foreign,t=>t.aligned),
    recognized:count(foreign,t=>t.identified),followed:count(foreign,t=>t.kept),
    guesses:events.length,measured:claims.length,correct:count(claims,t=>t.identified),
    false:count(claims,t=>!t.identified),ambiguous:count(events,t=>t.status==='ambiguous'),
    unmeasured:count(events,t=>t.status==='unmeasured'),stable:count(events,t=>t.unchanged),
    inferred:count(routes,t=>!t.seen),prior:count(events,t=>t.remote),
    plannedReverse:count(events,t=>t.reverse),inverseRight:count(events,t=>t.reverse&&t.identified&&t.actual),
    inverseDenied:count(events,t=>t.reverse&&t.identified&&!t.actual),
    held:count(events,t=>t.reverse&&t.actual===false)};
}

function condition(rows,predicate){
  return rows.filter((r,j)=>!r.view&&predicate(r)&&r.result.credit&&rows[j+1].result.credit).length;
}
function effects(runs,keys,predicate){
  const [model,control]=keys.map(k=>runs[k].rows);
  const flips={gains:0,losses:0};
  for(let j=0;j<model.length;j+=2)if(predicate(model[j])){
    const both=rows=>rows[j].result.credit&&rows[j+1].result.credit;
    if(both(model)!==both(control))flips[both(model)?'gains':'losses']++;
  }
  return flips;
}
export function examine(raw){
  return verifySurface(raw,{seal:'521b0cb7ea53131c3b26200076d9c2bd78c4d98b0cbf5469c098b98f4884cd4e',
    source,graph,roster,settings,list,seed:source,pairs:[['single','position'],['position','without'],['watch','without']]});
}
export function verifySurface(raw,{seal,source,graph,roster,settings,list,seed,pairs}){
  assert.equal(sha(raw),seal);
  assert.equal(raw.source,source);
  assert.equal(sha(raw.settings),roster);assert.equal(sha(settings),roster);
  assert.deepEqual(raw.bases,draw(seed));
  const series=tasks(raw.bases),{runs}=raw,summary={},versus={},evidence={},results={};
  assert.equal(series.length,320);
  assert.deepEqual(Object.keys(runs).sort(),list.toSorted());
  const labels=series.map(t=>physics.exact(t.spec).labels);
  for(let j=0;j<series.length;j+=2)assert.deepEqual(labels[j],labels[j+1]);
  for(const n of list){
    const r=runs[n];
    for(const group of [r,r.replay]){
      assert.equal(sha(group.start.receipt),graph);assert.equal(group.rows.length,series.length);
    }
    const fees=r.rows.map((u,i)=>verified(u,series[i],r.replay.rows[i],physics));
    agreement(r.rows);
    summary[n]=totals(r,fees);
    evidence[n]=stats(r.rows,series);
    results[n]=r.rows.map(t=>Number(t.result.credit)).join('');
    versus[n]=diff(runs.model.rows,r.rows);
  }
  const masks=['all',...families,...laws];
  const slices=Object.fromEntries(masks.map(k=>{
    const pick=t=>k==='all'||t.family===k||t.law===k;
    const kept=series.flatMap((t,j)=>!t.view&&pick(t)?[labels[j]]:[]);
    const data=Object.fromEntries(list.map(n=>[n,{both:condition(runs[n].rows,pick),
      ...effects(runs,['model',n],pick)}]));
    return [k,{data,n:kept.length,possible:count(kept,t=>t.within),
      tooLong:count(kept,t=>t.reachable&&!t.within),impossible:count(kept,t=>!t.reachable)}];
  }));
  const direct=runs.model.rows.every((r,i)=>r.hash===runs.direct.rows[i].hash);
  return {source,graph,roster,seal:sha(raw),node:raw.node,elapsed:raw.elapsed,
    summary,versus,results,evidence,slices,labels,direct,
    extra:pairs.map(([a,b])=>({a,b,comparison:diff(runs[a].rows,runs[b].rows)})),
    trials:series.length*2*list.length,actions:2*sum(Object.values(summary),r=>r.steps)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const v=examine(read(asset));
  const out=process.argv[2];
  if(out){assert.equal(out,archive);save(out,v)}
  assert.equal(sha(read(archive)),sha(v));
  for(const n of list){
    const m=v.summary[n],e=v.evidence[n];
    console.log(n,m.all.both,m.all.success,m.steps,v.versus[n].pairs,e.transfers,e.followed,
      e.false,e.plannedReverse,e.inverseRight,e.inverseDenied);
  }
  console.log(v.actions,v.direct,v.seal,sha(v));
}
