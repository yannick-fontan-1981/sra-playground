// On a fixed public path, project the observed move and withheld
// alternatives before learning from the observed response. The agent
// never receives the forks. Attribute progress only to a forecast
// which predicted credit, and report unreadable and lethal branches.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {evidence,game,digest,read,save} from './harness.mjs';
import {allCases} from './graduate-extensions.mjs';
import {decode} from './distill-records.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {Relative} from '../../src/gsa/factors/relational-motion.mjs';
import {readOccupants} from '../../src/gsa/factors/disclosures.mjs';
import {transition,identify,wins,closed} from '../../src/gsa/factors/processes.mjs';

const same=(a,b)=>a?.d===b.d&&String(a.p)===String(b.p);
const scene=(frame,w)=>scan(decode(frame,w));
const view=t=>[t.turn,t.agents,t.crates,t.mirrors,t.threats,t.bridges,t.covered??[]];
const trial=(step)=>({d:step.action,p:step.point&&[step.point.x,step.point.y]});
function code(g,s,{d,p}){
 if(d!==6)return d;
 const target=g.m.hit(p);
 if(!target)return 0;
 const i=s.agents.indexOf(g.m.cells.indexOf(target));
 return i<0?0:-1-i;
}
function differences(a,b){
 return view(a).flatMap((v,i)=>String(v)===String(view(b)[i])?[]:
   [['focus','actors','loads','reflectors','hazards','supports','inputs'][i]]);
}
function forecast(g,s,rules,k){
 const action=code(g,s,k);
 const watch={};
 const u=action&&transition(g,s,action,rules,watch);
 // A rejected move need not be harmless. Treat staying still when the
 // simulator has no legal successor as a rival, not a projected edge.
 const next=u||s;
 return {...watch,action,next,edge:!!u,credit:!!u&&wins(g,next)};
}
function judge(g,s,forecast,kind,credit,state,observation,prior){
 const {action,next,edge,credit:expected}=forecast;
 const base={...forecast.risk&&{risk:forecast.risk},kind,action,edge,credit,expected,projection:view(next)};
 if(credit||expected)return {...base,verdict:expected===credit?'credited':'wrongCredit'};
 if(state==='GAME_OVER')return {...base,verdict:'loss'};
 const current=readOccupants(g,observation(),action<=0?prior:undefined);
 if(!current)return {...base,verdict:'unreadable'};
 const actual=current.state;
 // Preserve an already established submerged support temporarily
 // covered by a load, as in the online state update.
 for(const p of s.bridges){
   if(g.barrier[p]?.submerged&&actual.crates.includes(p)&&!actual.bridges.includes(p))
     actual.bridges.push(p);
 }
 actual.bridges.sort((a,b)=>a-b);
 const diff=differences(next,actual);
 const verdict=diff.length?'mismatch':edge?'matched':'still';
 return {...base,verdict,...diff.length&&{diff,observed:view(actual)}};
}
const sum=(xs,f)=>xs.reduce((n,x)=>n+Number(f(x)),0);
export function counts156(xs){
 const counts={total:xs.length};
 for(const x of xs)counts[x.verdict]=1+(counts[x.verdict]??0);
 return counts;
}
function snapshot(g){
 const barriers=g.conditions.map(c=>({inputs:c.plates.slice(),
   effects:c.linked.map(t=>[t.i,t.dir,+!!t.reversed,+!!t.submerged])}));
 return {w:g.w,h:g.h,tones:g.tones,barriers,sites:g.sites,bank:g.relation,base:view(g.base)};
}
export function evaluate({source:r,trace,audit},memory){
 const x=new Relative(memory);
 const {events}=trace,rows=[],levels=[];
 let left,n;
 for(const [i,t]of events.entries()){
   const {before,after,forks}=audit.rows[i],k=trial(r.steps[i]);
   const l=r.steps[i].level,start=!i||events[i-1].credit;
   if(start){x.boundary();left=game.get(r.code).budgets[l-1]}
   const s=n??scene(t.frame,t.w);
   const host=typeof k.d==='string';
   const recovery=x.recovery({canReset:true,left},{});
   const candidate=host?undefined:x.propose(s,t.menu,left);
   const selected=!!candidate&&same(candidate.command,k);
   const g=x.scene,old=x.state;
   const row={i,level:l,first:start,left,action:k,credit:t.credit,selected,
     ...candidate&&{proposal:candidate.proof,preferred:candidate.command},
     branches:[]};
   if(start)levels.push({level:l,first:i,...g&&{world:snapshot(g)}});
   const rules=g&&(candidate?.model??g.tones.map(c=>x.confirmed.get(c)??{}));
   if(g){
     row.before=view(old);
     row.rules=rules.map(t=>[t.from,t.to,t.area,t.chain]);
     row.closed=g.gates.filter(t=>closed(old,t)).map(t=>t.i);
   }
   // Evaluate every proposed edge before reading any response.
   const predictions=g&&forks.map(({command})=>forecast(g,old,rules,trial(command)));
   const actual=g&&!host&&forecast(g,old,rules,k);
   n=t.credit?undefined:scene(events[i+1].frame,events[i+1].w);
   if(!g)row.branches=forks.map(({kind})=>({kind,verdict:'noModel'}));
   else for(const [j,f] of forks.entries()){
     row.branches.push(judge(g,old,predictions[j],f.kind,f.result.won>before.won,
       f.result.state,()=>scene(f.frame,t.w),s.rows));
   }
   if(host){
     const initial=levels.at(-1).first;
     const exact=k.d==='reset'&&t.ref===audit.rows[initial].before.hash;
     const resumed=exact&&recovery?.host===k.d&&x.resume;
     row.host={exact,question:recovery?.question,resumed:!!resumed};
     x.boundary();if(resumed)x.restored(resumed);
   }else{
     row.main=g?judge(g,old,actual,'observed',t.credit,after.state,()=>n,s.rows):{verdict:'noModel'};
     if(selected&&candidate.future&&candidate.proof.phase==='projection')
       row.consistent=identify(candidate.future)===identify(actual.next);
     row.feedback=x.observe(s,n,k,t.credit,selected?candidate:undefined);
   }
   if(t.credit)n=undefined;
   left--;
   rows.push(row);
 }
 const branches=rows.flatMap(r=>r.branches);
 const factual=rows.flatMap(r=>r.main?[r.main]:[]);
 const stats={levels:levels.length,chosen:sum(rows,r=>r.selected),commands:rows.length,
   recommendations:sum(rows,r=>!!r.proposal),
   stale:sum(rows,r=>r.consistent===false),recoveries:sum(rows,r=>!!r.host?.resumed),
   disclosed:sum(rows,r=>r.feedback?.revealed?.length??0),
   factual:counts156(factual),branches:counts156(branches)};
 assert.equal(branches.length,audit.rows.flatMap(t=>t.forks).length);
 return {code:r.code,source:r.hash,trace:trace.proof,forks:audit.proof,bank:digest(memory),
    stats,levels,rows,proof:digest({levels,rows})};
}
export function lessonsFor(code){
 return ['U141','U142'].flatMap(v=>{
   const bank=read(evidence+v+'-inferences.json.gz');
   const fold=bank.folds.find(f=>f.test.includes(code));
   assert(fold&&!fold.donors.some(k=>fold.test.includes(k)));
   return fold.models.inferences;
 });
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [out,list]=process.argv.slice(2);
 const wanted=list.split(','),batch=allCases().filter(r=>wanted.includes(r.code));
 assert.equal(batch.length,wanted.length);
 const records=[];
 for(const item of batch){
   const q=evaluate(item,lessonsFor(item.code));
   console.log(item.code,JSON.stringify(q.stats));records.push(q);
 }
 save(out,{records,proof:digest(records)});
}
