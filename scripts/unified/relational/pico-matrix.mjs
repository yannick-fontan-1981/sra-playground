// A living, versioned ledger. Origins and teacher-side statements stay
// separate from the outcomes observed on a recipient.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {digest,read,save} from '../harness.mjs';
const dir='docs/unified/evidence/';
const take=key=>read(dir+key+'.json.gz');
export const asset=dir+'U918b-matrix.json.gz';

function joined(){
  const log=read('docs/unified/transport/transfer.json.gz');
  const k=take('U917b-general');
  return ['THER','ZIPP'].map(code=>{
    const r=k.items.find(t=>t.arm==='active'&&t.result.code===code);
    assert.equal(digest(r.result),r.seal);
    const h=log.episodes.find(t=>t.code===code&&t.view==='native'&&t.id==='active');
    assert.equal(r.result.opening,h.opening);
    const commands=s=>s.steps.map(t=>[t.action,t.point?.x??null,t.point?.y??null]);
    const a=commands(r.result),b=commands(h);
    const first=a.findIndex((t,i)=>digest(t)!==digest(b[i]));
    return {code,opening:r.result.opening,firstK:a[0],firstHT:b[0],
      difference:first<0?null:first+1,reference:digest(b),actual:digest(a)};
  });
}

export function inquiry(){
  const original=take('U918a-inventory'),v=take('U918b-lineage');
  assert.equal(digest(original),v.sources.material);
  const rows=original.cards.map(t=>({id:'HT/'+t.key,version:t.record,modules:t.source,
    prime:t.contract,scope:t.guard,competing:t.rival,origin:t.group,
    input:t.proposal,N1:t.status.N1,N2:[],N3:[],open:t.proposal.twin}));
  const initiatives=v.reverse.map(t=>({code:t.code,need:t.question,origin:'HT/'+t.analogy,
    bound:t.at.condition,first:t.at.at,provenance:'examiner-hypothesis',outcome:'NR'}));
  function attach(channel,id,recipient,level,effect,reference,extra={}){
    const row=rows.find(t=>t.id==='HT/'+id);
    assert(row&&['N2','N3'].includes(channel));
    const before=row[channel];
    const direct=recipient.startsWith('HT/');
    before.push({key:row.id+'/'+channel+'/'+recipient,recipient,level,effect,reference,
      source:direct?original.ht:original.base,
      origin:direct?'documented shared calculation':'similarity, lineage undetermined',
      outsideTransport:direct,qualification:'development',...extra});
  }
  const stamp=(x,k)=>({trajectory:x[k].hash,steps:x[k].n,credits:x[k].won,
    quantity:x[k].total,additional:x[k].work});
  const cases=[
    ['eviter','THER',v.ther.overlap,'noReservation','support','reservation changes work'],
    ['eviter','ZIPP',v.zipp.overlap,'noReservation','expanded','reservation changes work'],
    ['continuer','HANO',v.hano.question,'noContinuation','developed','continuation changes work']
  ];
  for(const [line,code,p,arm,unit,name]of cases){
    assert(p.active.total<p[arm].total);
    attach('N2',line,'HT/'+code,'cost',name,arm,{unit,extraUnit:p.active.aux,
      firstVsControl:p.active.first,treated:stamp(p,'active'),control:stamp(p,arm)});
  }
  const z=v.zipp.overlap;
  attach('N2','eviter','HT/ZIPP/alternate-order','loss','a changed ordering costs work','control',
    {treated:stamp(z,'adverse'),control:stamp(z,'control'),unit:z.control.counter,extraUnit:z.active.aux,
      caveat:'The alternate edition changes several settings. No isolated cost attribution.'});
  const h=v.hano;
  attach('N2','liberer','HT/HANO/temporary','verified','confirmed delivery by a different bearer',
    'noContinuation',{levelOfGame:h.level,former:h.former,substitute:h.substitute,forecast:h.origin,
      caveat:'No independent withdrawal of the permission to lose one satisfied term.'});
  const table=v.role.sealed;
  for(const [key,arm,change,level]of [
    ['inverse','free','require the approach side in the estimate','cost'],
    ['cout','cheap','allocate jointly when estimating effort','decision'],
    ['continuer','fresh','keep and revalidate the proposed continuation','credits'],
    ['eviter','nocapacity','ask for a shortage before searching','cost only, overhead']
  ]){
    const a=table.combined,b=table[arm];
    attach('N2',key,'K/SKBN',level,change,arm,{first:b.start,firstCost:b.firstCost,
      treated:a,control:b,unit:'episode accounts',credits:a.won-b.won,
      caution:key==='continuer'?'Does not separate reuse from rechecking.':null});
  }
  attach('N2','eviter','K/SKBN/withdrawn','diagnosis','two requests and one remaining bearer',
    'withheld',{first:v.role.observed,closure:v.role.prior,deficit:v.role.proof.deficit,
      caution:'A measured loss under an imposed withdrawal. No protective choice justified here.'});
  for(const t of initiatives)attach('N3',t.origin.slice(3),'K/'+t.code,'NR',t.need,'pending',
    {origin:'supplied open question',outsideTransport:null});
  const material=original.student;
  return {original:digest(original),caseEvidence:digest(v),rows,initiatives,agreement:joined(),
    observed:{version:original.base,graph:material.graph,possibleImports:material.transferredFiles},
    status:{N2:rows.filter(t=>t.N2.length).length,
      N3:rows.filter(t=>t.N3.some(q=>q.level!=='NR')).length,
      untestedN2:rows.filter(t=>!t.N2.length).map(t=>t.id)}};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const v=inquiry();
  if(process.argv[2]==='--write'){assert(!existsSync(asset));save(asset,v)}
  assert.equal(digest(read(asset)),digest(v));
  console.log(digest(v),v.rows.length,v.status.N2,v.status.N3);
}
