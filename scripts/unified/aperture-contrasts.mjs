// Intervene on every class of command from every pose on a fresh
// simulated route. Include attempts in flight, failed shots and resets.
// The route is recomputed from the public opening and observations.
import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {baseline,digest,game,save} from './harness.mjs';
import {act,numberOf} from '../../src/gsa/law-program.mjs';
import {chamber} from '../../src/gsa/aperture-view.mjs';
import {initialize} from '../../src/gsa/ballistic-links.mjs';
import {shot,channel,carry,addressed} from '../../src/gsa/ballistic-controls.mjs';
import {itinerary,bottleneck} from '../../src/gsa/link-planning.mjs';
import {projected,observed,filmEvidence,underlying} from '../../src/gsa/aperture-evidence.mjs';

const code=process.argv[2],file=process.argv[3],g=baseline.find(t=>t.code===code);
const host=dispatcher(g.seed),collection=[];
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const describe=r=>r&&({retained:r.retained,switches:r.switches,services:r.services});
try{
  for(let level=1;level<=g.levels;level++){
    const load=()=>host.send({type:'load',code,level});
    const go=c=>host.send({type:'action',actionId:numberOf(c),...(numberOf(c)===6?{data:c.data}:{})});
    let b=await load();
    const initialFrame=b.frame,m=chamber(b.frame),start=initialize(m),prefix=[],trace=[];
    m.jobs=bottleneck(m,start);
    let s=start,plan;
    const arms=[...[1,2,3,4,5,7].map(t=>act(t)),channel(m,0),channel(m,1),carry(m),
      ...m.panels.map((p,i)=>shot(m,i))];
    const stats={trials:0,undo:0,credit:0,restored:0,retainedErrors:0,paths:0,pathErrors:0,unreadable:0};
    for(let i=0;i<game.get(code).budgets[level-1];i++){
      plan??=itinerary(m,s,game.get(code).budgets[level-1]-i);
      const c=plan.actions.shift(),before=digest(b.frame),armsHere=[];
      for(const t of arms){
        const input=addressed(m,t),a=projected(m,s,input);
        const z=await go(t),credit=z.levelsCompleted>b.levelsCompleted;
        const v=credit?undefined:observed(m,z.frame);
        const reset=a.s.fatal||input.d===7;
        const expected=reset?describe(observed(m,initialFrame)):describe(a);
        const path=filmEvidence(m,z.frames,a);
        const predicted=!!a.s.credit===credit&&(credit||equal(expected,describe(v)));
        const motion=!a.path.length?null:!path?undefined:equal(a.path,path);
        const event={input,event:a.event,events:a.s.events,predicted,motion,
          visible:!!v,expected:digest(expected),actual:v?digest(describe(v)):null,
          path:a.path.length?digest(a.path):null,measured:path?digest(path):null,
          frames:z.frames?.length,credit,restored:reset&&equal(z.frame,initialFrame)};
        if(!predicted||motion===false){
          event.failure={expect:expected,got:describe(v),wantPath:a.path,gotPath:path,
            fatal:a.s.fatal,win:a.s.credit};
        }
        stats.trials++;
        if(credit)stats.credit++;
        if(event.restored)stats.restored++;
        if(!predicted)stats.retainedErrors++;
        if(path)stats.paths++;
        if(motion===false)stats.pathErrors++;
        if(motion===undefined)stats.unreadable++;
        if(!credit&&z.canUndo){
          b=await host.send({type:'undo'});stats.undo++;
          event.undo=digest(b.frame);
        }else{
          b=await load();
          for(const t of prefix)b=await go(t);
        }
        assert.equal(digest(b.frame),before);
        armsHere.push(event);
      }
      const a=projected(m,s,addressed(m,c));
      const z=await go(c),credit=z.levelsCompleted>b.levelsCompleted;
      trace.push({i,before,action:c,arms:armsHere});
      if(credit){assert(a.s.credit);break}
      const v=observed(m,z.frame);
      assert.deepEqual(describe(v),describe(a));
      if(underlying(m,v))plan=undefined;
      s=a.s;b=z;prefix.push(c);
    }
    console.log(level,trace.length,Object.values(stats).join('/'));
    collection.push({level,trace,stats});
    if(file)save(file,{code,autonomous:false,collection});
  }
}finally{host.close()}
