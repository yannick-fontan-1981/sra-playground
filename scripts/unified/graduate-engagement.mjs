// Compare complete visible poses (within segmentation tolerance), the
// presence of any screen change and actual credit separately. A record
// of a changed pixel alone is not evidence of a successful transport.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {digest,save,evidence,read} from './harness.mjs';
import {decode} from './distill-records.mjs';
import {actions,input,same} from './graduate-coupling.mjs';
import {matches,follow,casesFor,command} from './graduate-rejoin.mjs';
import {Formation} from '../../src/gsa/factors/joining.mjs';
import {contribution,contactSignal} from '../../src/gsa/factors/coupling.mjs';
import {goal,moveGroup,name,connected,utility} from '../../src/gsa/factors/formation.mjs';

const score=(totals,k,yes)=>{
 const x=totals[k]??=[0,0];
 x[0]+=Number(yes);x[1]++;
};
const identical=(a,b)=>a.a.join()===b.a.join()&&a.b.join()===b.b.join()&&a.turn===b.turn;
function translate(f,s,c){
 if(c.action===6){
   const index=actions(f,s.a,[6]).findIndex(q=>same(q,c));
   assert(index>=0);
   return -1-index;
 }
 return f.basis?.command({d:c.action},true).d??c.action;
}
function branch(tag,code,kind,key,r){
 const data=read(evidence+tag+'-'+code+'-'+kind+'.json.gz');
 assert.equal(data.source,r.hash);
 assert.equal(data.proof,digest(data[key]));
 return data;
}
export async function assess(code){
 const {source:r,trace,audit,lessons}=await input(code);
 const first=branch('U151a',code,'trials','decisions',r);
 const second=branch('U151b',code,'links','branches',r);
 const third=branch('U151c',code,'after','rows',r);
 const f=new Formation(lessons);
 const stats={},levels=[],decisions=[];
 assert.equal(first.decisions.length,r.steps.length);
 assert.equal(second.branches.length,r.steps.length);
 let cursor=0;
 const view=(f,rows)=>f.basis?f.basis.view(rows):rows;
 for(const [i,t]of trace.events.entries()){
   const step=r.steps[i],opening=!i||trace.events[i-1].credit;
   const before=decode(t.frame,t.w);
   const {s,g,u:chosen,next}=follow(f,step,opening,t.menu,before);
   const detached=moveGroup(g,s,-s.turn-1);
   const extra=first.decisions[i],anchor=audit.rows[i],entry=second.branches[i];
   assert.equal(extra.i,i);assert.equal(entry.i,i);
   assert.equal(extra.before,anchor.before.hash);assert.equal(entry.before,anchor.before.hash);
   assert(same(entry.click,command(f,s,-s.turn-1)));
   assert(matches(f,s,before));
   if(opening)levels.push({level:step.level,opening:i,loads:s.b.length,controllers:s.a.length,units:g.need,
     exits:g.swaps.length,conditions:g.locks.size,stations:g.ports.size,
     conjectured:g.sockets.filter(t=>t.conjecture).length,tests:{},gains:[],gaps:[]});
   const level=levels.at(-1);
   function check(k,test,detail){
     score(stats,k,test);score(level.tests,k,test);
     if(!test&&detail)level.gaps.push({i,k,...detail});
   }
   const commands=actions(f,s.a,t.menu);
   const probe=(state,u,frame,credit,unchanged,main)=>{
     const result=moveGroup(g,state,u)??state;
     const expected=goal(g,result);
     const pose=!credit&&matches(f,result,frame,state);
     const overall=credit===expected&&(credit||pose)&&unchanged===(name(result)===name(state));
     const kind=state===s?'ordinary':'detached';
     check(kind,overall,{u,credit,expected,pose,unchanged});
     if(!credit)check('pose',pose);
     check('credit',credit===expected);
     if(main)check('chosen',overall);
     const scoreOf=v=>credit===goal(g,v)&&(credit||matches(f,v,frame,state));
     if(state===s&&u!==-s.turn-1){
       const rigid=moveGroup({...g,slide:false},s,u)??s;
       if(!identical(rigid,result)){
         check('slide',overall&&!scoreOf(rigid),{u});
         level.gains.push({i,u,kind:'slide'});
       }
       const weak=moveGroup({...g,need:g.need.map(()=>1)},s,u)??s;
       if(!identical(weak,result))check('requiredCount',overall&&!scoreOf(weak),{u});
       const alone=moveGroup({...g,techniques:[]},s,u)??s;
       if(!identical(alone,result))check('transmit',overall&&!scoreOf(alone),{u});
     }
     if(state!==s){
       const rival=moveGroup(g,s,u)??s;
       if(!identical(rival,result))check(u===5?'transferWithoutActor':'releaseMotion',overall&&!scoreOf(rival),{u});
     }
     return overall;
   };
   let tested=0,confirmation;
   const actual=new Set();
   for(const c of commands){
     const u=translate(f,s,c);
     assert(!actual.has(u));actual.add(u);
     const main=u===chosen;
     const prior=anchor.forks.find(t=>same(t.command,c));
     const later=extra.tests.find(t=>same(t.command,c));
     assert.equal(+!!prior + +!!later + +main,1);
     if(later)tested++;
     const credit=main?t.credit:later?later.credit:prior.result.won>anchor.before.won;
     const frame=main?(credit?null:trace.events[i+1].frame):later?.frame??prior.frame;
     const grid=credit?null:decode(frame,t.w);
     const valid=probe(s,u,grid,credit,t.frame===frame,main);
     if(main)confirmation=valid;
     if(u===-s.turn-1){
       assert.equal(!!entry.changed,frame!==t.frame);
       check('contact',!!detached===entry.changed,{u});
       if(entry.changed){
         assert.equal(frame,entry.frame);
         check('inverse',entry.twice===entry.before,{u});
         const signal=contactSignal(g,s,view(f,{rows:before,w:t.w,h:t.h}),view(f,{rows:grid,w:t.w,h:t.h}));
         check('interface',signal>0,{u});
       }
     }
   }
   assert.equal(tested,extra.tests.length);
   assert.equal(entry.cases.length,entry.changed?commands.length-1:0);
   if(entry.changed){
     assert(detached);
     for(const c of commands.filter(t=>!same(t,entry.click))){
       const z=entry.cases.find(x=>same(x.c,c));assert(z);
       const u=translate(f,s,c);
       probe(detached,u,decode(z.frame,t.w),z.credit,z.frame===entry.frame,false);
     }
     for(const a of casesFor(g,s)){
       const b=third.rows[cursor++];
       assert.equal(b.i,i);assert.equal(b.type,a.type);assert.deepEqual(b.steps,a.steps);
       const support=v=>b.credit===goal(g,v)&&(b.credit||matches(f,v,decode(b.frame,t.w),s));
       const ok=a.type==='rejoin'?b.hash===entry.before:support(a.expected);
       const other=a.type==='rejoin'?b.hash===entry.toggled:support(a.rival);
       assert.equal(ok,b.support);assert.equal(other,b.rival);
       check(a.type,ok&&!other,{steps:b.steps});
     }
   }
   const how=contribution(g,s,chosen,next);
   const outcome=utility(g,next)-utility(g,s);
   decisions.push({i,level:step.level,from:s,command:chosen,forecast:next,confirmation,credit:t.credit,
     contacts:connected(g,s),contrast:how?.proof,outcome});
 }
 assert.equal(cursor,third.rows.length);
 return {code,source:r.hash,stats,levels,decisions,proof:digest(decisions),
   interventions:[first.cost,second.cost,third.cost]};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const records=[];
 for(const k of ['HDL2','HDLE']){
   const data=await assess(k);records.push(data);
   console.log(k,data.stats);
 }
 save(process.argv[2]??evidence+'U151c-coupling.json.gz',{records});
}
