import {test} from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {References,palettes,nominate,mergeReferences,validReferences} from '../../src/gsa/factors/referents.mjs';
import {Diagnosis,indexes,spreadEvidence,narrow,nextQuestion} from '../../src/gsa/factors/diagnosis.mjs';
import {checkInferences} from '../../src/gsa/factors/inferences.mjs';
import {trainingPacket} from '../../scripts/unified/panel.mjs';
import {enrolledPolicy} from '../../scripts/unified/graduate-register.mjs';
import {verify} from '../../scripts/unified/teach-references.mjs';
import {read,evidence} from '../../scripts/unified/harness.mjs';

function scene(labels=[3,6,1],flip=false){
 const rows=Array.from({length:32},()=>Array(48).fill(0));
 for(const [i,c]of labels.entries()){
   const x=3+14*i;
   for(let j=0;j<5;j++)for(let k=0;k<5;k++){
     if(!j||!k||j===4||k===4)rows[j+1][x+k]=c;
     rows[j+1][x+k+6]=c;
   }
   for(let j=0;j<=10;j++){
     rows[16][x+j]=rows[26][x+j]=c;
     rows[16+j][x]=rows[16+j][x+10]=c;
   }
   for(const y of [18,23])for(const z of [x+2,x+7]){
     rows[y][z]=rows[y][z+1]=rows[y+1][z]=rows[y+1][z+1]=9;
   }
 }
 return scan(flip?rows[0].map((_,i)=>rows.map(row=>row[i])):rows);
}
test('independent diagrams teach a relative address and expose no coordinates',()=>{
 const a=scene(),marked=nominate(a,[10,3]);
 assert.equal(marked.hits,1);
 assert.equal(mergeReferences([marked]).hits,1);
 const memory=mergeReferences([marked,marked]);
 const probe=new References([memory]);
 for(const flip of [false,true]){
   const s=scene([11,8,7],flip);
   const candidates=indexes(s,probe);
   assert.equal(candidates.length,2);
   assert(candidates[0].advantage>0);
   assert(candidates[0].q.line.every(t=>t.rectangular));
   const agent=new Diagnosis(probe);
   const plan=agent.propose(s,[6],18);
   assert.deepEqual(plan.proof.partition.map(t=>t.length),[4,4,4]);
   assert.equal(plan.proof.gain,4);
   assert.equal(plan.terminal,false);
 }
 const neutral=new References([]);
 assert.equal(neutral.score(palettes(a)[0]).value,0);
 neutral.see(a,{d:6,p:[10,3]},true);
 assert(neutral.score(palettes(a).find(t=>t.line[0].rectangular)).local>0);
});
test('visible intervention, delayed spread, no response and partial spill are separate observations',()=>{
 const centres=[[0,0],[1,0],[2,0],[3,0]],q=[0,1],start=[[1,1,1,1]];
 const first=[[0,0,1,1]],all=[[0,0,0,0]],partial=[[0,0,1,0]];
 assert.deepEqual(spreadEvidence(centres,q,start,[start,first,all,start]),{first:1,peak:4,spread:true});
 assert.equal(spreadEvidence(centres,q,start,[first,start]).spread,false);
 assert.equal(spreadEvidence(centres,q,start,[first,partial,start]),undefined);
 assert.equal(spreadEvidence(centres,q,start,[start,all,start]),undefined);
 assert.equal(spreadEvidence(centres,q,start),undefined);
});
test('refinement is independent of belief and a singleton belief can still require finer address',()=>{
 const scopes=[[0,1],[2,3,4],[5,6,7]];
 assert.equal(nextQuestion([0,1,2,3,4,5,6,7],scopes).gain,3);
 assert.equal(nextQuestion([2],scopes).focus,true);
 assert.equal(nextQuestion([2],[[2],[3,4]]).focus,false);
 assert.equal(nextQuestion([2,5],[[2],[3,4]]),undefined);
 assert.equal(nextQuestion([2],[[2],[2,3]]),undefined);
 assert.deepEqual(narrow([0,3,5],scopes[1],true),{keep:[3],contradiction:false});
 assert.deepEqual(narrow([0,3,5],scopes[1],false),{keep:[0,5],contradiction:false});
 assert.equal(narrow([5],scopes[0],true).contradiction,true);
});
test('the complete teaching record is held out by kin and the new inference has its own withdrawal',async()=>{
 const bank=verify(read(evidence+'U161-references.json.gz'));
 assert.deepEqual(bank,read(evidence+'U161-inferences.json.gz'));
 const given=bank.folds[0].models.inferences[0];
 assert(validReferences(given));
 assert.throws(()=>checkInferences([{...given,total:0}]));
 assert.throws(()=>checkInferences([{...given,place:[1,2]}]));
 assert.throws(()=>checkInferences([{...given,features:given.features.map(()=>[4,3])}]));
 const code=bank.folds[0].test[0];
 const [full]=await trainingPacket('counted-factoredindication',code);
 const [cut]=await trainingPacket('counted-factoredneutralomitreferenceatindication',code);
 const [previous]=await trainingPacket('counted-factoredrelative',code);
 assert.deepEqual(full.inferences.filter(t=>t.op==='reference'),[given]);
 assert.deepEqual(cut,previous);
 assert.deepEqual(full,{...previous,inferences:[...previous.inferences,given]});
 const current={manifest:{policy:'counted-factoredindication',view:'native'}};
 assert.equal(enrolledPolicy([current]),current.manifest.policy);
 assert.equal(enrolledPolicy([{manifest:{...current.manifest,view:'shift'}}]),undefined);
});
test('a mistaken first intervention can reveal navigation, trigger recovery and reverse the roles locally',()=>{
 const s=scene(),a=new Diagnosis(new References([])),p=a.propose(s,[6],32);
 const q=a.index.q;
 assert.equal(p.proof.support,0);
 const rows=s.rows.map(row=>row.slice());
 for(let y=14;y<29;y++)rows[y].fill(0);
 // Three slim regions expose a proper sub-family of the original focus.
 // Supply two recipients per branch using a fresh six-point arrangement.
 a.index.points=[[4,17],[4,18],[7,17],[7,18],[10,17],[10,18],[18,18],[32,18]];
 a.belief=a.index.points.map((_,i)=>i);
 for(let i=0;i<3;i++)for(let d=0;d<=2;d++){
    rows[16][3+i*3+d]=rows[19][3+i*3+d]=q.colors[i];
    rows[17][3+i*3]=rows[17][5+i*3]=q.colors[i];
 }
 const n=scan(rows);
 const feedback=a.observe(s,n,p.command,false,p,[rows]);
 assert(feedback.refined);
 assert.equal(a.belief.length,8);
 assert.equal(a.recovery({canReset:false,left:12},{}),undefined);
 assert.equal(a.recovery({canReset:true,left:12},{}).host,'reset');
 a.boundary();a.restored();
 const retry=a.propose(s,[6],29);
 assert.notDeepEqual(retry.command,p.command);
 assert(retry.proof.roleEvidence>0);
});
test('the same band tolerates a displaced component midpoint when bounds still overlap',()=>{
 const s=scene(),prior=new References([nominate(s,[10,3])]);
 for(let offset of [3,17,31]){
    s.rows[6][offset]=s.rows[5][offset];
    s.rows[7][offset]=s.rows[5][offset];
 }
 const flipped=scan(s.rows.slice().reverse());
 const out=indexes(flipped,prior);
 assert(out.length);
 assert.equal(out[0].points.length,12);
});
