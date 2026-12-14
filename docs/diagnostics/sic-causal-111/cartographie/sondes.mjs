// Run against an unmodified export of the pinned commit.
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const load=name=>import(pathToFileURL(resolve(process.argv[2],'src/sic',name+'.ts')));
const {discriminatingTests}=await load('coherence-probe');
const {independentPredictionSupport}=await load('independent-prediction');
const {reuseScope}=await load('functional-memory');
const {walking}=await load('contact-frontier-search');
const {composePlan}=await load('effect-composer');
const {rememberCommandReturn}=await load('observed-command-frontier');
const {weighUndo}=await load('inner-voice-undo');
const {decidePlanContinuation}=await load('plan-step');
const {planRoleOccupancy}=await load('role-occupancy-experiment');
const {review}=await load('inner-voice-common');
function check(id,actual,expected){assert.deepEqual(actual,expected); console.log(id,JSON.stringify(actual));}

const pair=(a,b)=>discriminatingTests(['probe'],[a,b].map((outcome,i)=>({model:'model'+i,outcome,action:'probe'})));
check('P01',[pair('stable','changed').length,pair('stable','stable').length],[1,0]);
const sample=(address,ref)=>({address,ref,expected:1,actual:1,hypotheses:['H']});
const votes=t=>independentPredictionSupport(['H'],[sample('a','r1'),t])[0].matches.length;
check('P05',[votes(sample('a','r2')),votes(sample('b','r1')),votes(sample('b','r2'))],[1,1,2]);
const question={key:'q',point:[3,4],projection:'same'};
const trial={question,owner:'writer',before:'b',after:'a',frame:'old',settled:true,frames:2,transient:false};
const usable=(patch,reader='other')=>!!reuseScope({tests:[{...trial,...patch}],frame:'other'},reader,question);
check('P07',[usable({}),usable({transient:true}),usable({},'writer'),usable({question:{...question,projection:'new'}})],[true,false,false,false]);
const board={width:4,height:1,floor:new Set([0,1,2,3]),motors:[{op:'go',delta:1}],pivotIndex:-1};
const path=(b,parts,denied=[])=>walking(b,0,parts,new Set(denied)).get(2)?.length??null;
check('P15',[path(board,[3]),path(board,[1]),path(board,[],['0/go']),path({...board,width:1,height:4,motors:[{op:'blue',delta:1}]},[3])],[2,null,null,2]);
function plan(type,breakAt){
  const v=x=>type===0?x:{count:x}, n=x=>type===0?x:x.count;
  const positive={relation:'nonnegative',holds:x=>n(x)>=0};
  const r=composePlan({initial:v(0),key:n,budget:{commands:3,states:10},goal:{relation:'two',holds:x=>n(x)===2},
    choices:x=>[{action:'step',after:v(n(x)+1),requires:[{relation:'enabled',holds:y=>n(y)!==breakAt}],
      maintains:[positive],during:[v(breakAt==='during'?-1:0)],ensures:[{relation:'after',holds:()=>breakAt!=='after'}]}]});
  return r?.effects.length??null;
}
check('P17',[plan(0),plan(1),plan(1,1),plan(1,'during'),plan(1,'after')],[2,2,null,null,null]);
const graph={};for(const to of ['B','C','B'])rememberCommandReturn(graph,'A',to,'test','ref-'+to);
check('P24',[graph.A.length,graph.A[0].destination],[1,null]);
const undo=(a,b,budget)=>weighUndo({wins:1,cost:a},{wins:1,cost:b},budget).undo;
check('P27',[undo(4,2,4),undo(3,2,4),undo(4,2,2)],[true,false,false]);
const keep=(matched,patch={})=>decidePlanContinuation({boundary:false,matched,sealRequested:false,hasNextStep:true,budgetReason:null,...patch}).continue;
check('P28',[keep(true),keep(false),keep(null),keep(true,{boundary:true}),keep(true,{budgetReason:'budget'})],[true,false,true,false,false]);
const motors=[{input:'a',dx:1,dy:0,ref:3},{input:'b',dx:-1,dy:0,ref:4}];
const test=planRoleOccupancy([0,0],[3,0],motors,p=>p[0]>=0&&p[0]<=4,2,new Set(),{input:'a',offset:[-1,0]});
check('P29',[test.occupied.map(m=>m.input),test.clear.map(m=>m.input)],[['a','a'],['a','b']]);
const verdict=(ok,tested,witness)=>review({premises:{ok},claims:[{id:'p',needs:['ok'],tested,witness}],goal:'p',boundary:true,handled:false}).verdicts.p;
check('P30',[verdict(true,true,true),verdict(true,true,false),verdict(false,true,false),verdict(true,false,false),verdict(true,true,null)],['confirmed','contradicted','suspended','not-tested','unknown']);
const {orderEffectOffers, recordEffectUsefulness, revisitedEffect}=await load('effect-usefulness');
const log={};
function record(reference,goal=false){
  recordEffectUsefulness(log,{reference,confirmed:true,satisfiesObligation:goal,before:'b',after:'b',outcome:'x'});
  const repeatedEffect=revisitedEffect(log,'b','x');
  return orderEffectOffers([{score:5,steps:[1],repeatedEffect},{score:2,steps:[1]}],()=>true)[0].score;
}
check('P31',[record('a'),record('a'),record('b',true),record('c')],[5,5,5,2]);
const {valueInformation}=await load('inner-voice-information');
const choose=(wins,cost)=>valueInformation(2,{wins:1,cost:4},{wins,cost}).decision;
check('P32',[choose(2,9),choose(1,3),choose(1,4),choose(0,1),choose(3,2)],['invest','invest','common','common','unknown']);
