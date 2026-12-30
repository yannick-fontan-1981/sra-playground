import test from 'node:test';
import assert from 'node:assert/strict';
import {tokens} from '../../src/gsa/factors/effect-criteria.mjs';
import {profileRules,response,decisions,actionRoles,timing,situation,preparation,progress,changes} from '../../src/gsa/factors/criterion-profiles.mjs';
const f=(...attributes)=>new Set(attributes);
const item=(...role)=>({role,delta:[],relation:[]});
const world=(...local)=>({local,trend:[],balance:[]});
const row=(r,n)=>({desc:item(r),choices:[item('other'),item('marked')],index:r==='marked'?1:0,measured:world(n)});
const options=[tokens(item('other')),tokens(item('marked'))];
const episode=[row('marked','closed'),row('marked','open')];

test('When to act and which command to use require different evidence',()=>{
  const r=actionRoles([episode]),t=timing([episode]);
  assert.equal(decisions(r,t,options,situation(world('closed'))).possible,undefined);
  assert.equal(decisions(r,t,options,situation(world('open'))).certain,1);
  assert.equal(timing([episode],{state:false}).log.ambiguous,true);
  assert.equal(decisions(r,t,[options[1],options[1]],situation(world('open'))).certain,undefined);
});

test('Equivalent descriptions yield one witness, not false unanimity in another context',()=>{
  const a=profileRules([f('t','u')],[f('v')]);
  assert.equal(a.aliases.length,1);
  assert.equal(a.aliases[0].length,3);
  const q=response(a,f('v','t'));
  assert(q.possible&&!q.unanimous);
  assert.equal(q.support,1/3);
  assert(response(a,f('u','t')).unanimous);
});

test('An absence can separate two readings without interpreting invisibility as physical absence',()=>{
  const a=profileRules([f('x')],[f('x','y')]);
  assert.deepEqual(a.aliases,[[{key:'y',value:false}]]);
  assert(profileRules([f('x')],[f('x','y')],{negative:false}).log.ambiguous);
  assert.equal(response(a,undefined),undefined);
  assert.equal(response(a,f('x','y')).possible,false);
});

test('Every reported criterion covers each negative contrast. Removing one selected class loses coverage',()=>{
  const p=[f('a','b','c','d'),f('b','c','a','d','z')];
  const n=[f('b','c'),f('a','d'),f('b','d'),f('a','c')];
  const m=profileRules(p,n);
  assert(m.rules.length);
  for(const a of p)assert(response(m,a).unanimous);
  for(const a of n)assert(!response(m,a).possible);
  for(const rule of m.rules)for(const x of rule){
    const other={...m,rules:[rule.filter(i=>i!==x)]};
    assert(n.some(a=>response(other,a).possible));
  }
});

test('Open questions, missing predictions and bounded memory',()=>{
  const m=profileRules([f('x')],[new Set(Array.from({length:2050},(_,i)=>i))]);
  assert(m.log.cut);
  assert.equal(response(m,f('x')),undefined);
  assert.deepEqual(decisions(m,undefined,options),{possible:undefined,certain:undefined,
    majority:undefined,supported:0,complete:0});
});

test('A witnessed change is stronger than simply reaching a later observation',()=>{
  const before=situation(world('closed','still')),middle=situation(world('closed','late'));
  const after=situation(world('open','still'));
  const phase=preparation([episode]);
  assert.deepEqual(changes(after,before),f('local/open'));
  assert(!progress(phase,before,middle));
  assert(progress(phase,before,after));
  assert(!progress(phase,after,after));
  assert(!progress(preparation([[episode[1]]]),before,after));
});

test('Static membership is ineligible as evidence for the relative clock',()=>{
  const fresh=timing([episode],{negative:false,relative:true});
  const initial=situation(world('closed'));
  const final=situation(world('open'));
  assert.equal(decisions(actionRoles([episode]),fresh,options,changes(final,initial)).certain,1);
  assert.equal(decisions(actionRoles([episode]),fresh,options,changes(final,final)).certain,undefined);
  const clipped=episode.slice();
  clipped.origin=row('marked','open');
  assert.equal(timing([clipped],{negative:false,relative:true}).log.ambiguous,true);
});
