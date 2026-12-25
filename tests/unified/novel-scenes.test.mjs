import test from 'node:test';
import assert from 'node:assert/strict';
import {chance,design,dynamics,displays,menus,world} from '../../scripts/unified/novel-scenes.mjs';
import {prepare,solve,replay} from '../../scripts/unified/novel-evaluation.mjs';

test('different hidden responses share opening and actual minimum distance',()=>{
  for(const seed of [3,15,183]){
    const trial=design(seed);
    assert.deepEqual(design(seed),trial);
    assert(trial.distance>=3&&trial.distance<=7);
    for(const display of displays)for(const menu of menus){
      const images=dynamics.map(d=>world(trial,d,display,menu).observe());
      assert.deepEqual(images[0],images[1]);
      assert.deepEqual(images[0],images[2]);
    }
    for(const law of dynamics){
      // Independent calculation in coordinates of the three tokens.
      const occupied=cells=>[cells.indexOf(1),cells.lastIndexOf(1),cells.indexOf(2)];
      const match=occupied(trial.target).join(',');
      const rules=trial.laws[law];
      let states=[occupied(trial.start)];
      for(let i=0;i<=trial.distance;i++){
        assert.equal(states.some(t=>t.join(',')===match),i===trial.distance);
        const values=new Map();
        for(const [x,y,z] of states)for(const m of rules[i%rules.length]){
          const state=[Math.min(m[x],m[y]),Math.max(m[x],m[y]),m[z]];
          values.set(state.join(','),state);
        }
        states=[...values.values()];
      }
      assert(chance(trial,law)>0&&chance(trial,law)<1);
    }
    assert.equal(chance(trial,'scrambled'),chance(trial,'alternating'));
  }
});

test('undo and reset restore the response to a command as well as the visible arrangement',()=>{
  for(const menu of menus){
    const t=design(0),host=world(t,'alternating','outline',menu),s=host.observe();
    const action=i=>menu==='points'?{d:6,point:t.buttons[i]}:{d:i+1};
    const a=host.send(action(1)),b=host.send(action(2));
    assert.deepEqual(host.send({d:'undo'}).rows,a.rows);
    assert.deepEqual(host.send(action(2)).rows,b.rows);
    assert.deepEqual(host.send({d:'reset'}).rows,s.rows);
    assert.deepEqual(host.send(action(1)),{...a,left:a.left-5});
    assert.deepEqual(host.send(action(2)).rows,b.rows);
  }
});

test('a fresh autonomous decision sees only the public board and all actions are replayed',async()=>{
  const t=design(4),cell={law:'scrambled',display:'corners',menu:'points'};
  const p=await prepare('factoredpermutation');
  const r=solve(p,world(t,cell.law,cell.display,cell.menu));
  assert.equal(replay(t,cell,r),r.events.length);
  assert(r.events.length);
  r.events[0].after='invalid';
  assert.throws(()=>replay(t,cell,r));
})
