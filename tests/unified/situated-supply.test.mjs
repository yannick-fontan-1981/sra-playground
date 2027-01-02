import {test} from 'node:test';
import assert from 'node:assert/strict';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {needs,retrieve,profiles} from '../../src/gsa/knowledge/common/situated-profiles.mjs';
import {affected,evidenceView} from '../../src/gsa/knowledge/common/situated-evidence.mjs';
import {supportDomain} from '../../src/gsa/knowledge/common/situated-supply.mjs';
import {episode,proofs,signs,fieldCases,possibleCases} from '../../scripts/unified/relational/situation-cases.mjs';

const account=(opts={},left={})=>measure({...initialEffort(),...left},opts);
const check=(x,o={})=>supportDomain(x,account(o),o);
test('search by desired effect, output, objection, unknown premise',()=>{
  const context=Object.fromEntries(profiles.flatMap(t=>t.assumptions.map(k=>[k,'established'])));
  const lookup=v=>retrieve(v,context,account()).inquiry.supported;
  assert.equal(lookup({need:needs.available}).length,3);
  assert.deepEqual(lookup({ability:'binding'}).map(v=>v.consumer).sort(),['compatible-resources','independent-support']);
  assert.deepEqual(lookup({risk:'dependent-reports'}).map(v=>v.producer).sort(),['independent-support','lineage']);
  const uncertain=retrieve({need:needs.available},{...context,'role-relation':'unknown'},account());
  assert.deepEqual(uncertain.inquiry.supported.map(v=>v.producer),['presence']);
  assert(Object.isFrozen(profiles[0].circumstances.roles));
});
test('a relation is scoped and may have independent support and objection',()=>{
  const x=episode(273),f=x.facts[0];
  x.facts.push({...f},{...f,origin:'second',positive:false},{...f,positive:false,seen:2,recheck:2});
  const view=evidenceView(x,account()),v=view.read(f);
  assert.equal(v.state,'contested');
  assert.equal(v.pro.length,2);
  assert.equal(v.con.length,1);
  assert.equal(v.origins.length,2);
  assert.equal(view.invalid.length,1);
  assert.equal(view.read({...f,args:{...f.args,site:'another'}}).state,'unknown');
  assert.equal(view.read({...f,until:4}).state,'unknown');
});
test('a revised premise touches its dependents within their scope and dates only',()=>{
  const f=episode(273).facts[0];
  const p={depends:[f],id:'before',scope:1,recheck:4};
  const results=affected([f],[p,{...p,id:'other',scope:2},
    {...p,id:'different',depends:[{...f,from:4,until:6}]},
    {...p,id:'late',scope:3,recheck:0}],1,account());
  assert.deepEqual(results.review,['before','late']);
  assert.deepEqual(results.retained,['other','different']);
  assert.equal(affected([f],[p],1,account({},{edges:1})).complete,false);
});
test('absence, coarse view, expiry, rival, projection and actual recovery differ',()=>{
  for(const {frame,expected}of signs())assert.equal(check(frame).status,expected);
  const scene=signs().find(t=>t.version==='counterfactual').frame;
  const v=check(scene,{within:'prior'});
  assert.deepEqual([v.status,v.basis],['compatible','model']);
  assert.equal(check(scene).status,'incomplete');
});
test('independent citations and use of one source at different dates',()=>{
  for(const {frame,expected} of proofs())assert.equal(check(frame).status,expected);
  assert.equal(proofs().filter(t=>check(t.frame,{withoutOrigins:true}).status!==t.expected).length,5);
});
test('rights, alternatives and a contact side remain conjunctive',()=>{
  const x=episode(273);
  x.roles[0].requires.push(['from-west','from-east']);
  assert.equal(check(x).status,'incomplete');
  x.facts.push({...x.facts[0],predicate:'from-east'});
  assert.equal(check(x).status,'compatible');
  x.roles[0].excluded=['x'];
  assert.equal(check(x).status,'insufficient');
  delete x.roles[0].excluded;
  x.roles[0].holder='y';
  assert.equal(check(x).status,'insufficient');
});
test('one persisting bearer must serve across the two windows',()=>{
  // A takes X; B could take Y. After A expires, C needs Y and B
  // could take X. Both individual checks pass, though B cannot switch.
  const x=episode(1+8+16+128,2),r=check(x);
  assert.deepEqual([r.status,r.cause],['insufficient','continuity']);
  assert.equal(check(episode(1+8+16+128,1)).status,'compatible');
});
test('exhaustiveness for fixed incidence, reuse and overlap',()=>{
  for(const x of fieldCases()){
    const r=check(x.frame);
    assert.equal(r.status,x.expected);
    assert.equal(check(x.renamed,{direct:true}).status,r.status);
  }
});
test('an unknown incidence can matter, be unnecessary or leave a shortage',()=>{
  const hits={};
  for(const x of possibleCases()){
    const r=check(x.frame);
    assert.equal(r.status,x.expected);
    hits[r.status]=(hits[r.status]??0)+1;
  }
  assert.deepEqual(hits,{insufficient:2187,incomplete:1458,compatible:3267});
});
test('retreat on absent coverage, missing calculation or resources',()=>{
  const x=episode(273);
  assert.equal(check({...x,complete:false}).cause,'open-domain');
  assert.equal(check(x,{withdraw:['reasoning.constraints.hall']}).cause,'missing-calculation');
  assert.equal(supportDomain(x,account({},{edges:10})).status,'unresolved');
  const s=account({},{tests:0});
  assert.equal(supportDomain(x,s).status,'unresolved');
  const m=account(),r=supportDomain(x,m);
  assert.equal(r.status,'compatible');
  assert.deepEqual(m.report().calls.flatMap(v=>v.used),['reasoning.constraints.hall']);
  assert.throws(()=>check({...x,stock:[...x.stock,x.stock[0]]}));
});
