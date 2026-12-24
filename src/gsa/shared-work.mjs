import {Investigation,licensed,numberOf,click,act,range} from './law-program.mjs';
import {button,pointer,readShift,shiftDisplay} from './shift-display.mjs';
import {advanceShift,quantity,settings,masks,TRANSFER,CONSUME,CONVERT} from './work-batch.mjs';
import {calendar} from './work-calendar.mjs';
import {firstSeen,circulation,traceOrigins} from './work-origins.mjs';

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const summary=s=>[s.stock,s.where];
const savings=(m,t)=>m.gauge-Math.floor(m.gauge*m.elapsed/t);
const bound=m=>m.clocks.length?Math.max(...m.clocks)-m.elapsed:m.gauge;
export function observedShift(m,s,charge){
  // An edit should not spend time. Estimate the duration from the
  // completed count of work events and the *visible* reserve only.
  if(!charge)return;
  m.elapsed++;
  m.clocks=m.clocks.filter(t=>t>=m.elapsed&&savings(m,t)===s.reserve);
  if(s.hot.some(Boolean)&&!m.delay.some(Boolean))m.delay.fill(1);
}
export function rationale(m,jobs,stage,index){
  const next=stage.slice(index+1);
  return jobs.map((t,i)=>{
    if(!t)return {purpose:'withhold'};
    if(t.mode===CONSUME)return {purpose:'retire-unit',room:m.state.where[i]};
    if(t.mode===CONVERT)return {purpose:'produce',product:t.arg,room:m.state.where[i]};
    const local=next.findIndex(x=>x.jobs[i]&&x.jobs[i].mode!==TRANSFER);
    const depart=next.findIndex(x=>x.jobs[i]?.mode===TRANSFER);
    return {purpose:'relocate-material-and-operator',to:t.arg,
      nextLocal:local>=0&&(depart<0||local<depart)?local+1:null,usableHere:t.input===m.requires[m.state.where[i]]};
  });
}
export class SharedWork extends Investigation {
  constructor(k){super(k,'shared-work')}
  recognize(b){
    if(!licensed(b,5)||!licensed(b,6)||[1,2,3,4].some(d=>licensed(b,d)))return;
    const m=shiftDisplay(b.rows);
    if(!m||!same(masks(m,m.state),m.state.visible))return;
    m.elapsed=0;m.clocks=range(m.gauge*2).map(i=>i+1);
    m.history=[];m.circulation=circulation(m);m.state.identities=firstSeen(m.state);
    if(this.delay)m.delay.fill(this.delay);
    return m;
  }
  decide(m,b){
    if(m.lost)return;
    const s=m.state;
    if(!m.plan){
      for(const width of [42,180]){
        m.plan=calendar(m,s,b.left,bound(m),width);
        if(m.plan)break;
      }
    }
    const plan=m.plan;
    if(!plan?.steps.length)return;
    const {control,i}=plan.steps[0],{jobs,effort}=plan.path[i];
    if(control&&!s.visible[control[0]].some(([j,col])=>j===control[1]&&col===control[2]))return;
    const command=control?click(pointer(m,...control)):act(5);
    const predicted=advanceShift(m,s,control);
    if(!control&&!same(jobs,predicted.jobs)){m.plan=undefined;return}
    const offsets=m.state.where;
    const batch=traceOrigins(m,s,jobs);
    return {command,cost:plan.steps.length,strength:0.986,
      law:control?'residual':jobs.some(t=>t?.mode===TRANSFER)?'bridge':'reservation',
      evidence:{purpose:control?'edit-missing-field':'execute-shared-turn',control,
        remaining:plan.steps.length,operators:offsets,jobs,funding:batch?.funding,why:rationale(m,jobs,plan.path,i),effort,
        minimumWork:plan.work,turns:plan.turns-i,candidates:plan.branches,elapsed:m.elapsed,clocks:m.clocks.length},
      forecast:{stock:predicted.stock,operators:predicted.where,complete:!quantity(predicted)}};
  }
  foresee(m,b,c){
    const clickMode=numberOf(c)===6;
    const control=clickMode?button(m,c.data.x,c.data.y):null;
    m.charged=numberOf(c)===5;
    const t=m.expected=control||m.charged?advanceShift(m,m.state,control):m.state;
    const work=this.experience.get('turn');
    const facts=[
      {relation:'active-fields',expect:settings(t),read:v=>v&&settings(v),prior:this.experience.get('edit'),
        laws:['residual','alternative'],coherences:['C11','C13','C27','C09','C20','C28'],
        rival:'editing a parameter necessarily activates its row, or an earlier selection must be reissued'},
      {relation:'currently-offered',expect:masks(m,t),read:v=>v?.visible,
        laws:['residual','reservation'],coherences:['C06','C07','C11','C21','C23'],
        rival:'the worker has a permanent skill or controls are fixed across turns'},
      {relation:'local-stock-and-personnel',expect:summary(t),read:v=>v&&summary(v),prior:work,
        laws:['alternative','reservation','bridge','substitution'],
        coherences:['C07','C09','C12','C13','C19','C20','C21','C28'],
        rival:'a transport only moves the item or permits its consumption in the same turn'},
      {relation:'release-window',expect:t.hot,read:v=>v?.hot,prior:this.experience.get('delay'),
        laws:['reservation','substitution'],coherences:['C06','C07','C20','C21','C23'],
        rival:'all activities lock the site, or a field edit restores service'},
      {relation:'units-retired',expect:Math.floor((m.count-quantity(t))*m.gauge/m.count),
        read:v=>v?.progress,laws:['alternative','reservation'],coherences:['C06','C07','C13','C23'],
        rival:'every operation advances the objective'},
      {relation:'empty-stock',expect:!quantity(t),onCredit:true,read:(_,n,credit)=>credit,
        laws:['bridge','reservation','substitution'],coherences:['C07','C12','C20','C21','C28'],
        rival:'operators must be back at their opening sites'}
    ];
    m.origins=m.charged?traceOrigins(m,m.state,t.jobs):m.state;
    if(m.charged&&m.origins){
      facts.push({relation:'reserved-slots',expect:m.origins.contents,read:v=>v?.contents,
        laws:['reservation','bridge'],coherences:['C06','C07','C12','C21','C23','C28'],
        rival:'consume an incoming product or a different local occurrence'});
      facts.push({relation:'service-positions',expect:m.origins.people,
        read:v=>v?.people.every(Boolean)?v.people:undefined,laws:['substitution','reservation'],
        coherences:['C06','C07','C19','C20','C21'],rival:'workers return home or block one another in transit'});
    }
    const debits=[...new Set(m.clocks.map(n=>Math.ceil(m.gauge*(n-m.elapsed-1)/n)))];
    if(!m.charged||debits.length===1)facts.push({relation:'remaining-reserve',expect:m.charged?debits[0]:m.state.reserve,
      read:v=>v?.reserve,laws:['residual','reservation'],coherences:['C11','C21','C27'],
      rival:'one debit per worker or per click'});
    else facts.push({relation:'one-debit',expect:true,read:v=>v&&v.reserve<m.state.reserve,
      laws:['reservation'],coherences:['C07','C21'],rival:'a work event edits settings only'});
    return facts;
  }
  perceive(m,b,c,next,credit){
    if(!credit)return readShift(m,next.rows);
  }
  revise(m,b,c,next,credit,own,v,results){
    if(credit)return {objective:'credited'};
    if(!v){m.lost=true;return}
    m.history.push({state:m.state,elapsed:m.elapsed,hash:b.o.frame_hash});
    v.configs.forEach((t,i)=>t.paused=t.mode<0&&m.expected.configs[i].paused);
    const failed=results.some(t=>t.matched===false),changed=results[3].matched===false;
    observedShift(m,v,m.charged);
    if(changed&&v.hot.some(Boolean)){
      this.delay=1;
      const claim=this.k.expect({subject:this.name,scope:this.bound,relation:'refractory-after-use',
        object:v.hot.map(Boolean),alternative:'reuse immediately'});
      this.experience.set('delay',this.k.justify(claim,true,{kind:'visible-cooling',ref:next.o.observation_ref}));
    }
    if(results[2].matched&&m.charged)this.experience.set('turn',results[2].proof);
    if(!m.charged&&results[0].matched)this.experience.set('edit',results[0].proof);
    v.identities=same(v.contents,m.origins?.contents)?m.origins.identities:firstSeen(v);
    m.state=v;
    if(!own||failed)m.plan=undefined;
    else m.plan?.steps.shift();
    return {learned:true,turn:m.elapsed,possibleDurations:m.clocks.length};
  }
  restore(m,b,control){
    const i=control.host==='reset'?0:m.history.length-1,saved=m.history[i];
    if(!saved||saved.hash!==b.o.frame_hash)return false;
    m.history.length=i;m.state=saved.state;m.elapsed=saved.elapsed;m.lost=false;m.plan=undefined;
    return true;
  }
}
