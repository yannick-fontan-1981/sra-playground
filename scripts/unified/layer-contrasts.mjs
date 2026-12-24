// An independent intervention for each possible top and direction.
// Rebuild the state from the visible opening. Never export recovered beds
// or commands to the pilot. The hidden state is probed only by removal.
import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {baseline,digest,save} from './harness.mjs';
import {act,click,numberOf} from '../../src/gsa/law-program.mjs';
import {patchBoard,patchTargets,readLayers,center} from '../../src/gsa/metric-cells.mjs';
import {layers,surface,identifyLayer,moveLayer,geometry} from '../../src/gsa/layer-transfers.mjs';

const code=process.argv[2],file=process.argv[3],g=baseline.find(t=>t.code===code);
const host=dispatcher(g.seed),collection=[];
try{
  for(let level=1;level<=g.levels;level++){
    const load=()=>host.send({type:'load',code,level});
    let b=await load();
    const m=patchBoard(b.frame),targets=patchTargets(m),opening=readLayers(m,b.frame);
    const tops=m.visible.flatMap((ink,q)=>ink===null?[]:[q]);
    let s=layers(m);
    const trials=[],stats={commands:0,pulses:0,returns:0,overlays:0,stretches:0,
      edges:0,credits:0,exposures:0,same:0,reset:0,cycles:0,misses:0};
    async function perform(c){
      const id=numberOf(c);
      const t=moveLayer(m,s,c),top=surface(t.s.piles);
      const forecast=targets.some(v=>v.demand.every((ink,q)=>ink===top[q]));
      const frame=await host.send({type:'action',actionId:id,...(id===6?{data:c.data}:{})});
      stats.commands++;
      const credit=frame.levelsCompleted>b.levelsCompleted;
      const event={action:c,effect:t.effect,before:digest(b.frame),after:digest(frame.frame),
        forecast,credit,selected:t.s.selected,from:t.from,to:t.to,projection:digest(top)};
      trials.push(event);
      if(credit!==forecast)stats.misses++;
      if(credit){
        stats.credits++;
        b=await load();s=layers(m);
        return false;
      }
      const v=readLayers(m,frame.frame);
      event.read=v.selected;event.actual=digest(v.visible);
      const r=identifyLayer(t,v);
      assert(r,'outcome inconsistent outside the newly exposed bed '+JSON.stringify(event));
      if(r.exposed){
        stats.exposures++;event.exposed=r.exposed;
        if(r.exposed.ink===t.cover.ink)stats.same++;
      }
      if(id===7){
        assert.deepEqual(v,opening);
        stats.reset++;
      }
      if(id===5)stats.cycles++;
      if(t.effect==='edge')stats.edges++;
      if(t.below)stats.overlays++;
      if(t.from!=null&&geometry(m,t.from).join()!==geometry(m,t.to).join())stats.stretches++;
      s=r.s;b=frame;
      return true;
    }
    for(const d of [1,2,3,4])await perform(act(d));
    for(let i=0;i<=tops.length;i++)await perform(act(5));
    await perform(click(m.point([m.x[0]-1,m.y[0]])));
    await perform(click(center(m,m.visible.indexOf(null))));
    for(const q of tops){
      for(const d of [1,2,3,4]){
        b=await load();s=layers(m);
        const corner=[m.x[q%m.w],m.y[Math.floor(q/m.w)]];
        await perform(click(d%2?center(m,q):m.point(corner)));
        assert.equal(s.selected,q);
        const hash=digest(surface(s.piles));
        stats.pulses++;
        if(!await perform(act(d)))continue;
        if(s.selected!==q){
          const inv=({1:2,2:1,3:4,4:3})[d];
          assert(await perform(act(inv)));
          assert.equal(digest(surface(s.piles)),hash);
          assert.equal(s.selected,q);
          stats.returns++;
        }
        if(s.selected===q&&trials.at(-1).effect==='pop-push'){
          if(!await perform(act(d)))continue;
        }
        await perform(act(7));
      }
    }
    collection.push({level,stats,trials});
    if(file)save(file,{code,autonomous:false,collection});
    console.log(level,Object.values(stats).join('/'));
  }
}finally{host.close()}
