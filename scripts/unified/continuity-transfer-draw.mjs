// Held-out structures. The physical factories never see the convention,
// the answer to an attempted release or any acceptance predicate.
import assert from 'node:assert/strict';
import {random,draw,range,marks,answer} from './continuity-draw.mjs';
import {circuit,publicView,structural} from './continuity-structures.mjs';

export const kinds=['P','Q'];
export const conditions=['usual','inverted','outside'];
export const samples=12;
export const excluded=3;
export const external=['opposition','mismatch'];

// Shunting. A departure consumes the incumbent, swaps it with a waiting
// driver, or requires an independent tow. The same fuel that brings a
// replacement can skip a diversion. A driver may return only at a stop.
function railway(c,p){
  const {start,offer,prepare,contacts}=c;
  for(const t of ['fuel','platform','inlet'])start.add(t);
  prepare('platform','standby',p.access);
  const gate=[[],['a'],['middle'],['job']][p.placement];
  offer(['standby','fuel',...gate],['b'],['standby','fuel'],['b']);
  offer(['a','inlet'],[],['a','inlet'],['middle']);
  if(p.exchange)
    offer(['a','inlet','standby','fuel'],['b'],['a','inlet','standby','fuel'],['middle','b']);
  if(p.alternative){
    // The towed convoy can use the new driver after it has set off.
    start.add('trolley');
    prepare('trolley','tow',p.wait);
    offer(['inlet','tow'],[],['inlet','tow'],['middle']);
  }
  offer(['middle','fuel'],[],['middle','fuel'],['job']);
  prepare('middle','job',p.lag+1);
  if(p.returning===1)offer(['job'],['a'],[],['a']);
  if(p.returning===2)offer(['middle'],['a'],[],['a']);
  if(p.returning===3)offer(['job','b'],['a'],['b'],['a']);
  if(p.extra){
    contacts.push('reserve');
    offer(['job','standby'],['a','b','reserve'],['standby'],['reserve']);
  }
}

// Split assembly. Any order of both pieces is permitted. The same die
// is locked by each half until extracted. One die can be left in the
// assembly. A material can instead be kept as an independent bearing.
function mould(c,p){
  const {start,offer,prepare,contacts}=c;
  for(const t of ['ingot','die','charge'])start.add(t);
  prepare('ingot','supply',p.access);
  const gate=[[],['a'],['left'],['job']][p.placement];
  offer(['supply',...gate],['b'],['supply'],['b']);
  offer(['a','charge'],[],['a','charge'],['hot']);
  if(p.exchange)
    offer(['a','charge','supply'],['b'],['a','charge','supply'],['hot','b']);
  if(p.alternative){
    start.add('furnace');
    prepare('furnace','charged',p.wait);
    offer(['charged','charge'],[],['charged','charge'],['hot']);
  }
  for(const [k,other]of [['left','right'],['right','left']]){
    offer(['die','hot'],[k],['die'],[k,k+'-held']);
    if(k==='left'||p.extra){
      offer([k+'-held','supply'],[other],[k+'-held','supply'],['die']);
      offer([k+'-held'],[],[k+'-held'],['cooling']);
    }else offer([k+'-held','b'],[other],[k+'-held'],['die']);
  }
  prepare('cooling','die',p.lag);
  offer(['left','right','hot'],['job'],['hot'],['job']);
  if(p.returning===1)offer(['job'],['a'],[],['a']);
  if(p.returning===2)offer(['left','die'],['a'],[],['a']);
  if(p.returning===3)offer(['right','b'],['a'],['b'],['a']);
  if(p.extra){
    contacts.push('cast');
    offer(['job','die'],['a','cast'],['die'],['cast']);
  }
}

function create(kind,p){
  const c=circuit(kind,true);
  ({P:railway,Q:mould})[kind](c,p);
  const condition=[[],[],[],['a'],['b'],['a','b']][p.demand];
  c.offer(['job',...condition],['goal'],[],['goal'],true);
  return c.close();
}
export function reserve(train){
  return Object.fromEntries(Object.entries(train).map(([key,batches])=>
    [key,batches.map(batch=>batch.filter(t=>t.context!==excluded))]));
}
export function transfer(seed,id){
  const source=draw(seed,id,true),mapping=source.mapping;
  const train=reserve(source.train);
  const bases=[];
  for(const kind of kinds)for(const context of range(4)){
    const choose=random(seed,id,'groups',kind,context);
    const deadlines=choose.shuffle(range(samples).map(i=>[8,12,24][i%3]));
    const demands=choose.shuffle(range(samples).map(i=>i%6));
    const novelty=choose.shuffle(range(samples).map(i=>external[i%2]));
    const noises=choose.shuffle(range(samples).map(i=>i%2));
    for(const i of range(samples)){
      const address=[kind,context,i].join('.');
      const r=random(seed,id,'physical',address);
      const p={demand:demands[i],access:1+r.draw(3),lag:1+r.draw(3),wait:1+r.draw(3),
        exchange:!!r.draw(2),alternative:!!r.draw(2),placement:r.draw(4),returning:r.draw(4),extra:!!r.draw(2)};
      const scene=create(kind,p);
      const horizon=deadlines[i],noise=noises[i];
      const bits=marks(mapping,context,noise);
      const views=range(2).map(j=>publicView(scene,bits,horizon,random(seed,id,'view',address,j)));
      const usual=answer(mapping,context);
      // Both completions of the missing corner agree with every training
      // label. Neither can be identified from those labels alone.
      const inverted=context===excluded?mapping.laws[1]:
        choose.shuffle(mapping.laws.filter(x=>x!==usual))[0];
      const laws={usual,inverted,outside:novelty[i]};
      assert.equal(new Set(Object.values(laws)).size,conditions.length);
      bases.push({kind,address,context,noise,p,horizon,graph:structural(views[0]),views,laws});
    }
  }
  return {id,mapping,train,bases};
}
export const tests=bundle=>bundle.bases.flatMap(t=>conditions.flatMap(arm=>
  t.views.map((view,i)=>({address:t.address,arm,side:i,view,law:t.laws[arm]}))));
