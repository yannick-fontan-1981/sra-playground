import {test} from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {ParticipantStudy,values,prefer} from '../../src/gsa/factors/participant-study.mjs';

const item=(d,recipient,novel)=>({d,recipient,shape:['left'],effect:novel?['switch']:[],history:novel?[]:['moved']});
const tree={p:.4,split:'history/moved',yes:{p:.7},no:{p:.4}};
const menu=[1,2,3,4],f=n=>({command:{d:n},relation:'response',utility:.25});
const picture=(x,y=4)=>{
  const rows=Array.from({length:10},()=>Array(10).fill(0));
  rows[y][x]=3;return scan(rows);
};
const actual=c=>c,untried=()=>false;
test('prefer the action that can check more recipients unless its opportunity price is higher',()=>{
  const claims=[item(1,0,false),item(2,0,true),item(2,1,true)];
  const g=values(claims,tree),main={d:1,utility:1},other={d:2,utility:1};
  assert.equal(g.get(2).unseen,2);assert.equal(g.get(1).unseen,0);
  assert.equal(prefer(main,[other],g,'sum').d,2);
  assert.equal(prefer(main,[other],g,'best'),undefined);
  assert.equal(prefer(main,[{...other,utility:0}],g,'sum'),undefined);
  const tied=values([...claims,item(3,0,true),item(3,1,true)],tree);
  assert.equal(prefer(main,[other,{...other,d:3}],tied,'sum'),undefined);
  assert.throws(()=>values(claims,{p:2}));
});
const toward={p:.5,split:'effect/toward selection',yes:{p:.8},no:{p:.1}};
function reader(apply=true){
  const r=new ParticipantStudy({tree:toward,apply});
  r.observe(picture(4),{d:6,p:[8,4]},picture(4),false,menu,'one','two');
  return r;
}
test('a protected plan can supply evidence but no choice is taken from it',()=>{
  for(const [main,choices,tried,guard]of [[f(3),[f(4)],untried,true],
    [{...f(3),route:[4]},[f(4)],untried,false],[f(3),[f(4)],()=>true,false],
    [f(3),[{...f(4),course:{}}],untried,false]]){
    const r=reader();
    assert.equal(r.decide('two',menu,main,choices,actual,tried,guard),undefined);
    r.observe(picture(4),{d:3},picture(3),false,menu,'two','three');
    assert.equal(r.stats.freshActions,1);assert.equal(r.stats.executed,0);
  }
});
test('a measured first movement is distinct from a previously observed negative control',()=>{
  const r=reader();
  const {choice,proof}=r.decide('two',menu,f(3),[f(4),f(1)],actual,untried,false);
  assert.equal(choice.command.d,4);assert.equal(proof.proposed,4);
  r.observe(picture(4),{d:4},picture(5),false,menu,'two','three');
  assert.equal(r.stats.newlyActive,1);assert.equal(r.stats.executed,1);
  assert.equal(r.stats.beforeAndAfter,0);assert.equal(r.stats.immediate,0);
  r.observe(picture(5),{d:4},undefined,true,menu,'three','four');
  assert.equal(r.stats.nextCredit,1);assert.equal(r.last,undefined);
});
test('passive proposals do not move. A different action cannot claim an intervention',()=>{
  const silent=reader(false);
  assert.equal(silent.decide('two',menu,f(3),[f(4)],actual,untried,false),undefined);
  assert.equal(silent.stats.useful,1);assert.equal(silent.stats.switched,0);
  const r=reader();
  r.decide('two',menu,f(3),[f(4)],actual,untried,false);
  r.observe(picture(4),{d:2},picture(4,5),false,menu,'two','three');
  assert.equal(r.stats.interrupted,1);assert.equal(r.stats.executed,0);
  r.clear(true);assert.equal(r.stats.restored,1);assert.equal(r.reader.history.size,0);
});
test('a stale view and a direction missing from the earlier menu cannot be used',()=>{
  const r=reader();
  assert.equal(r.decide('unrelated',menu,f(3),[f(4)],actual,untried,false),undefined);
  assert.equal(r.stats.stale,1);assert.equal(r.last,undefined);
  const other=reader();
  other.last.menu=[1,3];
  assert.equal(other.decide('two',menu,f(3),[f(4)],actual,untried,false),undefined);
});
