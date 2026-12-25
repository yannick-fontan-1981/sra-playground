import assert from 'node:assert/strict';
import test from 'node:test';
import {observed,fit} from '../../scripts/unified/teach-restoration.mjs';
import {premises,remedies,validateRemedies} from '../../src/gsa/factors/preparations.mjs';

const frame=(a,b)=>'0'.repeat(18)+a+b+'0'.repeat(44);
const source={frame:frame('0','0'),w:8},ref={ref:'expected'};
const after={earned:0,frame:frame('3','0')};
const state=(frame,id='x')=>({frame,id,earned:0,state:'NOT_FINISHED'});
test('a response may undo its own preparation, and a prior victory censors the trial',()=>{
  const result=observed(source,ref,after,state(source.frame),1);
  assert(result.enabled&&!result.netEffect);
  const win=observed(source,ref,{...after,earned:1},null,1);
  assert(win.earlier&&win.enabled===undefined);
  const alternative=observed(source,ref,after,state(frame('3','2'),'expected'),1);
  assert(alternative.enabled&&alternative.netEffect&&alternative.equivalent);
  const terminal=observed(source,ref,after,{...state(after.frame),earned:1},1);
  assert(terminal.enabled&&terminal.netEffect&&terminal.credit);
});
const h=(d,k,from,to,ref)=>({w:8,h:8,ref,command:{d},changes:new Map([[k,[from,to]]]),tones:new Set([from,to])});
test('the same effects support another command and the most recent witness takes precedence',()=>{
  const history=[h(1,18,2,0,'a'),h(2,19,2,3,'b'),h(1,20,2,0,'c')];
  const scene={w:8,h:8,rows:Array.from({length:8},()=>Array(8).fill(2))};
  const mask=(x,k)=>!!(x.mask&(1<<premises.indexOf(k)));
  const [x]=remedies(history,{d:2},scene);
  assert.equal(x.ref,'c');
  assert(mask(x,'repeated')&&mask(x,'opposite')&&mask(x,'available'));
  assert.deepEqual(remedies(history,{d:3},scene),[]);
  assert.throws(()=>validateRemedies({enabled:{belief:1}}));
});
test('training labels of the held-out world affect only its assessment',()=>{
  const a={cases:[{rows:[{j:1,mask:0,enabled:true},{j:3,mask:8,enabled:false}]}]};
  const train=held=>fit({a,b:a,c:a,held},[{donors:['a','b','c'],test:['held']}])[0];
  const first=train(a),second=train({cases:[]});
  assert.equal(first.hash,second.hash);
  assert.equal(first.control,second.control);
  assert.notDeepEqual(first.scores,second.scores);
  assert.throws(()=>fit({a},[{donors:['a'],test:['a']}]));
});
