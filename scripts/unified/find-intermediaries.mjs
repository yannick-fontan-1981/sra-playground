import assert from 'node:assert/strict';
import {read,evidence,save,digest,sum} from './harness.mjs';
import {subjects} from './variation-book.mjs';
import {wire,paths,anchor,transmit,selectQuestion,connects} from '../../src/gsa/factors/possible-intermediaries.mjs';
import {sameEncoding as same,distinct} from '../../src/gsa/factors/collections.mjs';

export function intervene(chain,test){
  const inputs=[test.start[0],test.changed[0]];
  const trials=[];
  for(let i=1;i+1<chain.length;i++){
    if(!connects(chain[i-1],chain[i+1])){trials.push({i,reason:'not typed'});continue}
    const cut=chain.toSpliced(i,1);
    const z=transmit(cut,{inputs});
    trials.push({i,reason:z.reason});
  }
  return trials;
}
const outcome=trial=>trial?.reason==='distinct';
function repeat(test,chain){
  const inputs=[test.start[0],test.changed[0]];
  const first=transmit(chain,{inputs});
  return first.reason;
}
export function trace(path,first,next){
  const a=path.map(i=>first[i]),b=path.map(i=>next[i]);
  const before=transmit(a),after=transmit(b);
  const choice=selectQuestion(a,before);
  const reuse=outcome(after)?selectQuestion(b,after):undefined;
  const unrestricted=transmit(a,{unguarded:true});
  if(outcome(before))assert(outcome(unrestricted));
  const loss=before.first??{at:before.stop,reason:before.reason};
  const record={path,loss,unrestricted:unrestricted.reason,a:before.reason,b:after.reason};
  if(choice){
    record.choice=choice;
    record.cut=intervene(a,choice);
    record.exact=repeat(choice,b);
    record.differentLaws=a.filter((x,i)=>!same(x.law,b[i].law)).length;
    if(reuse){
      record.reuse=reuse;
      record.novelInput=!same([choice.start[0],choice.changed[0]],[reuse.start[0],reuse.changed[0]]);
    }
  }
  return record;
}
const depth=p=>p.path.length-2;
const pair=p=>p.path[0]+'/'+p.path.at(-1);
const unique=cases=>distinct(cases.map(pair)).length;
const tally=rows=>{
  const first=rows.filter(t=>t.choice),valid=first.filter(t=>t.reuse);
  return {total:rows.length,endpoints:unique(rows),
    relaxed:rows.filter(t=>t.unrestricted==='distinct').length,
    outside:rows.filter(t=>t.a==='outside').length,
    same:rows.filter(t=>t.a==='same').length,
    transmitted:rows.filter(t=>t.a==='distinct').length,
    distinctEndpoints:unique(rows.filter(t=>t.a==='distinct')),chosen:first.length,
    endpointsChosen:unique(first),choices:sum(first,t=>t.choice.alternatives),
    repeated:valid.length,endpointsRepeated:unique(valid),
    exact:first.filter(t=>t.exact==='distinct').length,
    changedLaws:valid.filter(t=>t.differentLaws).length,newInput:valid.filter(t=>t.novelInput).length,
    withAlternatives:first.filter(t=>t.choice.alternatives>1).length,
    methods:distinct(first.map(t=>t.choice.method)).length,
    losses:counter(rows.filter(t=>t.a!=='distinct').map(t=>t.loss.at+'/'+t.loss.reason))};
};
function counter(keys){return Object.fromEntries([...Map.groupBy(keys,x=>x)].map(([k,a])=>[k,a.length]))}
export function study(book,data,p){
  const index=book.map((t,i)=>wire(t.contract,t.source.code));
  const frames=[0,1].map(j=>index.map((v,i)=>anchor(v,data[i].anchors[j])));
  const records=[...paths(index,p.intermediaries)].map(path=>trace(path,...frames));
  const grouped=Map.groupBy(records,pair);
  const pairs=[];
  for(const [key,rs]of grouped){
    const direct=rs.find(t=>!depth(t));
    // Freeze on the first world only. Neither the validation score nor
    // any outcome from the second case is a sorting key.
    const valid=rs.filter(t=>t.choice);
    const chosen=valid[0];
    const stage=chosen&&depth(chosen);
    assert(!chosen||valid.every(t=>depth(t)>=stage));
    const repaired=!chosen?.reuse&&valid.some(t=>t.reuse);
    pairs.push({key,direct:direct?.a,stage,selected:chosen?.path,
      preserved:!!chosen?.reuse,repaired,exact:chosen?.exact,
      reason:chosen?.cut?.map(t=>t.reason)});
  }
  const nominated=pairs.filter(t=>t.selected),added=nominated.filter(t=>t.stage>0);
  const selected=records.filter(t=>same(grouped.get(pair(t)).find(z=>z.choice)?.path,t.path));
  const comparable=added.filter(t=>t.direct==='same');
  const summary={size:book.length,possibilities:sum(index,a=>index.filter(b=>a.family!==b.family).length),
    byDepth:Array.from({length:p.intermediaries+1},(_,n)=>tally(records.filter(t=>depth(t)===n))),
    all:tally(records),selected:tally(selected),producerCount:distinct(selected.map(t=>t.path[0])).length,
    consumerCount:distinct(selected.map(t=>t.path.at(-1))).length,
    connecting:distinct(selected.flatMap(t=>t.path.slice(1,-1))).length,
    extra:counter(added.map(t=>String(t.direct??'not typed'))),
    earning:counter(nominated.map(t=>t.stage)),confirmed:counter(nominated.filter(t=>t.preserved).map(t=>t.stage)),
    repaired:counter(nominated.filter(t=>t.repaired).map(t=>t.stage)),
    cuts:counter(added.flatMap(t=>t.reason)),comparable:comparable.length,
    comparableRetained:comparable.filter(t=>t.preserved).length};
  return {summary,records,pairs};
}
export function main(){
  const p=read(evidence+'U494a-protocol.json'),book=subjects(),t=read(evidence+'U456b-interactions.json.gz');
  assert.equal(t.summary.proof,digest(t.records));
  assert.equal(t.summary.source,digest(book.map(u=>[u.id,u.contract,u.samples])));
  for(const [i,u]of book.entries()){
    assert(u.source.code);
    for(const [j,k]of u.samples.entries()){
      const z=t.records[i].anchors[j];assert.deepEqual(k.law,z.rules[0]);const kind=wire(u.contract).input;
      assert.deepEqual(kind==='bag'?k.values.toSorted((a,b)=>a-b):k.values,z.values[0]);
    }
  }
  const initial=study(book.slice(0,207),t.records,p),all=study(book,t.records,p);
  const summary={protocol:digest(p),parent:t.summary.proof,proof:digest({initial,all}),initial:initial.summary,all:all.summary};
  if(process.argv.includes('--save')){
    save(evidence+'U494b-intermediaries.json',summary);save(evidence+'U494b-intermediaries.json.gz',{summary,initial,all});
  }
  console.log(JSON.stringify(summary.all));
}
if(import.meta.main)main();
