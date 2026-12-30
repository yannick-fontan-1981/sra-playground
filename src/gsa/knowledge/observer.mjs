import {scan,contains} from '../factors/scene.mjs';
import {combine} from '../factors/inventory.mjs';
import {signCounts,distantViews,updateSigns} from '../factors/distant-signs.mjs';
import {recover,project,completion} from '../factors/meaning-assignment.mjs';
import {compile} from './catalog.mjs';

const found=value=>({status:'found',value});
const refuse=(reason,status='incompatible')=>({status,reason});
const same=(a,b)=>a.join()===b.join();

function locate(q,c,s,menu){
  if(!menu.includes(6)||c.d!==6||!c.p)return refuse('no fixed click');
  if(q.reusable.size||q.first.active.length!==q.controls.length)return refuse('consumption assumption');
  const {values,active}=q.state(s);
  if(!values)return refuse('unreadable','missing');
  const hits=active.filter(i=>contains(q.controls[i].box,c.p));
  if(hits.length!==1)return refuse(hits.length?'ambiguous':'outside active controls');
  return found({values,active,i:hits[0]});
}

function calculators(cost,limit,joint,memory){
  return {
    locate,
    match(q){
      const relations=[];
      for(const [index,h] of q.sources.entries()){
        if(cost.branches>=limit)return refuse('interpretations','budget');
        cost.branches++;
        const r=recover({...h,capacity:q.capacity},memory?q.seen:[],{joint});
        if(!r)return refuse('solver domain','missing');
        if(r.possible)relations.push({index,r});
      }
      return relations.length?found(relations):refuse('no consistent binding');
    },
    project(relations,contact){
      return found(relations.map(({index,r})=>({index,r,contact,
        vectors:project(r,contact.values,[contact.i])})));
    },
    monitor:found
  };
}

// Existential feasibility only. No control, rank or path escapes this query.
// Each extension under one interpretation consumes another branch.
function withinTwo(value,capacity,cost,limit){
  const goal=capacity.map(n=>[n]);
  const possible=(r,v)=>completion(r,v,goal).kind!=='refused';
  if(value.some(t=>possible(t.r,t.vectors)))return 'within-one';
  for(const {r,contact:{i,active,values}} of value){
    for(const j of active){
      if(i===j)continue;
      if(cost.branches>=limit)return 'budget';
      cost.branches++;
      if(possible(r,project(r,values,[i,j])))return 'within-two';
    }
  }
  return 'refused';
}

// The sensor and memory are private to this reader. Nothing is attached to the pilot.
export function observer({catalog=compile(),limit=32,joint=true,memory=true,local=false,restore=false,horizonTwo=false}={}){
  if(!Number.isInteger(limit)||limit<0||limit>32)throw Error('AC branch budget');
  let episode={},serial=0,ids=new Map(),pending,last=-1;
  const stats={...signCounts(),restored:0};
  let checkpoint;
  const stamp=(rows,menu,state)=>JSON.stringify([rows,menu,state]);
  function before({id,observation:{rows,menu,state},rights}){
    if(pending||!Number.isSafeInteger(id)||id<=last)throw Error('Unexpected before');
    last=id;
    const s=rights.observe===true?scan(rows):undefined;
    const drained=stats.drained;
    // With relative disabled and no references, combine only extracts inventories.
    if(rights.observe===true&&menu.includes(6)&&!episode.inventories)
      combine(episode,s,[],{capacityLaws:true,relative:false});
    const views=rights.observe===true?distantViews(episode,s,menu,stats,false,true)??[]:[];
    for(const q of views)if(!ids.has(q))ids.set(q,serial++);
    pending={id,s,opening:restore&&rights.observe===true?stamp(rows,menu,state):undefined,menu:menu.slice(),views,observe:rights.observe===true,predict:rights.predict===true,
      depleted:stats.drained>drained};
  }
  function chosen({id,command}){
    if(!pending||pending.id!==id||pending.command||!command)throw Error('Unexpected choice');
    const {s,menu,views,observe,predict}=pending;
    const cost={branches:0},ops=calculators(cost,limit,joint,memory);
    pending.command=structuredClone(command);
    pending.tests=[];
    const readings=[];
    for(const q of views){
      const facts={observe,predict,reading:q,command,scene:s,menu,disjoint:!!q.disjoint,measured:!!q.seen.length};
      let result;
      if(local){
        // Direct control without an index or joint exclusivity.
        if(!observe||!predict||!q.disjoint)result=refuse('not applicable');
        else {
          result=locate(q,command,s,menu);
          if(result.status==='found'){
            const contact=result.value;
            result=ops.match(q);
            if(result.status==='found')result=ops.project(result.value,contact);
          }
        }
      }else result=catalog.query('check',facts,ops);
      const {value, ...explanation}=result;
      const reading=ids.get(q);
      if(value)pending.tests.push({reading,q,value});
      readings.push({reading,samples:q.seen.length,...explanation,
        predictions:value?.map(({index,r,vectors})=>({
          index,roles:r.roles,vectors,
          // A hypothetical saturation goal, as in visibleDemand. Never infer credit.
          saturation:completion(r,vectors,q.capacity.map(n=>[n])).kind
        }))});
    }
    if(horizonTwo)for(const {reading,q,value} of pending.tests){
      readings.find(t=>t.reading===reading).reach=withinTwo(value,q.capacity,cost,limit);
    }
    return {id,cost,readings:structuredClone(readings),empty:views.length?undefined:!observe?'observe':
      !menu.includes(6)?'no click':pending.depleted?'sensor limit':'no available reading'};
  }
  function after({id,observation:{rows,menu,state},credit}){
    if(!pending||pending.id!==id||!pending.command)throw Error('Unexpected return');
    const {tests,command,s,observe,opening}=pending;
    pending=undefined;
    if(!observe||credit||command.host!=null||state!=='NOT_FINISHED'){
      if(restore&&observe&&!credit&&command.host==='undo'&&checkpoint?.opening===stamp(rows,menu,state)){
        ({episode,ids}=checkpoint);
        stats.restored++;
      }else{
        checkpoint=restore&&observe&&!credit&&command.host==null&&state==='GAME_OVER'?
          {episode,ids,opening}:undefined;
        episode={};ids=new Map();
      }
      if(command.host!=null)checkpoint=undefined;
      return tests.map(({reading})=>({reading,status:'boundary'}));
    }
    checkpoint=undefined;
    const n=scan(rows);
    const results=tests.map(({reading,q,value})=>{
      const {values,active}=q.state(n),a=value[0].contact;
      if(!values||!same(active,a.active.filter(i=>i!==a.i)))return {reading,status:'unmeasurable'};
      const compatible=value.filter(t=>completion(t.r,t.vectors,values.map(x=>[x])).kind!=='refused');
      return {reading,status:compatible.length?'compatible':'contradicted',values,
        surviving:compatible.map(t=>t.index),removed:value.length-compatible.length};
    });
    updateSigns(episode.distantViews,s,command,n,false,stats,menu);
    return results;
  }
  return {before,chosen,after,stats};
}
