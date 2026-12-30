import assert from 'node:assert/strict';
import {digest,evidence,read,save,sum} from './harness.mjs';
import {exclusions} from './partition.mjs';
import {classify,accurate} from './interference.mjs';
import {compare,include,summaryOf} from './predict-order.mjs';
import {assessOrders} from '../../src/gsa/factors/order-contrast.mjs';

export function comparative(a,b,mode){
  if(!['activity','extent','placement','combined'].includes(mode))throw Error('Unknown reading');
  const terms=[];
  function diff(k,v,w){if(v!==w)terms.push([k,v>w?1:-1])}
  if(mode!=='placement'){
    for(const k of ['active','later']){
      diff(k+'Visible',Number(a[k]>0),Number(b[k]>0));
      if(mode!=='activity')diff(k,a[k],b[k]);
    }
  }
  if(mode==='placement'||mode==='combined'){
    diff('explained',Number(accurate(a)),Number(accurate(b)));
    for(const k of ['plain','guarded','exchange','untouched','remote','erased','redirected','invited','protected','changedAfter']){
      diff(k+'Present',Number(a[k]>0),Number(b[k]>0));diff(k,a[k],b[k]);
    }
  }
  return terms;
}
function aggregate(items){
  const selected=items.filter(x=>x.required),others=items.filter(x=>!x.required);
  const values=rows=>{
    const count=f=>rows.filter(f).length;
    const counts=Object.fromEntries(Object.keys(items[0].properties).map(k=>[k,count(t=>t.properties[k])]));
    const worlds=Object.fromEntries(Object.keys(counts).map(k=>[k,new Set(rows.filter(t=>t.properties[k]).map(t=>t.code)).size]));
    return {n:rows.length,...counts,firstOnly:count(t=>t.properties.requiredChange&&!t.properties.reverseChange),
      reverseOnly:count(t=>t.properties.reverseChange&&!t.properties.requiredChange),
      distinctButSimple:count(t=>t.properties.different&&t.properties.simple),
      distinctButPrecedence:count(t=>t.properties.different&&t.properties.precedence),
      sameButExcess:count(t=>!t.properties.different&&t.properties.beyond),worlds};
  };
  return {all:values(items),required:values(selected),bothOrders:values(others)};
}
export function main(){
  const p=read(evidence+'U509a-protocol.json'),a=read(evidence+'U496b-readings.json.gz');
  const b=read(evidence+'U493c-adjacent.json.gz'),d=read(evidence+'U509b-effects.json.gz');
  const prior=read(evidence+'U496a-protocol.json');
  assert.equal(digest(d.data),d.summary.proof);assert.equal(digest(p),d.summary.protocol);
  assert.deepEqual(d.summary.parents.slice(0,2),[digest(a.records),digest(b.all)]);
  const {sets}=exclusions(read(evidence+'U28-bank.json.gz').identities);
  const data=include(a.records,b.all).map(w=>{
    const ref=d.data.find(t=>t.code===w.code);
    const examples=w.examples.flatMap(r=>{
      const t=ref.items.find(t=>t.i===r.i);if(!t?.contrast)return [];
      return [{...r,contrast:t.contrast,properties:classify(t.contrast),code:w.code}];
    });
    return {code:w.code,examples};
  });
  const all=data.flatMap(w=>w.examples);
  const records={},metrics={};
  for(const group of ['eligible','active']){
    const keep=t=>group==='eligible'||t.properties.both;
    metrics[group]=aggregate(all.filter(keep));
    for(const mode of ['activity','extent','placement','combined']){
      const base=data.map(w=>{
        const examples=w.examples.filter(keep).map(t=>{
          // Only the examiner uses the orientation of the demonstration.
          const {left,right}=t.contrast;
          const [u,v]=t.sign===1?[left,right]:[right,left];
          const terms=comparative(u,v,mode);
          assert.deepEqual(terms,comparative(v,u,mode).map(([k,x])=>[k,-x]));
          const contrast={history:[],now:[],possible:[],effect:terms};
          return {sign:t.sign,required:t.required,i:t.i,record:{kind:t.record.kind,
            contrast,projected:2,changed:!!terms.length}};
        });
        return {code:w.code,examples,weights:assessOrders(examples)};
      });
      const results=compare(base,sets,prior);
      const z=summaryOf(results);
      const stats=z.all.table.effect;assert.equal(z.all.required,metrics[group].required.n);
      records[group+'/'+mode]=results;
      metrics[group][mode]={...stats,worlds:z.worlds.effect};
    }
  }
  const rows=all.filter(t=>t.required);
  const catalogue=new Map();
  for(const t of rows)for(const [key,n]of Object.entries(t.contrast.patterns)){
    const v=catalogue.get(key)??{n:0,cells:0};
    v.n++;v.cells+=n;catalogue.set(key,v);
  }
  const summary={protocol:digest(p),parent:d.summary.proof,proof:digest(records),metrics,
    patterns:Object.fromEntries([...catalogue].sort(([a],[b])=>a.localeCompare(b)))};
  if(process.argv.includes('--save')){
    save(evidence+'U509c-interference.json.gz',{summary,records});
    save(evidence+'U509c-interference.json',summary);
  }
  console.log(JSON.stringify(['eligible','active'].map(k=>[metrics[k].required.n,metrics[k].required.newSite,
    ...['activity','extent','placement','combined'].map(m=>metrics[k][m].points)])));
}
if(import.meta.main)main();
