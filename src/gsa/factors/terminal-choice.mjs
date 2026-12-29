// Predict completion separately from ordinary activity. Generate
// higher-order conditions only when the first stage still leaves a
// viable ambiguity. All candidates come from the current public menu.
import {features,nextContext,interior,quality,assess} from './response-learning.mjs';
import {TerminalMemory,terminalRules,votes} from './terminal-conditions.mjs';
import {opKey} from './effects.mjs';
export const terminalCounts=()=>Object.fromEntries(
  'calls warm considered eligible partial wide tested laws votes competing disputed altered helped early failed delayed observed wins matched repeated rejected unknown'.split(' ').map(k=>[k,0]));
const difference=a=>Math.max(...a)-Math.min(...a);

export function selectTerminal(memory,proposals,prior,{always=false,limit=30}={}){
  const fixed=proposals.map(f=>assess(prior,undefined,f).fixed);
  const first={scores:fixed,changed:false,count:0,tested:0,votes:0,wide:false,opportunity:false};
  if(!memory.cases||memory.rows.length<3||proposals.length<2)return first;
  const highest=Math.max(...fixed),eligible=fixed.map(q=>q>=highest-.14);
  const shortlist=proposals.flatMap((_,i)=>eligible[i]?[i]:[]);
  if(!always&&shortlist.length<2)return first;
  const flags=always?undefined:terminalRules(memory.rows,{onlyFlags:true,pairs:0});
  const cheap=always?[]:proposals.map(f=>votes(flags.unique,f,[3])[0]);
  const plausible=shortlist.map(i=>cheap[i]?.score);
  const conflict=!always&&difference(plausible)>.08;
  const ambiguous=!always&&Math.max(...plausible)>.08&&
    (conflict||difference(shortlist.map(i=>fixed[i]))<.06);
  const wide=always||ambiguous;
  const tree=wide?terminalRules(memory.rows,{previous:flags}):flags;
  const advice=wide?proposals.map(f=>votes(tree.unique,f,[limit])[0]):cheap;
  const hints=advice.map(t=>t.score);
  const opportunity=always||wide&&difference(hints)>.10&&Math.max(...hints)>.10;
  const scores=fixed.map((x,i)=>opportunity&&(always||eligible[i])?x+.5*hints[i]:x);
  return {scores,changed:difference(hints)>.001,count:tree.unique.length,
    tested:tree.tested+(wide&&flags?flags.tested:0),wide,conflict,opportunity,
    hints,votes:cheap.concat(wide?advice:[]).reduce((n,t)=>n+t.count,0)};
}

const ordinary=p=>p&&!p.route&&['responseTo','response','activation'].includes(p.relation);
export class TerminalChoice{
  constructor(prior,counts=terminalCounts()){
    this.prior=prior;this.counts=counts;this.memory=new TerminalMemory();this.boundary();
  }
  boundary(){
    this.previous=undefined;this.seen=new Set();this.pending=undefined;
  }
  decide(s,initial,options,left,tried,actual){
    const m=this.counts;
    this.terminalRank=undefined;
    m.calls++;this.seen.add(interior(s.rows));
    if(!this.memory.cases||!options||!ordinary(initial)||left<1)return;
    m.warm++;
    const ordered=[initial],keys=new Set([opKey(actual(initial.command,initial))]);
    for(const p of options){
      const cost=initial.utility-p.utility;
      if(!ordinary(p)||p.relation!==initial.relation||cost<0||cost>.20||tried(p.command))continue;
      const k=opKey(actual(p.command,p));if(keys.has(k))continue;
      keys.add(k);ordered.push(p);
    }
    if(ordered.length<2)return;
    m.considered+=ordered.length;m.eligible++;
    const args=ordered.map(t=>features(s,actual(t.command,t),this.previous));
    const r=selectTerminal(this.memory,args,this.prior);
    m.tested+=r.tested;m.laws+=r.count;m.votes+=r.votes;
    if(r.tested)m[r.wide?'wide':'partial']++;
    m.disputed+=Number(!!r.conflict);
    if(r.opportunity)m.competing++;
    if(!r.opportunity||!r.changed)return;
    this.terminalRank=new Map(args.map((t,i)=>[opKey(t.command),r.scores[i]]));
    let pick=0,gain=0;
    for(let i=1;i<ordered.length;i++){
      if(r.hints[i]<=r.hints[0]||r.hints[i]<.15)continue;
      const net=r.scores[i]-r.scores[0]-(initial.utility-ordered[i].utility);
      if(net>.12&&net>gain){pick=i;gain=net}
    }
    m.altered+=Number(!!pick);
    if(pick)this.pending=args[pick].command;
    const proof={lessons:this.memory.cases,expanded:r.wide,retained:r.count,
      applications:r.votes,changed:!!pick,gain};
    return {choice:ordered[pick],proof};
  }
  observe(s,c,n,credit,over){
    const m=this.counts,chosen=this.pending&&opKey(this.pending)===opKey(c);
    if(this.pending&&!chosen)m.unknown++;
    this.pending=undefined;
    const outcome=quality(this.seen,n?.rows,credit,over);
    if(outcome==null)return;
    const f=features(s,c,this.previous);
    this.memory.record(f,credit);
    this.previous=nextContext(f,outcome>0,this.previous);m.observed++;
    if(credit)m.wins++;
    if(chosen){
      m.matched++;
      m[credit?'helped':over?'failed':outcome?'delayed':'repeated']++;
      if(this.memory.cases<3)m.early++;
      if(!credit)m.rejected++;
    }
  }
}
