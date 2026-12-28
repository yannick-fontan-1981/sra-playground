// Rebind a foreign arrangement. A copy present before any legal move
// on a fresh board contradicts the literal completion threshold. Try
// prolonging its observed differences while keeping the same orbit.
import {handover,isolateGroup} from './checkpoints.mjs';
import {sameEncoding} from './collections.mjs';
import {unit,by} from './scene.mjs';
import {trellises} from './trellis.mjs';
import {ground,opportunities,contest,defend} from './contests.mjs';

const common=values=>[...by(values,v=>v)].sort(([,a],[,b])=>b.length-a.length)[0];
function letter(word,base){
  const rest=[...word].filter(x=>x!==base);
  if(rest.length*4<=word.length)return;
  return common(rest)[0];
}
function letters(g,s,background){
  const words=g.sample(s);
  const base=background??common(words)[0][0];
  const items=words.map(word=>letter(word,base));
  return {base,items};
}
function aligned(g,board,v){
  for(let i=0;i<board.length;i++){
    if(!board[i])continue;
    const [x,y]=g.p(i),u=g.index([x+v[0],y+v[1]]);
    if(u!=null&&!board[u])return false;
  }
  return true;
}
const complete=(board,paths)=>paths.some(path=>board[path[0]]&&path.every(i=>board[i]===board[path[0]]));
const field=g=>[g.n,g.m,g.through].join('/');


// Infer corresponding unoccupied marks without using their address,
// their color or the outcome of the current intervention.
export function localIndicators(samples,boards,base){
  if(samples.length<2)return [];
  const pins=[];
  for(const [i,w] of samples[0].entries()){
    if(boards.some(b=>b[i]!==0))continue;
    for(let j=0;j<w.length;j++)if(samples.every(s=>s[i]?.[j]!=null&&s[i][j]!==base))
      pins.push([i,j]);
  }
  return pins;
}
function sign(words,pins){return pins.map(([i,j])=>words[i][j])}
const accepted=(board,paths)=>paths.some(t=>t.every(k=>board[k]===1));
const convert=(items,self)=>items.map(v=>!v?0:v===self?1:-1);
function subscenes(s,terms,boards,focus,paths,proposal){
  const {base,self}=proposal;
  const snapshots=terms.map(t=>t.sample(s));
  const pins=localIndicators(snapshots,boards,base);
  const read=(t,words,board)=>({id:t.id,value:board,holds:accepted(board,paths),
    indicator:sign(words,pins)});
  const before=terms.map((t,j)=>read(t,snapshots[j],boards[j]));
  const parse=rows=>terms.map(t=>{
    const words=t.sample({rows});
    return read(t,words,convert(words.map(w=>letter(w,base)),self));
  });
  return {before,parse,focus,pins};
}

function observePhases(p,film,credit){
  const {before,parse,focus,pins}=p.experiment;
  const states=[];
  let latest;
  for(let at=0;at<(film?.length??0)-(credit?1:0);at++){
    const rows=film[at];
    if(!rows?.[0]?.length)continue;
    const now=parse(rows),scene=now[focus],own=scene.value;
    if(own[p.cell.i]!==1)continue;
    const others=[];
    for(let j=0;j<own.length;j++)if(j!==p.cell.i&&own[j]!==p.board[j])others.push(j);
    // Extra material in flight and flashes crossing the old board are
    // not well-formed settled moves. Do not use a terminal replacement.
    if(others.length>p.rule.reply||others.some(j=>p.board[j]!==0||own[j]!==-1))continue;
    const indicator=!sameEncoding(scene.indicator,before[focus].indicator);
    states.push({at,arrived:true,consequence:others.length>0,indicator,reply:others[0],holds:scene.holds});
    latest=now;
  }
  const last=states.at(-1);
  if(!last)return {status:'unobserved'};
  const timing=handover(states,last.holds);
  const groups=isolateGroup(before,latest,focus,credit);
  return {status:'observed',...timing,windows:states.length,reply:last.reply,holds:last.holds,
    ...groups&&{groups,indicatorSites:pins.length,previous:before.map(t=>t.holds),
      now:latest.map(t=>t.holds),from:before[focus].indicator,to:latest[focus].indicator}};
}

// Pay once for the continuation at each distinct admissible reply.
// The stored continuation is conditional on the complete board after
// the reply, the legal paths and the same topology of accessible sites.
function contingent(q,board,paths,stacks,rule,options){
  if(!q.follow?.replies?.length)return [];
  const branches=[];
  let remaining=options.branchBudget??600000;
  for(const r of q.follow.replies){
    if(remaining<=0)break;
    const state=board.slice();state[q.site]=1;state[r.i]=-1;
    const decision=!r.defeated&&contest(state,paths,stacks,rule.reply,options);
    const future=decision?defend(decision,state,paths,stacks,rule.reply):undefined;
    remaining-=future?.expanded??0;
    branches.push({response:r.i,state,decision:future,defeated:r.defeated});
  }
  return branches;
}

export class Occupation{
  constructor(options={}){this.options=options;this.boundary()}
  boundary(){this.satisfied=new Set();this.failed=false;this.pending=undefined}
  offer(s,menu,rule,local){
    if(!rule||!menu.includes(6)||this.failed)return;
    const all=trellises(s).filter(g=>g.items.length<=100);
    const terms=[...by(all,field).values()].sort((a,b)=>b.length-a.length)[0];
    if(!terms)return;
    const [g]=terms,known=this.known?.field===field(g)?this.known:null;
    const last=terms.some(t=>t.id===local?.id)&&local.responses.at(-1)?.remote===rule.reply?local:null;
    const baseInk=known?.base??last?.empty[0];
    const sets=terms.map(t=>letters(t,s,baseInk));
    if(sets.some(t=>t.base!==sets[0].base))return;
    const colors=sets.map(({items})=>[...new Set(items.filter(Boolean))]);
    if(colors.some(t=>t.length>1+rule.reply))return;
    // A material common to all the initial examples, with enemies
    // absent in at least one, nominates a role before the first trial.
    const possible=colors[0].filter(c=>colors.every(p=>p.includes(c)));
    const role=last&&letter(last.mine,baseInk);
    const self=known?.self??role??(possible.length===1?possible[0]:undefined);
    if(!self||!known&&!role&&terms.length<2)return;
    const boards=sets.map(({items})=>convert(items,self));
    const admissible=unit.slice(1).filter(v=>boards.every(a=>aligned(g,a,v)));
    const gravity=known?.gravity??(g.through!=null&&admissible.length===1?admissible[0]:undefined);
    if(gravity&&!admissible.includes(gravity))return;
    let stretch=known?.stretch??0,paths=ground(g,rule.forms,stretch);
    if(!known){
      while(paths.length&&boards.some(a=>complete(a,paths))){
        paths=ground(g,rule.forms,++stretch);
      }
    }
    if(!paths.length)return;
    const stacks=opportunities(g,gravity);
    const alternatives=[];
    for(const [j,t] of terms.entries()){
      if(this.satisfied.has(t.id)||complete(boards[j],paths))continue;
      const saved=this.pending;
      const reusable=saved?.id===t.id&&saved.reply===rule.reply&&sameEncoding(boards[j],saved.state)&&
        sameEncoding(paths,saved.paths)&&sameEncoding(stacks,saved.stacks);
      const trial=reusable?saved.decision:contest(boards[j],paths,stacks,rule.reply,this.options);
      if(!trial)continue;
      const q=reusable?trial:defend(trial,boards[j],paths,stacks,rule.reply);
      alternatives.push({q,g:t,board:boards[j],base:sets[j].base,self,reusable});
      if(q.ready)break;
    }
    const choice=alternatives.sort((a,b)=>Number(b.q.ready)-Number(a.q.ready)||b.q.score-a.q.score)[0];
    if(!choice)return;
    const {q,g:t,board,base}=choice,cell=t.items[q.site];
    const open=terms.filter(u=>!this.satisfied.has(u.id)).length;
    const proposal={field:field(g),self,gravity,stretch,base};
    let experiment;
    if(this.options.handoverTests){
      experiment=subscenes(s,terms,boards,terms.indexOf(t),paths,proposal);
      experiment.branches=contingent(q,board,paths,stacks,rule,this.options);
      experiment.paths=paths;experiment.stacks=stacks;
    }
    return {command:{d:6,p:cell.p},g:t,board,proposal,open,cell,rule,...experiment&&{experiment},
      proof:{law:rule.op,shapes:rule.forms,examples:rule.n,stretch,gravity,
        ...experiment&&{reactionPlan:{focus:experiment.focus,groups:terms.length,reused:!!choice.reusable,
          markers:experiment.pins,prior:experiment.before.map(t=>t.holds),
          variants:experiment.branches.map(({response,decision,defeated})=>({response,defeated,
            next:decision?.site,ready:decision?.ready,expanded:decision?.expanded}))}},
        instances:paths.length,open,reply:rule.reply,...q},terminal:q.ready&&open===1};
  }
  effect(p,n){
    if(!n)return;
    const {self,base}=p.proposal;
    const {items}=letters(p.g,n,base);
    const board=convert(items,self);
    const changes=board.flatMap((v,i)=>i!==p.cell.i&&v!==p.board[i]?[i]:[]);
    const response=changes.every(i=>!p.board[i]&&board[i]===-1);
    const reply=response&&changes.length===1?changes[0]:undefined;
    const witness=p.proof.follow?.replies.find(t=>t.i===reply);
    return {placed:board[p.cell.i]===1,response,others:changes.length,reply,
      enabled:witness?.enabled,continuation:witness?.next};
  }
  observe(p,n,credit,film){
    const observed=this.effect(p,n);
    const {ready}=p.proof;
    const local=observed?.placed&&observed.response&&observed.others===(ready?0:p.rule.reply);
    const matches=!p.proof.follow||ready||!!observed?.continuation;
    const ok=p.terminal?credit:!credit&&local&&matches;
    if(ok)this.known=p.proposal;
    if(ready&&ok)this.satisfied.add(p.g.id);
    if(!ok)this.failed=true;
    this.pending=undefined;
    if(!p.experiment)return {ok,observed};
    const phases=observePhases(p,film,credit);
    const branch=p.experiment.branches.find(t=>t.response===observed?.reply);
    if(ok&&branch?.decision&&phases.order==='successive'&&phases.reply===branch.response){
      const {paths,stacks}=p.experiment;
      this.pending={...branch,id:p.g.id,reply:p.rule.reply,paths,stacks};
      phases.prepared=branch.decision.site;
    }
    return {ok,observed,phases};
  }
}
