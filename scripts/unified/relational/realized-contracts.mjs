// The examiner owns concrete service behavior and the right to try
// counterfactual orders. Neither a hidden response nor another trajectory
// is ever included in the reader's pre-decision state.
import assert from 'node:assert/strict';

function relation(rule,record){
  for(const key of ['kind','subject','scope','role','unit'])
    if(record[key]!==rule[key])return false;
  return rule.origin==null||rule.origin===record.origin;
}

export function setup(packet,history={}){
  const {goal,preserve,catalog,deadline}=packet;
  let clock=packet.now;
  let stock=structuredClone(packet.stock).filter(t=>t.until==null||t.until>=clock);
  const available=p=>stock.some(t=>relation(p,t)&&t.power>=p.power);
  let valid=preserve.every(available),fault,actions=0;
  const used=new Set(),orders=[];
  const failure=why=>{fault=why;return null};
  function issue(id){
    if(fault||!valid)return failure(fault??'initial-invariant');
    const m=catalog.find(v=>v.id===id);
    assert(m&&!used.has(id));
    if(!m.needs.every(available))return failure('entry');
    const response=history[id]??{};
    const lag=response.lag??m.lag[0];
    assert(lag>=m.lag[0]&&lag<=m.lag[1]);
    used.add(id);orders.push(id);actions++;
    for(const p of m.removes){
      assert(p.origin!=null);
      stock=stock.filter(t=>!relation(p,t));
    }
    valid=valid&&preserve.every(available);
    for(let j=0;j<=m.duration+lag;j++){
      ++clock;
      stock=stock.filter(t=>t.until==null||t.until>=clock);
      valid=valid&&preserve.every(available);
    }
    if(clock>deadline)return failure('timeout');
    if(!valid)return failure('invariant');
    for(const datum of m.gives){
      if(datum.possible&&!response.present)continue;
      const item={...datum};
      delete item.possible;delete item.ttl;
      if(datum.ttl!=null)item.until=datum.ttl+clock;
      stock.push(item);
    }
    return {at:clock,stock:structuredClone(stock)};
  }
  function outcome(){
    return {solved:Number(!fault&&valid&&goal.every(available)),safe:valid,
      time:clock-packet.now,actions,orders,fault:fault??null};
  }
  return {issue,outcome};
}

export function realize(packet,history,order){
  const runtime=setup(packet,history);
  for(const id of order)if(!runtime.issue(id))break;
  return runtime.outcome();
}
export function contrast(packet,history,pair){
  const [a,b]=pair;
  assert.notEqual(a,b);
  const forced=[[],[a],[b],[a,b],[b,a]].map(path=>realize(packet,history,path));
  const [before,one,two,together,back]=forced.map(t=>t.solved);
  const rights=[[0],[0,1],[0,2],[0,1,2,3,4]].map(subset=>
    Math.max(...subset.map(i=>forced[i].solved)));
  const [none,first,second,both]=rights;
  return {pair,forced,rights,
    strict:!!(both&&!first&&!second),redundant:!!(one&&two&&!before),
    reversal:together-back,sign:both-first-second+none,
    net:both-none,better:both-Math.max(first,second),
    harmed:Number((one||two)&&!together&&!back)};
}
