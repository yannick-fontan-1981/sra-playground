// Freeze a decision about whether to try and a separate decision
// about where to try before scoring them against remaining options.
import assert from 'node:assert/strict';
import {read,save,digest,evidence,sum} from './harness.mjs';
import {exclusions} from './partition.mjs';
import {split} from './separate-probe.mjs';
import {repertoire,answer,capable,proposeQuestions} from '../../src/gsa/factors/transfer-questions.mjs';
import {separateAt} from '../../src/gsa/factors/revise-purpose.mjs';

const start=()=>({n:0,yes:0,methods:{}});
function group(need){
  if(need==='credit'||need==='terminal')return need;
  if(/contact|front|ahead|margin/.test(need))return 'relation';
  if(/translated|command/.test(need))return 'mobility';
  if(/pigment|change|address|persists/.test(need))return 'appearance';
  return 'parts';
}
export function score(z,{gates,states},truth){
  z.n++;z.yes+=+(truth!==1);
  const old=gates.before?states.before.where:1,was=+!!(old&truth);
  for(const [g,allowed]of Object.entries(gates))for(const [r,s]of Object.entries(states)){
    // correct choice, correct rejection, gain, loss, ties shared fairly,
    // positive choices made, opportunity detected correctly
    const t=z.methods[g+'/'+r]??=[0,0,0,0,0,0,0];
    const y=allowed?s.where:1,good=+!!(y&truth);
    t[allowed?0:1]+=good;
    if(was!==good)t[good?2:3]++;
    if(!allowed)t[4]+=good;
    else if(s.tied.length===1)t[4]+=good;
    else t[4]+=s.tied.filter(a=>a&truth).length/s.tied.length;
    t[5]+=+allowed;t[6]+=+(allowed===(truth!==1));
  }
}
function exam(record,rows,choices,effects){
  for(const {moves,probes}of split(choices.length,true)){
    const {questions,expected}=proposeQuestions(rows,{moves,probes});
    for(const q of questions){
      if(q.immediate)continue;
      const cache=new Map();
      for(const name of ['decision','pair']){
        const j=q.indices[name],test=probes[j];
        if(!cache.has(j))cache.set(j,separateAt(q,expected[j],answer(effects[test])));
        const before=cache.get(j);
        const actual=capable(moves.map(i=>effects[i]),q.need);
        const channels=moves.map(i=>choices[i].channel===choices[test].channel);
        const cross=channels.every(Boolean)?'common':channels.some(Boolean)?'mixed':'different';
        const mode=actual===1?'none':actual===((1<<moves.length)-1)*2?'any':'some';
        const t=record[name];
        const fields=['all',group(q.need),mode,cross,before.unknown?'surprise':'known',
          before.gates.same===(actual!==1)?'same verdict':'different verdict'];
        for(const k of fields)score(t[k]??=start(),before,actual);
      }
    }
  }
}
function pool(rows){
  const r=start();
  for(const a of rows){
    r.n+=a.n;r.yes+=a.yes;
    for(const [k,v]of Object.entries(a.methods)){
      const s=r.methods[k]??=v.map(()=>0);
      for(const [j,t]of v.entries())s[j]+=t;
    }
  }
  for(const [k,x]of Object.entries(r.methods)){
    const d=rows.map(t=>t.methods[k][2]-t.methods[k][3]);
    const delta=sum(d),correct=x[0]+x[1];
    const avg=sum(rows,t=>(t.methods[k][0]+t.methods[k][1])/t.n)/rows.length;
    r.methods[k]={correct,action:x[0],absence:x[1],gain:x[2],loss:x[3],fair:x[4],
      attempts:x[5],applicable:x[6],worlds:rows.length,better:d.filter(t=>t>0).length,
      worse:d.filter(t=>t<0).length,withoutBest:delta-Math.max(...d,0),average:avg};
  }
  return r;
}
export function main(){
  const {summary:d,data}=read(evidence+'U526b-repertoire.json.gz'),prior=read(evidence+'U526c-decisions.json');
  const {identities}=read(evidence+'U28-bank.json.gz');
  assert.equal(digest(data),d.proof);assert.equal(prior.parent,d.proof);
  assert.equal(prior.exclusions,digest(identities));
  const records=[];
  for(const excluded of new Set(exclusions(identities).sets.values())){
    const train=data.filter(w=>!excluded.has(w.code)),test=data.filter(w=>excluded.has(w.code));
    const compare=repertoire(train.map(w=>w.items.map(({survey,effects})=>({survey,effects}))));
    for(const {code,items}of test){
      const r={code,pair:{},decision:{}};
      for(const {survey,effects}of items){
        const rows=compare(survey).map(t=>t.effects);
        if(rows.length>=2)exam(r,rows,survey.choices,effects);
      }
      records.push(r);
    }
  }
  const summary={parent:prior.proof,protocol:digest(read(evidence+'U532a-protocol.json')),proof:digest(records)};
  for(const type of ['pair','decision']){
    const keys=[...new Set(records.flatMap(w=>Object.keys(w[type])))];
    const p=summary[type]={};
    for(const k of keys)p[k]=pool(records.flatMap(w=>w[type][k]?[w[type][k]]:[]));
    const actual=p.all.methods,prev=prior.settings[24].half.all[type];
    for(const [name,key]of [['before','prior'],['permission','permission'],['residual','combined']]){
      const t=actual[name+'/'+name];
      assert.deepEqual([t.action,t.absence],prev.counts[key].slice(0,2));
    }
    console.log(type,p.all.n,p.all.yes);
    for(const gate of ['before','permission','pure','residual','beforeExistence','permissionExistence','pureExistence',
      'residualExistence','same','always']){
      const t=['before','permission','pure','residual'].map(k=>actual[gate+'/'+k]);
      console.log(gate,...t.map(x=>x.correct),t[0].action,t[0].absence,t[0].applicable);
    }
  }
  if(process.argv.includes('--save')){
    save(evidence+'U532b-scope.json.gz',{records,summary});
    save(evidence+'U532b-scope.json',summary);
  }
}
if(import.meta.main)main();
