// Can the effect of a transposed form be anticipated from other
// operand sets? Separate co-activation in a film from a real intervention.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {evidence,read,digest,save} from './harness.mjs';
import {decode} from './distill-records.mjs';
import {observations,parse,verify} from './glyph-forks.mjs';
import {results as balances} from './graduate-materials.mjs';
import {pulses} from '../../src/gsa/factors/tides.mjs';
import {Exchanges,exchange} from '../../src/gsa/factors/glyph-order.mjs';

const identity=x=>JSON.stringify([x.symbol,x.args.slice().sort((a,b)=>a-b)]);
const stage=x=>[x.form,...x.roles].join(':');
const stamp=xs=>xs.map(stage).sort().join('|');
const one=t=>t.symbol+'@'+t.context;
const effect=(symbol,context,args,changes)=>({symbol,context,args,effect:{acted:true,changes}});

export function discharges(data){
  verify(data);
  const samples=[],pairs=[];
  for(const [i,row]of data.rows.entries()){
    const visible=data.states[row.before],g=parse(visible),q=g.directions.indexOf(row.action);
    const all=g.stock.concat(g.choices[0][q]);
    const {evidence,other,final}=pulses(g,row.film.map(s=>decode(s,visible.width)));
    if(other.length||!final||stamp(evidence)!==stamp(all))continue;
    const earlier=[],tested=new Set();
    for(const {index,roles,form,effect:delta} of evidence){
      if(roles.length<2)continue;
      const t=effect(form,i,roles,roles.map((k,m)=>[k,delta[m]]));
      const record={i,index,t};
      samples.push(record);
      for(const a of earlier){
        if(a.t.symbol!==form)continue;
        const swap=exchange(a.t.args,t.args);
        if(!swap?.unique)continue;
        const id=JSON.stringify([identity(t),swap.i,swap.j]);
        if(tested.has(id))continue;
        tested.add(id);
        pairs.push({id:[i,a.index,index],level:visible.level,prior:a.t,next:t});
      }
      earlier.push(record);
    }
  }
  return {digest:digest(data),sampleCount:samples.length,contexts:new Set(pairs.map(p=>p.id[0])).size,pairs};
}
const net=(from,to)=>from.map(k=>[k,-1]).concat(to.map(k=>[k,1]));
export function operations(r,packet){
  const summary=balances(r,packet.experiment);
  assert.equal(digest(summary),digest(packet.summary));
  const pairs=[];
  for(const [i,m] of summary.effects.entries())if(m.kind==='exchange'){
    const t=r.intents[m.at-1].inference,mark=t.mark;
    assert(m.valid&&m.matched&&m.loaded);
    assert.deepEqual(m.from,mark.from);
    const symbol=JSON.stringify([mark.form,mark.address]),context=m.at;
    const {actual}=r.intents[m.at-1].response;
    assert.deepEqual(actual,t.expected);
    // The first result is the measured change relative to the loaded
    // frame. The held-out result comes only from the physical fork.
    const before=new Map(t.state.stock);
    const delta=actual.stock.map(([c,v])=>[c,v-before.get(c)]);
    const prior=effect(symbol,context,m.from,net(m.from,[]).concat(delta));
    const next=effect(symbol,context,m.input,net(m.consumed?m.input:[],[]).concat(m.diff));
    next.effect.acted=m.consumed;
    pairs.push({id:[m.at,i],level:m.level,prior,next});
  }
  return {digest:digest(packet),sampleCount:summary.effects.length,
    contexts:new Set(pairs.map(p=>p.id[0])).size,pairs};
}
function predict(model,t){
  const order=t.next.args;
  const q=model.describe(t.prior,order);
  assert(q);
  const {support,samePair,allowed,forecast}=q;
  assert.equal(samePair,undefined);
  const {actual,matches}=new Exchanges().observe(t.prior,t.next,t.id);
  const correct=forecast==null?null:digest(forecast)===digest(actual);
  return {id:t.id,level:t.level,support,allowed,forecast,actual,correct,matches};
}
function count(rows){
  return {n:rows.length,predictions:rows.filter(t=>t.forecast).length,
    correct:rows.filter(t=>t.correct).length,
    ...Object.fromEntries(['same','roles','blocked'].map(k=>[k,rows.filter(t=>t.matches.includes(k)).length]))};
}
export function study(data){
  const {pairs}=data,selected=new Map();
  for(const t of pairs)if(!selected.has(identity(t.prior)))selected.set(identity(t.prior),t);
  // Withhold every repetition, orientation and context of the tested
  // operands. Also remove the tested turn when it contains other pairs.
  const held=pairs.map(t=>{
    const model=new Exchanges();
    for(const p of pairs){
      if(identity(p.prior)===identity(t.prior)||one(p.prior)===one(t.prior))continue;
      assert(model.observe(p.prior,p.next,p.id));
    }
    return predict(model,t);
  });
  const independent=held.filter((_,i)=>selected.get(identity(pairs[i].prior))===pairs[i]);
  // Read only the first occurrence of each combination, strictly earlier
  // contexts first. No other film or branch of the current turn can count.
  const novel=[...selected.values()].map(t=>{
    const model=new Exchanges();
    for(const p of pairs){
      if(p.level>=t.level)continue;
      assert.notEqual(identity(p.prior),identity(t.prior));
      model.observe(p.prior,p.next,p.id);
    }
    return predict(model,t);
  });
  return {...data,held,novel,results:{all:count(held),distinct:count(independent),earlierLevels:count(novel)}};
}

export function collect(gauges,files){
  const meter=study(discharges(gauges));
  const stores=files.map(({r,packet})=>study(operations(r,packet)));
  return {meter,stores};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [mode,tag='U189g']=process.argv.slice(2);
  assert(['--write','--check'].includes(mode));
  const rows=read(evidence+tag+'-results.json.gz').arms[0].rows;
  const files=rows.filter(r=>r.intents.some(t=>t.inference?.law==='materialFlow'))
    .map(r=>({r,packet:read(evidence+tag+'-'+r.code+'-orders.json.gz')}));
  assert(files.length);
  const f=evidence+'U190a-order.json.gz',v=collect(read(observations),files);
  if(mode==='--write')save(f,v);
  else assert.equal(digest(read(f)),digest(v));
  for(const t of [v.meter,...v.stores])console.log(t.sampleCount,t.contexts,t.results);
}
