// Could the order matter simply because the resulting display differs?
// This analysis knows both futures. It is not a predictor for a player.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {digest,evidence,read,save,sum} from './harness.mjs';
import {admitted} from './observed-repertoire.mjs';
import {capable} from '../../src/gsa/factors/transfer-questions.mjs';
import {pairBank} from './conditions-for-order.mjs';
import {planOrders} from '../../src/gsa/factors/order-conditions.mjs';
import {exclusions} from './partition.mjs';

export function contrasts([a,b,ab,ba],reference){
  const changes=[];
  for(const k of new Set([...ab,...ba])){
    if(ab.includes(k)===ba.includes(k))continue;
    const left=ab.includes(k);
    const seen=+a.includes(k)+ +b.includes(k);
    changes.push({k,seen,reference:left===reference,
      first:seen===1?left===a.includes(k):undefined});
  }
  return changes;
}
const rate=a=>a.length?sum(a,t=>+t.failure)/a.length:null;
export function matched(data,term,keys){
  const groups=Map.groupBy(data,t=>JSON.stringify(keys.map(k=>t[k])));
  const strata=[];
  for(const group of groups.values()){
    const yes=group.filter(t=>t[term]),no=group.filter(t=>!t[term]);
    const weight=Math.min(yes.length,no.length);
    if(weight)strata.push({code:group[0].code,weight,yes:rate(yes),no:rate(no)});
  }
  const weight=sum(strata,t=>t.weight);
  if(!weight)return {weight:0};
  const means=items=>sum(items,t=>t.weight*(t.yes-t.no))/sum(items,t=>t.weight);
  const byWorld=[...Map.groupBy(strata,t=>t.code).values()].map(means);
  return {terms:keys,strata:strata.length,weight,worlds:byWorld.length,
    yes:sum(strata,t=>t.weight*t.yes)/weight,no:sum(strata,t=>t.weight*t.no)/weight,
    delta:means(strata),average:sum(byWorld)/byWorld.length,positive:byWorld.filter(t=>t>0).length,
    negative:byWorld.filter(t=>t<0).length};
}
function summary(records){
  const data=records.flatMap(w=>w.rows.map(t=>({...t,code:w.code})));
  const count=a=>({n:a.length,failure:sum(a,t=>+t.failure),rate:rate(a)});
  const split=(a,k)=>({yes:count(a.filter(t=>t[k])),no:count(a.filter(t=>!t[k]))});
  const views={all:data,changed:data.filter(t=>t.display),distinct:data.filter(t=>t.different),
    active:data.filter(t=>t.display&&t.active),complete:data.filter(t=>t.display&&!t.blocked)};
  const terms=[['code'],['code','level'],['code','level','channel'],['code','level','channel','active'],
    ['code','level','keys','active']];
  const total={counts:count(data),public:split(data,'public'),display:split(data,'display'),
    different:split(data,'different'),blocked:split(data,'blocked'),exposed:split(data,'exposed'),
    signs:{},comparisons:{},persists:{}};
  for(const mode of ['reference','other','both','neither'])total.signs[mode]=count(data.filter(t=>t.sign===mode));
  for(const [k,a]of Object.entries(views)){
    total.comparisons[k]={direct:split(a,'exposed'),matched:terms.map(keys=>matched(a,'exposed',keys))};
  }
  const details=data.flatMap(t=>t.contrasts);
  for(const [k,q]of [['all',details],['asked',details.filter(t=>t.asked)],['new',details.filter(t=>t.asked&&!t.seen)],
    ['one',details.filter(t=>t.asked&&t.seen===1)]]){
    const first=sum(q,t=>t.first===undefined ? .5 : +t.first);
    total.persists[k]={n:q.length,favorReference:sum(q,t=>+t.reference),first,last:q.length-first,equal:q.length/2};
  }
  return total;
}
const type=k=>k===6?'point':k===5?'primary':'direction';
export function main(dir,input){
  const a=read(evidence+'U493c-adjacent.json.gz'),d=read(evidence+'U529b-anonymous.json.gz');
  const f=read(evidence+'U514b-fixtures.json'),e=read(evidence+'U509b-effects.json.gz');
  const prior=read(evidence+'U529c-conditions.json'),{identities}=read(evidence+'U28-bank.json.gz');
  const {sets}=exclusions(identities);
  assert.equal(digest(a.all),a.summary.proof);assert.equal(digest(d.data),d.proof);
  assert.equal(digest(f.links),d.parent);assert.equal(digest(e.data),f.parent);
  const {rows}=admitted(input),records=[];
  for(const excluded of new Set(sets.values())){
    const compare=pairBank(d.data.filter(w=>!excluded.has(w.code)));
    for(const {code,items}of d.data.filter(w=>excluded.has(w.code))){
      const record=rows.find(t=>t.code===code);
      const paired=a.all.find(t=>t.code===code),source=e.data.find(t=>t.code===code),data=[];
      assert.equal(paired.source,record.hash);assert.equal(source.hash,record.hash);
      const fixture=read(join(dir,code+'.json.gz'));
      assert.equal(digest(fixture.frames),f.links.find(t=>t.code===code).proof);
      for(const {i,surveys,effects}of items){
        const {views}=fixture.frames.find(t=>t.i===i);
        const [x,l,r,ab,ba]=views;
        const entry=paired.cases.find(t=>t.i===i);
        const trial=entry.trials[0],audit=source.items.find(t=>t.i===i);
        assert.deepEqual(trial.sequence,[i+1,i,...entry.original.sequence.slice(2)]);
        assert.equal(entry.base,i?record.steps[i-1].after:record.opening);
        assert(trial.inserted);
        for(const [j,t]of audit.trail.entries()){
          assert.equal(t.after,trial.history[j].after);assert.equal(t.film,trial.history[j].film);
        }
        assert.equal(trial.same,trial.history[1].after===record.steps[i+1].after);
        const first=record.steps[i],second=record.steps[i+1];
        const order=first.action-second.action||first.point.x-second.point.x||first.point.y-second.point.y;
        assert(order!==0);
        const truths=contrasts(effects,order<0);
        const rows=compare(surveys[0]).map(z=>z.effects[0]);
        const asked=new Set(planOrders(rows).questions.filter(t=>!t.immediate).map(t=>t.need));
        for(const t of truths){
          t.asked=asked.has(t.k);
          assert(capable(effects.slice(2),t.k)!==6);
        }
        const newEffects=truths.filter(t=>!t.seen),signs=new Set(newEffects.map(t=>t.reference));
        const sign=signs.size===2?'both':signs.has(true)?'reference':signs.has(false)?'other':'neither';
        const keys=[first.action,second.action].sort();
        data.push({i,level:entry.level,keys:keys.join('-'),channel:keys.map(type).sort().join('-'),
          active:digest(x)!==digest(l)&&digest(x)!==digest(r),
          public:!trial.same,display:digest(ab)!==digest(ba),different:!!truths.length,
          blocked:!!trial.blocked,exposed:!!newEffects.length,failure:!trial.won,sign,contrasts:truths});
      }
      records.push({code,rows:data});
    }
  }
  const result=summary(records);
  assert.deepEqual([result.counts.n,result.exposed.yes.n,result.exposed.yes.failure,result.persists.asked.n],
    [prior.n,prior.novel,prior.mixed,prior.groups.choice.both.n]);
  const report={protocol:digest(read(evidence+'U530a-protocol.json')),parent:prior.proof,proof:digest(records),...result};
  for(const [k,q]of Object.entries(report.comparisons))console.log(k,q.direct.yes.rate,q.direct.no.rate,
    ...q.matched.map(t=>t.weight+':'+t.delta?.toFixed(3)));
  console.log(JSON.stringify([report.signs,report.persists]));
  if(process.argv.includes('--save')){
    save(evidence+'U530b-contrasts.json.gz',{records,summary:report});save(evidence+'U530b-contrasts.json',report);
  }
}
if(import.meta.main)main(...process.argv.slice(2));
