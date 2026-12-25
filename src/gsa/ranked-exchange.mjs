import {click,Investigation,licensed} from './law-program.mjs';
import {readTransport,readLoads} from './transport-display.mjs';
import {shiftCarrier} from './transport.mjs';
import {arrange} from './exchange-waves.mjs';
import {contract,projection,receipt,outcomes,scopedQuestions} from './exchange-observations.mjs';

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const proofKey=t=>t.relation==='predicted-under-load'?null:t.relation;
function position(m,s,left){
  return left>0?arrange(contract(m,s),s,left,m.options):undefined;
}

// A visible marked vacancy is direct evidence. A compatible box on a
// terminal rank can mask either a marked or an unmarked support. Keep
// that guess revisable. Never infer a requirement from passing stock.
export function exposedDemands(chart,seen){
  const labels=new Map(chart.goals.map(g=>[g.k,g.want]));
  for(const [k,t] of seen.shown){
    if(t>0)labels.set(k,t);
    else labels.delete(k);
  }
  for(const [k,v]of seen.last.marks.entries())if(v<0&&!labels.has(k))labels.set(k,-1);
  const goals=[...labels].map(([k,want])=>({k,want})).sort((a,b)=>a.k-b.k);
  return {...chart,goals,forms:seen.last.forms};
}
export class RankedExchange extends Investigation{
  constructor(k,options={}){super(k,'ranked-exchange');this.options=options}
  recognize(b){
    if(!licensed(b,6))return;
    let chart=readTransport(b.rows);
    const seen=chart&&readLoads(b.rows,chart);
    if(!seen)return;
    chart=exposedDemands(chart,{last:seen,shown:new Map(seen.marks.flatMap((v,i)=>
      !seen.state.slots[i]?[[i,v]]:[]))});
    chart.choices=new Map();
    return {chart,point:seen.point,s:seen.state,initial:seen.state,history:[],
      infer:this.options.infer!==false,options:this.options,rejected:new Set()};
  }
  decide(m,b){
    if(m.stopped)return;
    const p=m.plan??=position(m,m.s,b.left);
    if(!p?.steps.length||p.steps.length>b.left)return;
    const a=p.steps[0],pt=shiftCarrier(m.chart,m.s,a.i,a.q);
    if(!pt||m.rejected.has(JSON.stringify([m.s,a.i,a.q])))return;
    const command=click(m.point(pt)),z=projection(m,command);
    if(!z||z.move?.i!==a.i||z.move?.q!==a.q)return;
    return {command,cost:p.steps.length,strength:.997,
      law:p.discover?'reservation':z.waves.length?'transmission':'passage',
      evidence:{stock:m.s.slots,required:m.chart.goals,projected:z.chart.goals,explore:p.discover,
        steps:p.steps,attempts:p.attempts,move:z.move,waves:z.waves,
        liftToDiscover:z.exposed.map(t=>t.k)},
      forecast:{poses:z.state.x,stock:z.state.slots,complete:z.goal}};
  }
  foresee(m,b,c){
    m.candidates=outcomes(m,c);
    return scopedQuestions(m,m.candidates).map(t=>({...t,prior:this.experience.get(proofKey(t))}));
  }
  perceive(m,b,c,n,w){return receipt(m,n,w)}
  revise(m,b,c,n,w,own,v,checks){
    const s=m.s;
    const supported=m.candidates.filter(q=>same(q.trace,v?.trace));
    const z=supported.length===1?supported[0]:m.candidates.length===1?m.candidates[0]:undefined;
    if(supported.length===1)for(const [key,choice]of supported[0].choices)m.chart.choices.set(key,choice);
    if(!supported.length&&m.chart.choices.size)m.chart.choices.clear();
    for(const t of checks)if(t.matched&&proofKey(t)){
      if(t.relation==='synchronous-lifts'&&!t.actual.length)continue;
      if(t.relation==='all-demands'&&!w)continue;
      this.experience.set(proofKey(t),t.proof);
    }
    if(w)return;
    m.history.push(s);
    const old=m.chart;
    if(v){
      m.s=v.last.state;
      m.chart=exposedDemands(m.chart,v);
    }
    const changed=!same(old.goals,m.chart.goals);
    const wrong=checks.some(t=>t.matched===false);
    if(checks.some(t=>t.relation==='predicted-under-load'&&t.matched===false))m.infer=false;
    if(!v||wrong||!own||changed)m.plan=undefined;
    else if(m.plan){
      m.plan={...m.plan,steps:m.plan.steps.slice(1)};
      if(!m.plan.steps.length)m.plan=undefined;
    }
    if(!v||wrong&&!same(z?.state,m.s)){
      m.stopped=true;
      if(z?.move)m.rejected.add(JSON.stringify([s,z.move.i,z.move.q]));
      if(own)return {blocked:true,learned:true,back:1,reason:'the measured exchange diverged from the route'};
    }
    if(own&&changed&&n.canUndo&&n.left>1){
      const current=position(m,m.s,n.left);
      const prior=position(m,s,n.left-1);
      if(prior?.steps.length&&(!current||prior.steps.length+1<current.steps.length))
        return {blocked:true,learned:true,back:1,reason:'use exposed marks from the earlier configuration at lower cost'};
      m.plan=current;
    }
  }
  restore(m,b,op){
    const expected=op?.host==='reset'?m.initial:m.history.pop();
    const observed=readLoads(b.rows,m.chart);
    if(!expected||!same(observed?.state,expected))return false;
    if(op?.host==='reset')m.history=[];
    m.s=expected;m.plan=undefined;m.stopped=false;
    return true;
  }
}
