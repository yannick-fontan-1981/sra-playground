import test from 'node:test';
import assert from 'node:assert/strict';
import {layout,transpose} from '../../scripts/unified/column-worlds.mjs';
import {domain,project,methods} from '../../scripts/unified/column-projection.mjs';
import {breadth,validate,examiner} from '../../scripts/unified/column-judge.mjs';
import {geometry,advance} from '../../src/gsa/knowledge/common/surface-facts.mjs';
import {policies} from '../../scripts/unified/secondary-projects.mjs';

// Only development material. The held-out layout family is not generated.
const open=['alcove','divider','pinched'];
test('the partial realizer is the one used in the development study',()=>{
  for(const [arm,flags]of Object.entries(methods))
    if(arm!=='destination')assert.deepEqual(flags,policies[arm].surface);
});
test('choice of law or bypass does not relocate stock or actor',()=>{
  for(const f of open){
    const [a,b,c]=['linked','reversed','bypass'].map(v=>layout(33,f,3,v));
    assert.deepEqual(a.initial,b.initial);
    assert.deepEqual(a.initial,c.initial);
    assert.deepEqual(a.blocked,b.blocked);
    assert.notDeepEqual(a.blocked,c.blocked);
    assert.deepEqual(a.lamps,c.lamps);
    assert.notDeepEqual(b.lamps,c.lamps);
    assert.deepEqual(transpose(transpose(a)),a);
  }
});
test('two independent physics implementations agree from open starts',()=>{
  let edges=0,failures=0;
  for(const f of open)for(const v of ['linked','bypass','reversed']){
    const a=layout(37,f,3,v);
    for(const world of [a,transpose(a)]){
      const x=domain(world),g=geometry(x),check=examiner(world);
      const work=[x.state],visited=new Set();
      for(const state of work){
        if(work.length>=120)break;
        for(let d=1;d<=4;d++){
          const next=advance(g,state,d,[x.laws[0][0]]);
          const plain=check({agent:state.agents[0],cargo:state.crates},d);
          assert.deepEqual(next&&{agent:next.agents[0],cargo:next.crates},plain);
          edges++;
          if(!next){failures++;continue}
          const key=[...next.agents,...next.crates].join('/');
          if(!visited.has(key)){visited.add(key);work.push(next)}
        }
      }
    }
  }
  assert(edges>2000&&failures>100);
});
test('validate projections, including an incomplete experiment and a bypass',()=>{
  const a=layout(33,'alcove',3);
  const trace=project(domain(a),methods.model).trace;
  assert(validate(a,trace));
  assert(!validate(a,trace.slice(0,-1)));
  assert.throws(()=>validate(a,[{...trace[0],agent:-1}]));
  const b=layout(33,'alcove',3,'reversed');
  assert(!validate(b,project(domain(b),methods.model).trace));
  const c=layout(33,'alcove',3,'bypass');
  const p=project(domain(c),methods.model);
  assert.equal(p.uses,null);
  assert(validate(c,p.trace));
  assert.equal(breadth(c,1,96).status,'open');
  assert.equal(breadth(c,3200,96).status,'won');
});
test('a projection from a remote cause must be valid up to the destination',()=>{
  const world=layout(7,'divider',4);
  const p=project(domain(world),methods.model);
  assert.equal(p.uses,'remote');
  assert(validate(world,p.trace));
  const ref=breadth(world,4000,90);
  assert(ref.status==='open'||ref.steps<=p.trace.length);
});