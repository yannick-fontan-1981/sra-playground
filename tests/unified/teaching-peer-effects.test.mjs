import test from 'node:test';
import assert from 'node:assert/strict';
import {relations,relation,PeerEffects,validatePeers} from '../../src/gsa/factors/peer-effects.mjs';
import {Access} from '../../src/gsa/factors/access.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {nominate,archive} from '../../scripts/unified/test-neighbors.mjs';
import {fit} from '../../scripts/unified/teach-peer-effects.mjs';

const parse=rows=>scan(rows.map(t=>Array.from(t,Number)));
const markers=['000000000000','010010022000','000000000000','022000011000',
  '000000000000','000100020000','000000000000','000000000000'];
const scene=parse(markers);
const c=p=>({d:6,p});
const plan=(p,utility=.7)=>({relation:'responseTo',command:c(p),utility});
const state=(hash='root',menu=['ACTION6'])=>({frame_hash:hash,state:'OPEN',available_action_refs:menu,observation_ref:'r/'+hash});
const at={hash:'root',menu:'ACTION6',status:'OPEN',ref:'r/root'};
const model=()=>Object.fromEntries(['inactive','active'].map(label=>[label,
  Object.fromEntries(relations.map((r,j)=>{
    const v=label==='active'?j/4:(3-j)/4;
    return [r,{sources:5,respond:v,distinct:v}];
  }))]));
test('relations survive exchanging axes, all colour names, and uniform magnification',()=>{
  const points=[[1,1],[4,1],[2,3],[7,3],[7,5]];
  const target=points.map(p=>relation(scene.label(points[0]),scene.label(p)));
  assert.deepEqual(target,['both','both','neither','material','form']);
  const alt=scan(Array.from({length:scene.w*3},(_,y)=>Array.from({length:scene.h*3},
    (_,x)=>8-scene.rows[Math.floor(x/3)][Math.floor(y/3)])));
  const read=([x,y])=>alt.label([y*3+1,x*3+1]);
  assert.deepEqual(points.map(p=>relation(read(points[0]),read(p))),target);
  assert.deepEqual(nominate(scene,2).map(t=>t.relation),['anchor',...relations]);
  assert.deepEqual(nominate(parse(['000000','011000','000000','000000']),0),[]);
});
test('a quiet reference redirects an experiment only when both forecasts pay for the loss',()=>{
  const g=new Access({branchAccess:true}),memory=new PeerEffects(model());
  g.learn(at,c([1,1]),state());
  const trial=memory.trial(scene,g.anchor(state()));
  const current=plan([4,1]),alternate=plan([2,3],.56);
  assert(!trial.compare([current,alternate]));
  memory.observe(trial.predict(current.command),false,false,'f');
  memory.observe(trial.predict(alternate.command),true,true,'g');
  const chosen=trial.compare([current,alternate]);
  assert.deepEqual(chosen.command,alternate.command);
  assert.equal(trial.compare([{...current,route:[[4,1]]},alternate]),undefined);
  assert.equal(trial.compare([current,plan([2,3],.1)]),undefined);
  assert.equal(trial.predict(c([1,1])),undefined);
  const q=trial.predict(chosen.command);
  assert.equal(q.active,false);assert.equal(q.name,'neither');
  const result=trial.anchor.reaction(state('after'));
  assert(result.respond&&result.distinct);
  assert.equal(memory.observe(q,result.respond,result.distinct,'m').matched,true);
  assert.equal(trial.predict(chosen.command).respond.yes,2);
  assert.throws(()=>memory.observe(q,true,false,'z'));
  assert(!g.anchor(state('other')));assert(!g.anchor(state('root',['ACTION2'])));
  g.learn(at,c([1,1]),state('different'));
  assert(!g.anchor(state()));
});
test('the same reaction is no new outcome, even if it was predicted with certainty',()=>{
  const g=new Access({branchAccess:true});
  g.learn(at,c([1,1]),state('changed'));
  const witness=g.anchor(state());
  assert.deepEqual(witness.reaction(state('changed')),{respond:true,distinct:false});
  assert.deepEqual(witness.reaction(state()),{respond:false,distinct:false});
  const m=model();
  m.active.both.distinct=0;
  const memory=new PeerEffects(m);
  assert(!memory.trial(scene,witness).compare([plan([2,3]),plan([4,1])]));
  assert.throws(()=>validatePeers({...m,suggestion:1}));
  m.active.both.distinct=1;
  assert.throws(()=>validatePeers(m));
});
test('the cross-game trial is reproducible and excludes all evaluation sources',()=>{
  const raw=read(archive),prior=read(evidence+'U220c-peers.json.gz');
  assert.deepEqual(fit(raw),prior);
  assert.equal(prior.table.full,1284);
  assert.deepEqual(prior.table.table.map(t=>t.on),[105,167,131,233]);
  for(const {donors,test,models}of prior.folds){
    assert(donors.every(t=>!test.includes(t)));
    validatePeers(models);
  }
  for(const m of Object.values(prior.scores))assert(m.paired<m.anchored&&m.anchored<m.uniform);
  assert(prior.ranking.distinct.distinct>prior.ranking.uniform.distinct);
  assert(prior.ranking.distinct.credit<=prior.ranking.uniform.credit);
});

test('recording an experimental observation requires no authorization to navigate via that edge',()=>{
  const g=new Access({peerEffects:true});
  g.learn(at,c([1,1]),state('changed'));
  assert(g.anchor(state()).active);
  assert.equal(g.read(at).edges.size,0);
  assert.equal(g.request({o:state(),left:5}),undefined);
  const memory=new PeerEffects(model());
  const trial=memory.trial(scene,g.anchor(state()));
  assert.equal(trial.predict(c([4,1])).respond.value,.75);
  assert(!trial.compare([plan([2,3]),plan([4,1])]));
});
test('a promising change cannot replace an experiment if it predicts no fresh outcome',()=>{
  const g=new Access({peerEffects:true});
  g.learn(at,c([1,1]),state());
  const a=g.anchor(state()),m=model();
  m.inactive.neither.distinct=0;
  const history=new PeerEffects(m),prediction=history.trial(scene,a);
  history.observe(prediction.predict(c([4,1])),false,false,'f');
  history.observe(prediction.predict(c([2,3])),true,true,'g');
  assert(!prediction.compare([plan([4,1]),plan([2,3])]));
});
