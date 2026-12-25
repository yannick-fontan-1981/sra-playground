import {act,Investigation,numberOf,range} from './law-program.mjs';
import {readBasis,orientations} from './visual-axes.mjs';
import {readEchoes,decodeChronology} from './echo-apparatus.mjs';
import {jointTick,beginning,openings,exposed} from './joint-tick.mjs';
import {chart,services,edgeId} from './echo-plan.mjs';
import {bar,clockQuestions,readClock} from './echo-projection.mjs';

export class RecordedService extends Investigation{
  constructor(k,options={}){super(k,'recorded-service');this.options=options}
  recognize(b){
    if(b.o.available_action_refs.slice().sort().join()!=='ACTION1,ACTION2,ACTION3,ACTION4,ACTION5')return;
    const basis=readBasis(b.rows);
    if(!basis||basis.reverseX==null)return;
    const {local,axes,point}=orientations(b.rows,basis).next().value;
    const g=readEchoes(local);
    if(!g)return;
    const v=decodeChronology(g,local);
    if(v?.phase!==0||v.actor!==g.origin||v.other!==g.other||v.moved.some(Boolean))return;
    return {g,basis,axes,point,state:beginning(g),spent:0,history:[],denied:new Set(),
      rates:this.period?[this.period]:range(g.width).map(i=>i+1)};
  }
  decide(m,b){
    if(m.stop)return;
    const s=m.state,g=m.g;
    if(!m.plan?.path?.length||m.plan.path.length>b.left){
      m.plan=chart(g,s,b.left,this.options,m.denied);
      if(!m.plan.path)return;
      m.cursor=0;m.calendar=services(g,s,m.plan.path);
    }
    const {path,expanded,jobs,cut}=m.plan;
    const e=path[0],t=e.s;
    const law=e.d===5?'transmission':t.q||t.echoes.length?'bridge':'retrigger';
    return {law,command:act(m.axes[e.d-1]??e.d),cost:path.length,strength:.998,
      evidence:{expanded,jobs,cut,slots:g.hud.slots.length,phase:s.histories.length,
        paid:m.spent,tick:s.tick,at:s.p,other:s.q,directionFrom:s.back,latches:s.bits,
        recordings:s.histories.map(a=>a.map(q=>q.d).join('')),expectedInputs:path.map(a=>a.d).join(''),
        prepared:m.calendar.filter(v=>v.after>m.cursor).map(t=>({...t,after:t.after-m.cursor}))},
      forecast:{actor:t.p,echoes:t.echoes,other:t.q,open:openings(g,t),kind:e.kind,won:e.won}};
  }
  foresee(m,b,c){
    const id=numberOf(c),d=id===5?5:m.axes.indexOf(id)+1;
    m.test=jointTick(m.g,m.state,d,this.options);
    return clockQuestions(m,m.test).map(q=>({...q,prior:this.experience.get(q.relation)}));
  }
  perceive(m,b,c,n,w){return readClock(m,n,w,m.test.d===5)}
  revise(m,b,c,n,w,own,o,checks){
    const e=m.test,s=m.state;
    m.history.push(s);m.spent++;
    for(const q of checks)if(q.matched)this.experience.set(q.relation,q.proof);
    if(o){
      const valid=r=>bar(m.g,m.spent,r)===o.shown;
      m.rates=m.rates.filter(valid);
      if(!m.rates.length)m.rates=range(m.g.width).map(i=>i+1).filter(valid);
      if(m.rates.length===1)this.period=m.rates[0];
    }
    if(w)return;
    const bad=!o||checks.some(t=>t.matched===false&&t.relation!=='command-debit');
    if(bad){
      m.denied.add(edgeId(s,e.d));m.stop=true;
      if(own&&n.canUndo)return {blocked:true,learned:true,back:1,reason:'replay or timed service contradicted the joint forecast'};
      return;
    }
    m.state=e.s;
    if(m.plan?.path?.[0]?.d===e.d){m.plan.path.shift();m.cursor++}
    else {m.plan=undefined;m.cursor=0}
    return {tick:m.state.tick,paid:m.spent,phase:m.state.histories.length,roles:m.state.echoes};
  }
  restore(m,b,op){
    const reset=op?.host==='reset',s=reset?beginning(m.g):m.history.pop();
    if(!s)return false;
    const o=decodeChronology(m.g,orientations(b.rows,m.basis).next().value.local);
    if(o?.actor!==s.p||o.phase!==s.histories.length||o.echoes.join()!==exposed(s).join()||
      (s.q===null?'absent':s.q)!==o.other||openings(m.g,s).join()!==o.moved.join())return false;
    if(reset)m.history=[];
    m.state=s;m.spent=reset?0:m.spent-1;m.plan=undefined;m.stop=false;
    return true;
  }
}
