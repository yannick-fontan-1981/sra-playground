import test from 'node:test';
import assert from 'node:assert/strict';
import {scan,key} from '../../src/gsa/factors/scene.mjs';
import {arena,field} from '../../src/gsa/factors/arena.mjs';
import {tally} from '../../src/gsa/factors/readouts.mjs';
import {continueFrom} from '../../src/gsa/factors/survival.mjs';
import {read,evidence,digest} from '../../scripts/unified/harness.mjs';

function example(){
 const rows=Array.from({length:33},()=>Array(36).fill(2));
 for(let j=24;j<33;j++)rows[j].fill(6);
 for(const [x,y,rim,ink] of [[9,9,4,7],[12,9,9,9],[6,3,8,8],[24,18,8,8]]){
   for(let k=0;k<3;k++)for(let m=0;m<3;m++)rows[y+k][x+m]=k===1&&m===1?ink:rim;
 }
 for(let i=0;i<4;i++)rows[30][3+2*i]=11;
 for(let i=0;i<2;i++){
   rows[26][2+3*i]=7;rows[26][3+3*i]=7;rows[27][2+3*i]=7;
 }
 rows[26][20]=7;rows[27][20]=4;
 rows[25][20]=rows[28][20]=10;
 rows[26][22]=rows[27][22]=9;
 return rows;
}
test('the same miniature is found after exchanging axes, rescaling and recolouring',()=>{
 const a=example();
 const doubled=a.flatMap(row=>[row,row]).map(row=>row.flatMap(t=>[t,t]));
 const transpose=doubled[0].map((_,x)=>doubled.map(r=>15-r[x]));
 for(const r of [a,transpose]){
   const s=scan(r),g=arena(s);
   assert(g);
   const v=field(g,s);
   assert.equal(v.peers.length,1);
   assert.equal(v.time.left,4);
   assert.equal(v.stock.left,2);
   assert.deepEqual(v.self,[3,3]);
   const options=()=>continueFrom(g,v,1,new Set(),new Map()).choices;
   assert(options().some(t=>t.contact));
   g.hidden=new Set([key(v.peers[0].p)]);
   assert.ok(options().length&&!options().some(t=>t.contact));
   assert(continueFrom(g,v,1,new Set(),new Map(),{noTraceMemory:true}).choices.some(t=>t.contact));
 }
 const time=arena(scan(a)).time;
 a[30][5]=1;
 assert.equal(tally(time,a),undefined);
 a[30][3]=1;
 assert.deepEqual(tally(time,a),{size:4,left:2,used:2,replacement:1,from:1});
});

const count=(xs,pred)=>xs.filter(pred).length;
test('unchanged decisions, depletion and lost opportunities can be distinguished on film',()=>{
 const {questions,rows,proof}=read(evidence+'U149d-endurance.json.gz');
 assert.equal(digest([rows,questions]),proof);
 assert.equal(questions.length,73);
 const directions=rows.filter(t=>t.receipt);
 assert.equal(directions.length,167);
 assert(directions.every(t=>t.same));
 assert.equal(count(directions,t=>t.receipt.accepted),87);
 assert.equal(count(directions,t=>t.receipt.action.spent),24);
 assert.equal(count(directions,t=>t.before===t.after&&t.receipt.action.spent),4);
 assert.equal(count(directions,t=>t.receipt.action.modes.length&&!t.receipt.action.lost),6);
 assert.equal(count(directions,t=>t.receipt.elapsed>1),5);
 const trials=questions.flatMap(t=>t.trials);
 assert.equal(trials.length,292);
 assert.equal(count(trials,t=>t.result==='depleted'),46);
 assert.equal(count(trials,t=>t.terminal),11);
 assert.equal(count(trials,t=>t.result==='progress'),118);
 assert.equal(count(trials,t=>t.result==='unproductive'),117);
 for(const q of questions){
   assert.equal(new Set(q.trials.map(t=>t.d)).size,4);
   for(const t of q.trials){
     if(t.result==='progress'||t.terminal)assert.equal(t.action.progress,t.delta);
     if(t.result==='progress')assert.equal(t.last,t.action.last);
     if(t.result==='depleted')assert(t.action.spent&&t.action.returned);
     if(t.hidden)assert.equal(t.result,'unproductive');
     if(t.support==='peer')assert.equal(t.hidden,t.result==='unproductive');
     if(['wall','trace','margin'].includes(t.support))assert.equal(t.result,'unproductive');
   }
 }
 assert.equal(count(trials,t=>t.hidden&&t.support==='peer'),2);
 assert.equal(count(questions,t=>t.trials.every(q=>q.result==='unproductive')),2);
});
test('budget management and threat forecasts are separate interventions',()=>{
 const {arms}=read(evidence+'U149d-endurance-controls.json.gz');
 assert.deepEqual(arms.map(t=>t.won),[2,4,2,6,6]);
 assert.deepEqual(arms.map(t=>t.actions),[51,59,49,49,71]);
 for(const arm of arms){
   assert.equal(digest(arm.rows),arm.proof);
   assert.equal(arm.rows.filter(t=>t.credit).length,arm.won);
   for(const [i,t]of arm.rows.entries())if(i)assert.equal(t.before,arm.rows[i-1].after);
 }
 assert.equal(count(arms[3].rows,t=>t.d==='undo'),2);
 assert.equal(count(arms[3].rows,t=>t.receipt?.action.spent),0);
});
