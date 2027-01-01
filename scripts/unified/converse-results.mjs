import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import * as campaign from './converse-study.mjs';
import {analyse as economics,options as prior} from './price-results.mjs';
import {main} from './correspondence-reserve.mjs';
import {issue} from './exposed-matrix.mjs';
import {digest} from './harness.mjs';

const agree=(a,b)=>digest([a])===digest([b]);
const sets={priced:['previous','ask','act','model'],paid:['full','fullAsk','fullAct','fullBoth']};
export function contrast(x,y){
  assert.equal(x.initial,y.initial);
  let ask,change,restriction,ground=0,same=0;
  for(let i=0;i<Math.min(x.detail.length,y.detail.length);i++){
    const a=x.detail[i],b=y.detail[i],u=x.work[i],v=y.work[i];
    if(!ask&&!agree(a.hypothesis?.question,b.hypothesis?.question))ask=i+1;
    if(!restriction&&u.retained!==v.retained)restriction=i+1;
    if(u.grounding&&v.grounding){
      ground++;
      if(agree(u.grounding,v.grounding))same++;
    }
    if(a.d===b.d)continue;
    change={at:i+1,left:a.d??null,right:b.d??null,
      selection:u.purpose==='selection'&&v.purpose==='selection',
      sameGround:!!u.grounding&&agree(u.grounding,v.grounding),
      sameCost:agree([u.branches,u.spent],[v.branches,v.spent])};
    break;
  }
  return {ask:ask??null,restriction:restriction??null,change:change??null,ground,same};
}
const count=(xs,fn)=>xs.filter(fn).length;
const sum=(xs,fn)=>xs.reduce((s,r)=>s+fn(r),0);
export function crossed(xs,keys){
  const cells={},switches={};
  const [base,a,b,both]=keys;
  for(const t of xs){
    const mask=keys.map(k=>Number(t.pair.every(r=>r[k].credit))).join('');
    (cells[mask]??=[]).push([t.i,t.control]);
  }
  for(const [k,h]of [[a,base],[b,base],[both,base],[both,a],[both,b]]){
    const changes=xs.flatMap(t=>t.pair.map((r,view)=>({i:t.i,control:t.control,view,...contrast(r[k],r[h])})));
    const moved=changes.filter(t=>t.change);
    switches[k+'/'+h]={compared:changes.length,questions:count(changes,t=>t.ask),
      restrictions:count(changes,t=>t.restriction),moves:moved.length,
      atSelection:count(moved,t=>t.change.selection),ground:sum(changes,t=>t.ground),
      equal:sum(changes,t=>t.same),equalFirst:count(moved,t=>t.change.sameGround),
      equalTotal:count(moved,t=>t.change.sameCost),changes:changes.filter(t=>t.ask||t.restriction||t.change)};
  }
  const score=keys.map(k=>count(xs,t=>t.pair.every(r=>r[k].credit)));
  const [v,p,q,t]=score;
  return {keys,score,cells,interaction:t-p-q+v,switches};
}
export function analyse(groups,db){
  for(const g of groups)for(const r of g.pair)for(const a of db.names){
    const t=r[a];
    assert.equal(t.work.length,t.detail.length);
    for(const [key,n]of Object.entries(t.spent))assert.equal(n,sum(t.work,x=>x.spent[key]));
    assert.equal(t.branches,Math.max(0,...t.work.map(x=>x.branches)));
  }
  const selected=groups.filter(t=>!['rival','composed'].includes(t.family)&&main.includes(t.control));
  return {...economics(groups,db),priced:crossed(selected,sets.priced),paid:crossed(selected,sets.paid)};
}
export const options={campaign,analyse,source:'4505bd960b0e39a573ef38e389001534befc2568',
  reference:prior.asset,retained:{previous:'model',model:'relaxed'},
  asset:'docs/unified/evidence/U829b-converse.json.gz'};
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  issue(options,process.argv[2],process.argv[3]);