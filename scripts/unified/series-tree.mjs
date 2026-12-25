import assert from 'node:assert/strict';
import {baseline,save,digest} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {series,open,own,other} from '../../src/gsa/line-series.mjs';
import {free,LinesOfPlay,decision,policies,priors,updateProfiles} from '../../src/gsa/line-futures.mjs';
import {orientations} from '../../src/gsa/visual-axes.mjs';

// Independent worst-case certificate using bit sets. No reply model,
// learned probability or stochastic realization enters the minimization.
function forced(fields,n){
  const all=2**(n*n)-1,bits=b=>[own,other].map(c=>[...b].reduce((s,v,i)=>v===c?s|(1<<i):s,0));
  const masks=new Map();
  for(let p=0;p<n*n;p++){
    const i=p%n,j=Math.floor(p/n);
    for(const key of ['r'+j,'c'+i,...(i===j?['main']:[]),...(i+j===n-1?['reverse']:[])])
      masks.set(key,(masks.get(key)??0)|(1<<p));
  }
  const targets=[...masks.values()],won=x=>targets.some(k=>(x&k)===k);
  const memo=new Map(),initial=fields.map(bits);
  function value(i,x,o){
    const key=[i,x,o].join();
    if(memo.has(key))return memo.get(key);
    const later=()=>i+1<initial.length?value(i+1,...initial[i+1]):Infinity;
    let best=Infinity;
    for(let j=1;j<=all;j*=2){
      if((x|o)&j)continue;
      const a=x|j;
      if(won(a)){best=1;break}
      let worst=(a|o)===all?later():0;
      for(let q=1;q<=all;q*=2)if(!((a|o)&q)){
        const b=o|q;
        worst=Math.max(worst,won(b)?Infinity:(a|b)===all?later():value(i,a,b));
      }
      best=Math.min(best,1+worst);
    }
    memo.set(key,best);
    return best;
  }
  const bound=value(0,...initial[0]);
  return {bound:Number.isFinite(bound)?bound:null,states:memo.size};
}

// Check the policy actually used, including the support updates. A
// fully drawn series ends the trial. Do not use fresh draws as a proof.
function tree(m){
  const seen=new Map(),nodes=[];
  function visit(i,b,posterior){
    const key=JSON.stringify([i,b,posterior]);
    if(seen.has(key))return seen.get(key);
    const state={...m,posterior,s:{index:i,fields:m.opening.map((v,j)=>i===j?b:v)}};
    const move=decision(state);
    const node={id:nodes.length,board:b,i,posterior,p:move.p,children:[]};
    nodes.push(node);
    const total={id:node.id,win:0,loss:0,draw:0,min:Infinity,max:0};
    for(const t of m.play.turns(i,b,move.p)){
      let branch;
      if(t.result==='play'){
        const next={...state};
        updateProfiles(next,t.a,t.reply);
        branch=visit(i,t.board,next.posterior);
      }else if(t.result==='next')branch=visit(i+1,m.opening[i+1],priors());
      else branch={win:+(t.result==='credit'),loss:+(t.result==='loss'),draw:+(t.result==='draw'),min:0,max:0};
      node.children.push([t.reply,t.result,branch.id??null]);
      for(const k of ['win','loss','draw'])total[k]+=branch[k];
      total.min=Math.min(total.min,1+branch.min);
      total.max=Math.max(total.max,1+branch.max);
    }
    seen.set(key,total);
    return total;
  }
  const values=visit(0,m.opening[0],priors());
  return {values,nodes};
}
const [code,file]=process.argv.slice(2),g=baseline.find(t=>t.code===code),host=dispatcher(g.seed);
const levels=[];
try{
  for(let l=1;l<=g.levels;l++){
    const opening=await host.send({type:'load',code,level:l});
    const m=series(opening.frame);
    let symmetries=0;
    for(const {local} of orientations(opening.frame)){
      const transformed=series(local.map(r=>r.map(v=>(v*5+9)%16)));
      assert.deepEqual(transformed.opening,m.opening);
      symmetries++;
    }
    m.play=new LinesOfPlay(m.n,m.opening);
    const independent=forced(m.opening,m.n),policy=tree(m),r=m.play.rank(0,m.opening[0])[0];
    const feasible=r.value===1?r.cost:null;
    assert.equal(feasible,independent.bound);
    if(feasible){
      assert.equal(policy.values.loss+policy.values.draw,0);
      assert.equal(policy.values.max,feasible);
    }
    const supports=policies.map(name=>{
      const q=m.play.rank(0,m.opening[0],name)[0];
      assert(free(m.opening[0]).includes(q.p));
      return {name,bound:q.value===1?q.cost:null,value:q.value};
    });
    levels.push({l,opening:digest(opening.frame),fields:m.opening,independent,symmetries,policy,supports});
    const {win,draw,loss,min,max}=policy.values;
    console.log(l,feasible,policy.nodes.length,win,draw,loss,min,max);
  }
}finally{host.close()}
save(file,{code,levels});
