// Assay failed contacts, expiration, static drawings, acquisitions
// and route memory independently of scored runs.
import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {baseline,digest,save} from './harness.mjs';
import {add,hall,link,readRoom,reverse,ways} from '../../src/gsa/room-atlas.mjs';
import {atlas,keys,reconcile,role,traverse,journey} from '../../src/gsa/room-journey.mjs';

function reach(m,condition){
  const seen=new Set([m.s.pos]),queue=[{q:m.s.pos,path:[]}];
  for(const {q,path} of queue){
    if(condition(q))return path;
    if(path.length&&role(m,q)!=='passage')continue;
    for(const d of ways){
      const p=add(q,d);
      if(m.places.has(p)&&!seen.has(p)&&!m.doors.has(link(q,p))){
        seen.add(p);queue.push({q:p,path:path.concat(d)});
      }
    }
  }
}
const code=process.argv[2],file=process.argv[3],g=baseline.find(t=>t.code===code);
const host=dispatcher(g.seed),collection=[];
try{
  for(let level=1;level<=g.levels;level++){
    const load=()=>host.send({type:'load',code,level});
    const opening=await load(),m=atlas(hall(opening.frame)),room=z=>digest(z.frame.slice(0,m.hi));
    const checks=[],origin=room(opening);
    const wall=m.view.exits.indexOf('wall')+1,free=m.view.exits.indexOf('free')+1;
    const repeat=n=>Array(n).fill(wall);
    async function trial(name,path,resetBeforeLast=false){
      let z=await load(),model=atlas(hall(z.frame));
      const events=[];
      for(const [i,d] of path.entries()){
        const step=traverse(model,model.s,d);
        const q={d,event:step.event,forecast:step.s.left,inventory:keys(step.s)};
        z=await host.send({type:'action',actionId:d});
        const credit=z.levelsCompleted>=level;
        if(credit){events.push({...q,credit:true});break}
        const v=readRoom(m,z.frame);
        const h=room(z);
        if(resetBeforeLast&&i+1===path.length)assert.equal(digest(z.frame),digest(opening.frame));
        const matched=q.forecast===v.left&&q.inventory.join()===v.bag.join();
        const fixed=reconcile(model,step,v);
        events.push({...q,matched,fixed,dangers:[...model.dangers],left:v.left,bag:v.bag,exits:v.exits,
          frames:z.frames?.length,room:h,locator:v.map?.pos,opened:[...model.s.opened]});
      }
      checks.push({name,path,events});
      return events;
    }
    if(wall&&free){
      const expire=await trial('blocked-at-zero',[...repeat(m.s.left),free],true);
      assert.equal(expire.at(-2).left,0);
      const move=await trial('travel-at-zero',[...repeat(m.s.left-1),free],true);
      assert.equal(move.at(-1).left,m.s.left);
    }
    const route=journey(m,m.s,m.s.left)?.steps;
    if(route){
      const last=await trial('landmark-at-zero',[...repeat(m.s.left-route.length),...route]);
      assert(last.at(-1).credit||last.at(-1).left===m.s.left);
      if(!last.at(-1).credit){
        assert.equal(last.at(-1).dangers.length,0);
        const live=await trial('landmark-with-margin',[...repeat(m.s.left-route.length-1),...route]);
        assert.equal(live.at(-1).left,1);
        assert(live.at(-1).locator);
      }
    }
    const risk=reach(m,q=>role(m,q)==='unbound');
    if(risk){
      const contacts=await trial('unbound-color',risk.concat(risk),true);
      assert.equal(contacts[risk.length-1].dangers.length,1);
      assert.equal(contacts.at(-1).event,'danger');
      assert(contacts.at(-1).matched);
    }
    const pickup=reach(m,q=>role(m,q)==='resource');
    if(pickup){
      const acquisition=await trial('restart-with-possession',[...pickup,7],true);
      assert(acquisition.at(-2).bag.length);
    }
    for(const gate of m.doors.values()){
      const near=reach(m,q=>[gate.a,gate.b].includes(q));
      if(!near)continue;
      const q=near.reduce((q,d)=>add(q,d),m.s.pos);
      const d=ways.find(d=>link(q,add(q,d))===gate.name);
      const blocked=await trial('gate-without-key',near.concat(d));
      if(blocked.at(-1).event!=='locked')continue;
      assert.equal(blocked.at(-2).room,blocked.at(-1).room);
      if(!pickup||pickup.length!==near.length+1||!near.every((d,i)=>pickup[i]===d))continue;
      const loop=pickup.concat([...pickup].reverse().map(reverse));
      const revisit=await trial('acquire-reenter-return-then-repeat',loop.concat(near,d));
      assert.equal(revisit[loop.length-1].room,origin);
      assert.equal(revisit[loop.length-1].bag.length,0);
      assert.equal(revisit.at(-2).exits[d-1],'free');
      assert.equal(revisit.at(-1).event,'move');
      const dry=await trial('blocked-at-gate-at-zero',
        repeat(m.s.left-near.length-1).concat(near,d,reverse(d)),true);
      assert.equal(dry.at(-2).left,0);
    }
    const all=checks.flatMap(t=>t.events);
    console.log(level,checks.length,all.length,checks.map(t=>t.name+'='+t.events.filter(e=>!e.credit&&!e.matched).length).join(' '));
    collection.push({level,origin,checks});
    if(file)save(file,{code,autonomous:false,collection});
  }
}finally{host.close()}
