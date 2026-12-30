// The examiner hands over anonymous operations, candidate laws and a
// projected criterion. No sequence, expected answer or success label
// enters the engine. These are mechanism tests, not native games.
import {effectIndex} from '../../src/gsa/factors/effect-requests.mjs';
import {investigate} from '../../src/gsa/factors/reopen-question.mjs';
import {advancePolicy} from '../../src/gsa/factors/contingent-future.mjs';

export const seeds=[217,1367,7349,48211];
export const training=['early','wait','measure','common','short','opaque'];
export const holdout=['stock','overlap','reference','damaged'];
const missing=(...effects)=>({stop:true,missing:effects.map(effect=>({effect}))});
const result=(next,signal,cost=1)=>({goal:false,next,signal,cost});
const success=()=>({goal:true,cost:1});
const blocked=()=>({stop:true});

function clock(wait,span){
  const target=wait+span+1;
  return {names:{move:'finish',arm:'ready',idle:'time'},remaining:target+1,
    cases:[{time:0,place:0,ends:null}],
    project({time,place,ends},op){
      const changed=(position,expiry)=>result({time:time+1,place:position,ends:expiry},[time+1,position,expiry!=null]);
      if(op==='move'){
        if(place<span)return changed(place+1,ends);
        if(ends==null)return missing('ready');
        if(ends!==target||time!==target)return missing('time');
        return success();
      }
      if(op==='idle')return changed(place,ends);
      if(op==='arm'&&!place&&ends==null)return changed(place,time+span+1);
      return blocked();
    },
    check(actions){
      const open=actions.indexOf('arm'),last=actions.length-1;
      return {ok:open===wait&&last===target&&actions.slice(0,open).every(a=>a==='idle')&&
        actions.slice(open+1).every(a=>a==='move'),cost:actions.length};
    }};
}
function stock(span,drain){
  const quota=1+Math.floor(span/drain);
  return {names:{step:'finish',load:'stock'},remaining:span+quota+1,
    cases:[{at:0,supply:0}],
    project({at,supply},op){
      if(op==='load'&&!at&&supply<quota)return result({at,supply:supply+1},[at,supply+1]);
      if(op!=='step')return blocked();
      if(at===span)return supply?success():missing('stock');
      const n=supply-Number((at+1)%drain===0);
      return n<0?missing('stock'):result({at:at+1,supply:n},[at+1,n]);
    },
    check(actions){
      const first=actions.indexOf('step');
      return {ok:first===quota&&actions.slice(first).every(a=>a==='step')&&
        actions.length-first===span+1,cost:actions.length};
    }};
}
function overlap(short){
  return {names:{deliver:'finish',left:'first',right:'second'},remaining:3,
    cases:[{left:0,right:0}],
    project(s,op){
      if(op==='deliver')return s.left&&s.right?success():missing(...[!s.left&&'first',!s.right&&'second'].filter(Boolean));
      if(op!=='left'&&op!=='right')return blocked();
      const next={left:Math.max(0,s.left-1),right:Math.max(0,s.right-1)};
      next[op]=op===short?1:2;
      return result(next,[next.left,next.right]);
    },
    check(actions){
      return {ok:actions.length===3&&actions[0]!==short&&actions[1]===short&&actions[2]==='deliver',cost:actions.length};
    }};
}
function signal(kind,fee,polarity){
  const common=kind==='common',damaged=kind==='damaged',hidden=kind==='opaque';
  const richer=kind==='reference'||damaged;
  const observation=i=>hidden?'same':String(i^polarity);
  const names={a:'finish',b:'finish',...(common&&{safe:'finish'}),
    ...(richer&&{colour:'reading'}),read:'reading',back:'return'};
  return {names,remaining:fee+2-Number(kind==='short'),cases:[0,1].map(law=>({law,away:false,valid:true})),
    project({law,away,valid},op){
      if(away){
        if(op!=='back')return missing('return');
        return result({law,away:false,valid:!damaged||!law},damaged&&law?'lost':'home',fee);
      }
      if(!valid)return blocked();
      if(op==='read'||op==='colour')return result({law,away:true,valid},op==='read'?observation(law):'same');
      if(op==='safe'&&common||op===['a','b'][law])return success();
      return blocked();
    },
    read(actions,law){
      const op=actions.at(-1);
      return op==='read'?observation(law):op==='colour'?'same':op==='back'?damaged&&law?'lost':'home':null;
    },
    check(actions,law){
      let away=false,valid=true,cost=0;
      for(const op of actions){
        cost+=op==='back'?fee:1;
        if(away&&op==='back'){away=false;if(damaged&&law)valid=false;continue}
        if(away||!valid)return {ok:false,cost};
        if(op==='read'||op==='colour'){away=true;continue}
        return {ok:op==='safe'&&common||op===['a','b'][law],cost};
      }
      return {ok:false,cost};
    }};
}
export function situation(kind,seed=0){
  if(![...training,...holdout].includes(kind))throw Error('Unknown laboratory');
  const span=2+((seed>>>1)%4);
  let scene;
  if(kind==='early'||kind==='wait')scene=clock(kind==='wait'?2:0,span);
  else if(kind==='stock')scene=stock(span+1,2+(seed%3));
  else if(kind==='overlap')scene=overlap((seed>>>2)%2?'left':'right');
  else scene=signal(kind,2+(seed%3),(seed>>>1)%2);
  return scene;
}
export function study(kind,seed=0,arm='active'){
  const scene=situation(kind,seed);
  const entries=Object.entries(scene.names);
  // The names in the local scenario are unavailable as ordering hints.
  if((seed>>>3)%2)entries.reverse();
  const index=effectIndex(entries.map(([_,effect],i)=>({effect,
    *ask(){if(arm!=='noPreparation'||['finish','reading','return'].includes(effect))yield {command:i}}
  })));
  const op=i=>entries[i][0];
  const common=arm==='immediate';
  const answer=investigate({cases:scene.cases,index,goal:{effect:'finish'},information:{effect:'reading'},
    extra:arm==='noReview'?0:2,remaining:scene.remaining,read:arm!=='noRead',
    expense:arm==='noCharge'?()=>1:undefined,
    project:(s,a)=>{
      const y=scene.project(s,op(a));
      if(common&&y.goal===false&&entries[a][1]!=='finish'&&entries[a][1]!=='reading'&&
         entries[a][1]!=='return'&&!scene.project(y.next,entries.find(t=>t[1]==='finish')[0])?.goal)
        return blocked();
      return y;
    }});
  const {tree,...report}=answer;
  const outcomes=scene.cases.map((_,i)=>{
    const actions=[];
    let node=tree;
    while(node&&actions.length<scene.remaining){
      actions.push(op(node.command));
      const signal=scene.read?.(actions,i);
      if(signal!=null)node=advancePolicy(node,signal);
      else node=node.branches.size===1?[...node.branches.values()][0]:undefined;
    }
    const {ok,cost}=scene.check(actions,i);
    return {actions,ok,cost,affordable:cost<=scene.remaining};
  });
  return {kind,seed,arm,remaining:scene.remaining,solved:outcomes.every(t=>t.ok&&t.affordable),
    outcomes,report,price:tree?.worst};
}
