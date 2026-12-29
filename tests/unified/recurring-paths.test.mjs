import test from 'node:test';
import assert from 'node:assert/strict';
import {viewOf,twoLaps,repeatAt,RecurringPaths,sweep} from '../../src/gsa/factors/recurring-paths.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';

const move=d=>({command:{d},utility:10-d});
const menu=[1,2,3],direct=c=>c;
function scene(k,{tick=false,restore=false,extra=false}={}){
  const band=Array.from({length:9},(_,x)=>tick&&x<k?1:0);
  if(restore)band.fill(0);
  if(restore)band[k]=1;
  const row=[3,2,4,0,0,0,4,0,2];
  if(k%2)row.reverse();
  if(extra)row[0]=k;
  return [row,band];
}
const command=i=>move(1+i%2);
const memory=(opts={})=>Array.from({length:4},(_,k)=>({
  command:String(command(k).command.d),view:viewOf(scene(k,opts),menu)}));

test('two repeated moves forming a loop are different from two fresh ways of returning',()=>{
  const h=memory();
  assert.ok(twoLaps(h,2));
  const pattern=repeatAt(h,h[0].view,'1');
  assert.equal(pattern.period,2);
  assert.equal(pattern.support,2);
  assert.equal(repeatAt(h,h[0].view,'3'),undefined);
  assert.equal(repeatAt(h,{...h[0].view,menu:'2,1,3'},'1'),undefined);
  h[1].command='3';
  assert.equal(twoLaps(h,2),false);
  h[1].view=h[0].view;
  assert.equal(repeatAt(h,h[0].view,'1'),undefined);
});

test('a single translated front is distinguishable from a return and a second edit',()=>{
  const test=opts=>repeatAt(memory(opts),viewOf(scene(4,opts),menu),'1',{flow:true});
  assert.equal(test({tick:true}).kind,'drift');
  assert.equal(test({restore:true}),undefined);
  assert.equal(test({tick:true,extra:true}),undefined);
  const v=k=>viewOf(scene(k,{tick:true}).map(t=>t.reverse()),menu);
  assert.equal(sweep(v(0),v(2),v(4)).dx,-2);
  const h=memory({tick:true});
  for(const t of h)t.command='1';
  assert.equal(repeatAt(h,v(4),'1',{flow:true}),undefined);
});
test('the departure is a new physical test and reports the state actually reached',()=>{
  const log=new RecurringPaths(),alts=menu.map(move);
  for(let i=0;i<4;i++){
    assert.equal(log.propose(scene(i),menu,command(i),alts,direct),undefined);
    log.observe(command(i).command,scene(i+1),menu,false);
  }
  const choice=log.propose(scene(4),menu,move(1),alts,c=>c.d===2?{d:1}:c);
  assert.equal(choice.choice.command.d,3);
  log.observe({d:3},[[9]],menu,false);
  assert.equal(log.counts.exact,1);
  assert.equal(log.counts.selected,1);
  assert.equal(log.counts.different,1);
  assert.equal(log.counts.distinct,1);
  log.boundary();
  assert.equal(log.propose(scene(4),menu,move(1),alts,direct),undefined);
});
test('a protected sequence, a lack of alternatives or an unexecuted key cannot generate credit',()=>{
  const log=new RecurringPaths();
  log.history=memory();
  assert.equal(log.propose(scene(4),menu,move(1),undefined,direct),undefined);
  assert.equal(log.propose(scene(4),menu,move(1),[move(1)],direct),undefined);
  assert.ok(log.propose(scene(4),menu,move(1),menu.map(move),direct));
  log.observe({d:1},undefined,[],true);
  assert.equal(log.counts.selected,0);
  assert.equal(log.counts.interrupted,1);
  assert.equal(log.counts.credited,0);
  assert.equal(log.history.length,0);
  assert.deepEqual(configuration('factoredsweepescapewithoutsweepescape'),configuration('factoredroutineescape'));
  assert.deepEqual(configuration('factoredroutineescapewithoutroutineescape'),configuration('factoredchoiceprior'));
});

test('indistinguishable openings can require repetition or its interruption',()=>{
  const demo=(hidden,active)=>{
    const study=new RecurringPaths();
    for(let i=0;i<3;i++){
      const s=[[2,5]],choices=[move(1),move(2)];
      const q=study.propose(s,[1,2],move(1),choices,direct);
      const c=active&&q?q.choice.command:{d:1};
      const credit=i===2&&c.d===(hidden?1:2);
      study.observe(c,credit?undefined:s,[1,2],credit);
      if(credit)return true;
    }
    return false;
  };
  assert.equal(demo(false,false),false);
  assert.equal(demo(false,true),true);
  assert.equal(demo(true,false),true);
  assert.equal(demo(true,true),false);
});
