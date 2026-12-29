import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,evidence,save,digest} from './harness.mjs';
import {collect,image,forGroup} from './arrival-views.mjs';
import {approved} from './semantic-choice-audit.mjs';
import {MotionView} from '../../src/gsa/factors/motion-view.mjs';
import {movingDestinations,orderedDestinations} from '../../src/gsa/factors/moving-destinations.mjs';

export function firstProjection(record){
  const {code,observation:seq}=record;
  const roles=forGroup('U141-inferences',code).inferences.find(t=>t.op==='relative').roles;
  const prior={receiving:forGroup('U396b-rules',code),destinations:forGroup('U397c-rules',code)};
  const sensor=new MotionView();
  sensor.eligible(seq[0].menu);
  let s=image(seq[0]);
  for(let i=0;i<seq.length-1;i++){
    const c=seq[i];
    if(typeof c.d==='string'){
      sensor.boundary();sensor.eligible(seq[i+1].menu);s=image(seq[i+1]);continue;
    }
    const n=image(seq[i+1]);
    const result=sensor.recover(s,n,{d:c.d},roles,undefined,(view,menu)=>{
      const rows=movingDestinations(view,menu,prior);
      if(rows.length)return {m:view.m,actor:view.active,rows,step:i+1};
    });
    if(result)return result;
    s=n;
  }
}
const modes=['all','mark','single','accessible'];
const comparisons=['mark','position','parts','before','combined','common','proximity','edge','shape'];
const tally=()=>({all:0,comparable:0,unavailable:0,top:0,unique:0,share:0,three:0,first:0,strict:0,wrong:0});
function grade(summary,correct,rows){
  for(const mode of modes)for(const test of comparisons){
    const r=summary[mode+'-'+test]??=tally();
    const choices=orderedDestinations(rows,test,mode);
    r.all++;
    if(!choices.length)continue;
    const score=choices[0][test];
    const head=choices.filter(q=>Math.abs(q[test]-score)<1e-9);
    const first=head.length===1&&head[0].t===correct;
    r.first+=+(head.length===1);
    r.strict+=+(first&&score>.5);r.wrong+=+(head.length===1&&!first&&score>.5);
    r.comparable++;
    if(!choices.some(q=>q.t===correct)){r.unavailable++;continue}
    const right=choices.find(q=>q.t===correct)[test];
    const others=choices.filter(q=>q[test]-right>1e-9);
    const equal=choices.filter(q=>Math.abs(q[test]-right)<1e-9);
    r.three+=Math.min(1,Math.max(0,3-others.length)/equal.length);
    if(!others.length){r.top++;r.share+=1/equal.length;r.unique+=+first}
  }
}
export function rate(packet){
  const earlier=read(evidence+'U402a-views.json');
  assert.equal(packet.hash,digest(packet.rows));assert.equal(earlier.source,packet.hash);
  const scores={all:{},prior:{},gap:{}},totals={queried:0,projected:0,chart:0,available:0},data=[];
  for(const [i,row]of packet.rows.entries()){
    totals.queried++;
    const answer=firstProjection(row);
    const original=earlier.rows[i].initial;
    const summary=scores[original==='target'?'prior':'gap'];
    if(!answer){data.push({code:row.code,original});continue}
    totals.projected++;
    const {m,rows,step}=answer,ref=row.reference;
    const same=m.stride===ref.pitch&&String(m.phase)===String(ref.phase);
    totals.chart+=+same;
    const target=same&&m.hit(ref.finish);
    totals.available+=+rows.some(q=>q.t===target);
    grade(scores.all,target,rows);grade(summary,target,rows);
    const primary=orderedDestinations(rows),at=primary.findIndex(q=>q.t===target);
    data.push({code:row.code,original,step,same,choices:rows.length,rank:at<0?null:at+1,
      first:primary[0].combined,correct:at>=0?primary[at].combined:null});
  }
  return {scope:'Only admitted demonstrations. The first displacement-confirmed projection is frozen before looking up the retrospective spatial witness. The predicted target is not labelled as causal. Correct target location, unique rank, fractional ties and above-neutral precision are distinct outcomes.',
    source:packet.hash,totals,scores,data};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const packet=process.argv[3]?read(process.argv[3]):collect(approved());
  const report=rate(packet);save(process.argv[2],report);
  console.log(JSON.stringify(report.totals));
  for(const mode of modes)for(const n of ['combined','common','proximity']){
    const entry=mode+'-'+n;
    const compact=({all,top,unique,share,three,strict,wrong})=>[all,top,unique,+share.toFixed(2),+three.toFixed(2),strict,wrong].join('/');
    console.log(entry,compact(report.scores.gap[entry]),compact(report.scores.prior[entry]));
  }
}
