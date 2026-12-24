// Separate public interventions. Never imported by the learner. Hold the
// evaluated occupancy fixed while removing or placing a latent contributor.
import assert from 'node:assert/strict';
import {baseline,game,digest,save} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {neighborhoodBoard,cell,center,signature,observeZone,neighbors} from '../../src/gsa/neighborhood-view.mjs';
import {realize,interpretations} from '../../src/gsa/neighborhood-route.mjs';
const code=process.argv[2],file=process.argv[3],g=baseline.find(t=>t.code===code);
const host=dispatcher(g.seed),level=g.levels,limit=game.get(code).budgets[level-1];
const load=()=>host.send({type:'load',code,level});
try{
  const entry=await load(),m=neighborhoodBoard(entry.frame);
  const store=[],palette=new Map();
  async function put(required,exclude){
    const target=new Set(required);
    for(const p of m.filled)if(target.size<m.filled.size&&!exclude.has(p))target.add(p);
    assert.equal(target.size,m.filled.size);
    const path=realize(m,{target},limit);
    assert(path&&path.length>0&&path.length<=limit);
    let s=await load();
    const actions=[];
    for(const {select,d} of path){
      const [x,y]=select!=null?center(m,select):[];
      const action=select!=null?{actionId:6,data:{x,y}}:{actionId:m.axes[d-1]};
      actions.push(action);
      s=await host.send({type:'action',...action});
    }
    const won=s.levelsCompleted>entry.levelsCompleted;
    const v=won?s.frames.slice(0,-1).reverse().map(r=>observeZone(m,r))
        .find(z=>z.filled.size===target.size&&[...target].every(p=>z.filled.has(p))):observeZone(m,s.frame);
    if(v)assert.deepEqual(v.filled,target);
    store.push({actions,won,items:v&&[...v.items],frame:digest(s.frame)});
    return {won,v};
  }

  const pivot=cell(m,Math.floor(m.width/2),Math.floor(m.height/2)),near=neighbors(m,pivot);
  for(let mask=0;mask<2**near.length;mask++){
    const {v,won}=await put([pivot,...near.filter((p,i)=>mask&(1<<i))],new Set(near));
    assert(!won);
    const k=signature(m,v.filled,pivot),ink=v.items.get(pivot);
    if(palette.has(k))assert.equal(palette.get(k),ink);
    else assert(![...palette.values()].includes(ink));
    palette.set(k,ink);
    Object.assign(store.at(-1),{mask,k,ink});
  }
  m.knowledge=new Map([...palette].map(([k,ink])=>[k,{ink}]));
  const option=interpretations(m).find(o=>o.suppliers.some(p=>neighbors(m,p).every(q=>o.active.includes(q))));
  const p=option.suppliers.find(q=>neighbors(m,q).every(t=>option.active.includes(t)));
  const avoid=new Set([...option.zone,...option.active.flatMap(q=>neighbors(m,q))]);
  const absent=await put([...option.target].filter(q=>q!==p),avoid);
  const present=await put([...option.target],avoid);
  assert(!absent.won&&present.won);
  for(const [v,withCenter] of [[absent.v,false],[present.v,true]]){
    if(!v)continue;
    assert.equal(v.filled.has(p),withCenter);
    assert.deepEqual(new Set([...v.filled].filter(q=>option.zone.has(q))),new Set(option.active));
    for(const [q,ink] of option.demands){
      assert.equal(v.items.get(q),palette.get(signature(m,v.filled,q)));
      assert.equal(v.items.get(q)!==ink,!withCenter&&near.length>0&&neighbors(m,p).includes(q));
    }
  }
  console.log({trials:store.length,distinct:palette.size,without:absent.won,with:present.won,
    visibleFinal:!!present.v,costs:store.map(t=>t.actions.length)});
  if(file)save(file,{code,autonomous:false,level,pivot,p,initial:digest(entry.frame),store});
}finally{host.close()}
