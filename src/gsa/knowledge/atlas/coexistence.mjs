// Frozen coexistence control, separate from the default pilot. There is
// one balance per level, and one branch ceiling including public returns.
// Reversing precedence does NOT change who is offered computation first.
import {initialEffort} from './projects.mjs';
import {account} from './consult.mjs';
import {compileAtlas} from './catalogue.mjs';
import {createPooledLearner} from './learner.mjs';
import {createPlacementReader} from './placement-reader.mjs';
import {createFieldReader} from './field-reader.mjs';
import {createAddressReader} from './address-reader.mjs';

const order=['motion','field','placement','route'];
const combined=['pool','reversed','relay'];
export const arms=Object.freeze([...order,'embedded',...combined]);
let atlas;
const request=({term,used,status,branches,source})=>({term,used,status,branches,source});
const payload=r=>r?.command??(r?.host?{host:r.host}:undefined);
const validate=(a,b)=>{
  for(const k of Object.keys(initialEffort()))
    if(!Number.isSafeInteger(b[k])||b[k]<0||a[k]<b[k])throw Error('Invalid common balance '+k);
};
function check(n,cap){
  if(!Number.isSafeInteger(n)||n<0||n>cap)throw Error('Exceeded shared allowance '+n+'/'+cap);
  return n;
}
export function createCoexistence(arm,settings,{direct=false,withdraw=[],narrow=false,reserveTail=false,audit}={}){
  if(!arms.includes(arm)||settings.interpretFields||settings.interpretAddresses||
    settings.direct||settings.withdraw||settings.repertoire||
    direct&&withdraw.length||withdraw.length&&arm==='embedded')throw Error('Invalid reference');
  const group=combined.includes(arm),relay=arm==='relay';
  const members=group?order:[arm==='embedded'?'motion':arm];
  const eager=group&&!relay;
  if((narrow||reserveTail)&&!relay)throw Error('Only the relay admits reservation controls');
  const first=eager||narrow?24:32;
  const precedence=arm==='reversed'?members.toReversed():members;
  const base=members.includes('motion')&&createPooledLearner({
    ...settings,conserveEffort:true,reportEffort:true,recordRequests:true,withdraw,direct,
    limit:first,...arm==='embedded'&&{interpretFields:true,interpretAddresses:true,
      trackDischarge:true,carryArrival:true}
  });
  let balance=base?base.balance:initialEffort(),turn,record,pending;
  const logs={},readers={},idle=new Set();
  for(const k of members){
    const options={direct,withdraw,trace:row=>{logs[k]=row}};
    readers[k]=k==='motion'?base.reader:k==='field'?createFieldReader(options):
      k==='placement'?createPlacementReader({...options,compareOrder:true}):
      createAddressReader({...options,dependencies:true,trackDischarge:true,carryArrival:true});
  }
  function boundary(change){
    for(const reader of Object.values(readers))reader.boundary(change);
    if(base)balance=base.balance;
    else if(!change?.host&&!change?.forget)balance=initialEffort();
    idle.clear();
    pending=turn=record=undefined;
  }
  function prepare(key,input,cap){
    const reader=readers[key];
    // When a relay is woken after a gap it cannot assume it performed
    // its old proposal. Its cached world is discarded, never the bill.
    if(idle.delete(key))reader.boundary({forget:true});
    const ledger=key==='field'&&(direct?{cost:{branches:0},records:[]}:
      account(atlas??=compileAtlas(),{limit:cap,withdraw}));
    const prior={...balance};
    const result=key==='motion'?reader.consider(input):
      reader.consider(input,{budget:balance,capacity:cap,...ledger&&{ledger}});
    validate(prior,balance);
    const bill=key==='motion'?reader.effort():ledger?ledger.cost:logs[key].cost;
    const used=check(bill.branches,cap);
    // An absent coordinate system entails no forecast and no revision
    // in the historical reader. Keep its entire ceiling otherwise.
    const hold=key==='motion'?bill.reason==='unrecognized-scene'?used:cap:
      key==='route'||key==='placement'&&result?cap:Math.min(cap,used+Number(!!result));
    turn[key]={cap,ledger,result,hold};
    record.details[key]={cap,used,hold,cmd:payload(result),
      reason:!result?(bill.reason??logs[key]?.lack??logs[key]?.reason??'silent'):undefined,
      left:{...balance},calls:ledger?ledger.records.map(request):bill.calls};
    return hold;
  }
  function consider(input){
    if(turn)throw Error('Unsettled consultation');
    turn={};
    record={start:{...balance},details:{}};
    let left=32,winner;
    for(const [i,key]of members.entries()){
      // Reserve one place per downstream reader in the eager arms.
      const cap=key==='motion'?first:
        left-(eager?members.length-i-1:Number(reserveTail&&key==='placement'));
      if(relay&&(winner||cap<=0)){
        idle.add(key);
        record.details[key]={idle:true,reason:winner?'relay':'capacity'};
        continue;
      }
      if(cap<=0)throw Error('Invalid allocation');
      left-=prepare(key,input,cap);
      check(left,32);
      if(turn[key].result)winner=key;
    }
    record.winner=precedence.find(k=>turn[k]?.result);
    record.before={...balance};
    audit?.('before',record,Object.fromEntries(Object.keys(turn).map(k=>[k,turn[k].result])));
    if(record.winner){
      const {command,host,terminal,proof}=turn[record.winner].result;
      return {command,host,terminal,proof:{winner:record.winner,evidence:proof}};
    }
  }
  function commit(actual){
    if(!turn||pending)throw Error('Unpaired actual operation');
    pending={};
    const before={...balance};
    for(const k of members)pending[k]=turn[k]?readers[k].commit(actual):
      {idle:true,seen:structuredClone(actual.command)};
    validate(before,balance);
    record.actual=structuredClone(actual.command);
    audit?.('commit',record,pending);
    return {observed:members.length};
  }
  function receive(answer){
    if(!turn||!pending)throw Error('Unpaired result');
    const before={...balance},receipts={};
    let total=0;
    for(const k of members){
      const d=record.details[k],channel=turn[k];
      if(!channel){
        receipts[k]={idle:true,credit:answer.credit};
        continue;
      }
      const r=receipts[k]=readers[k].receive(answer);
      const bill=k==='motion'?readers[k].effort():channel.ledger?channel.ledger.cost:r.cost;
      total+=d.paid=check(bill.branches,d.hold);
      if(d.used>d.paid)throw Error('Unpaid consultation');
      if(channel.ledger)d.calls=channel.ledger.records.map(request);
      else if(bill.calls)d.calls=bill.calls;
      d.cuts=bill.cuts;
    }
    validate(before,balance);
    record.paid=check(total,32);
    record.end={...balance};
    audit?.('receive',record,receipts);
    const answerPaid={branches:total,credit:answer.credit};
    pending=turn=record=undefined;
    return answerPaid;
  }
  function report(){
    const m=base&&base.reader.report();
    return {members:members.slice(),precedence:precedence.slice(),left:{...balance},
      requests:m?.requests,diagnostics:m?.diagnostics};
  }
  return Object.freeze({boundary,consider,commit,receive,report});
}
