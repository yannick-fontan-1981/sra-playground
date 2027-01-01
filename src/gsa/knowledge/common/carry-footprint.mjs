import {terms,investigate,restrict,translate,ballot,score,decide} from './evidence-footprint.mjs';
import {account} from './bounded-enquiry.mjs';
import {contingentChoices} from './prepared-contrast.mjs';

// Once candidate bindings agree, try to refute the transferred
// premise on a case that could alter this particular conclusion.
// A hypothesis that votes differently but predicts the same receipt
// cannot be distinguished by the proposed test.
export function challenge(pool,live,query,offers,bill,control={}){
  if(!query||!live.length||!offers.length)return;
  const wanted=ballot(pool,query,bill,control);
  const active=live.map(t=>pool.indexOf(t));
  if(active.includes(-1))throw Error('Unanchored premise');
  bill.debit({edges:live.length*pool.length+offers.length*pool.length*12});
  const judgments=active.map(i=>wanted[i]);
  const current=decide(judgments);
  const evidence=[];
  for(const [which,offer] of offers.entries()){
    const forecast=ballot(pool,offer,bill,control);
    const own=active.map(i=>forecast[i]);
    const witness=decide(own);
    const split=score(own).split;
    const adverse=forecast.reduce((n,v,i)=>n+Number(wanted[i]!==null&&current!==null&&
      witness!==null&&v!==null&&wanted[i]!==current&&v!==witness),0);
    const gain=contingentChoices(wanted.map(t=>[t===true,t===false]),forecast);
    evidence.push({which,split,adverse,covered:gain?.covered??0});
  }
  const c=score(judgments);
  const challenge=current!==null&&!(c.yes&&c.no);
  const order=x=>challenge?[x.adverse,x.covered,x.split]:[x.split,x.covered,x.adverse];
  function better(a,b){
    const lower=order(a),higher=order(b);
    const k=lower.findIndex((v,i)=>v!==higher[i]);
    return k>=0&&higher[k]>lower[k]?b:a;
  }
  const preferred=evidence.reduce(better);
  return {which:preferred.which,challenge,adverse:preferred.adverse,covered:preferred.covered};
}


// Align the induced relation by calibrating against ordinary actions
// in the new frame. Keep the cold construction live for controls and
// as an independent fallback. No answer to the pending query is read.
export function assessor(memory,control={},bill=account()){
  let pool,preferred,pending,rejected=false,num=0;
  bill.start();
  pool=terms(bill);
  preferred=translate(pool,memory,control);
  const original=preferred.slice();
  const select=()=>preferred.length?preferred:pool;
  function ask(offers,query){
    if(pending||num>=4)throw Error('Expired opportunity');
    if(num){
      bill.start();bill.debit({branches:pool.length,edges:pool.length});
    }
    const forms=select();
    if(!forms.length)return {stop:'failed-domain'};
    const offer=investigate(forms,offers,bill,control);
    if(!offer)return {stop:'no-test'};
    const review=challenge(pool,forms,query,offers,bill,control);
    const proposed=offer.which;
    if(review&&!control.ignoreReview&&!control.first)offer.which=review.which;
    const example=offers[offer.which];
    offer.values=ballot(forms,example,bill,control);
    const cold=ballot(pool,example,bill,control);
    const held=decide(offer.values);
    bill.debit({investigations:1,probes:1,tests:1,edges:cold.length+forms.length});
    pending={values:offer.values,old:example.old,cold};
    num++;
    return {which:offer.which,proposed,review:review??null,comparison:offer.comparison,available:forms.length,
      prediction:held===null?null:held===example.old};
  }
  function receive(result){
    if(!pending||typeof result!=='boolean')throw Error('Unpaired');
    const same=result===pending.old;
    pool=restrict(pool,pending.cold,same);
    if(preferred.length){
      preferred=restrict(preferred,pending.values,same);
      if(!preferred.length)rejected=true;
    }
    pending=null;
    return {live:pool.length,transferred:preferred.length,rejected};
  }
  function judge(query){
    if(pending)throw Error('Unresolved trial');
    bill.start();
    // Price all aids and their removals in both arms.
    bill.debit({branches:pool.length,edges:3*pool.length+original.length+2});
    const cold=ballot(pool,query,bill,control);
    const vote=ballot(select(),query,bill,control);
    const frozen=ballot(original,query,bill,control);
    const warm=decide(vote),plain=decide(cold);
    const any=score(vote);
    const strict=any.yes&&any.no?null:warm;
    const decision=control.withheld?plain:control.stubborn?decide(frozen):
      control.strict?strict:warm;
    const dominant=decision===null?null:decision===query.old;
    return {decision,action:dominant,warm,plain,strict,distribution:any,
      original:original.length,available:pool.length,probes:num,rejected,
      selected:select().length===1?select()[0]:null,cost:bill.report()};
  }
  return {ask,receive,judge,bill};
}
