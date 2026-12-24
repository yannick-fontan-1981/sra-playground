import {Investigation,licensed,numberOf,act} from './law-program.mjs';
import {arena,readPursuit} from './pursuit-view.mjs';
import {motionFamilies,compareRoutes,margins,loadMotion,responses,nextPursuit,pursuitKey,intercept} from './pursuit-search.mjs';
const objects=s=>[s.grip,s.blocks];
const agents=s=>s.prey.map(t=>[t.p,t.ink]);
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function decisionPhase(m,s,d,after){
  if(d===5)return s.grip<0?'test-coupling':'release-and-compare';
  if(s.grip>=0)return 'transport';
  if(s.prey.some(t=>t.p===after.p))return 'contact';
  if(after.blocks!==s.blocks)return 'reshape-exits';
  return 'guide';
}
function repairPoint(m,remaining){
  for(let back=1;back<=m.history.length&&back<remaining;back++){
    const {s,d}=m.history.at(-back);
    const plan=intercept(m,s,remaining-back,2,6000);
    if(plan.steps?.length&&plan.steps[0]!==d)return back;
  }
}
export class ReactiveInterception extends Investigation {
  constructor(k){
    super(k,'reactive-interception');
    this.leaps=new Set();
    this.families=motionFamilies();
    this.order=this.families[0].order;
  }
  recognize(b){
    if(![1,2,3,4,5].every(i=>licensed(b,i))||licensed(b,6))return;
    const m=arena(b.rows);
    if(!m)return;
    return {...m,leaps:this.leaps,reaction:this.families[0],gripOrder:this.order,
      history:[],excluded:new Set(),testCarry:!this.experience.get('transport')};
  }
  decide(m,b){
    if(m.lost)return;
    m.plan??=compareRoutes(m,m.state,b.left);
    const plan=m.plan,s=m.state;
    if(!plan?.steps.length)return;
    const d=plan.steps[0],after=nextPursuit(m,s,d);
    if(!after)return;
    const purpose=decisionPhase(m,s,d,after);
    const free=margins(m,s),future=margins(m,after);
    const prior=this.experience.get('transport');
    const law=after.grip>=0||s.grip>=0?'attachment':plan.access?'alternative':'containment';
    return {command:act(d===5?5:m.axes[d-1]),cost:plan.steps.length,strength:0.985,law,
      evidence:{purpose,options:plan.options,access:plan.access,free,future,remaining:plan.steps.length,
        transport:prior??'unverified',alternatives:this.families.length,
        reaction:m.reaction,passage:[...m.leaps],controls:!!this.experience.get('controlled')},
      forecast:{p:after.p,blocks:objects(after),targets:agents(after),complete:!after.prey.length}};
  }
  foresee(m,b,c){
    const d=m.action=numberOf(c)===5?5:m.axes.indexOf(numberOf(c))+1;
    if(!d)return;
    const s=m.state,t=m.forecast=nextPursuit(m,s,d)??s;
    const prior=this.experience.get('transport');
    const tests=[
      {relation:'controlled-step',expect:t.p,read:v=>v?.p,laws:['containment','alternative'],
        coherences:['C05','C09','C13'],rival:'the other mover is the cursor'},
      {relation:'flee-or-remain',expect:agents(t),read:v=>v&&agents(v),prior:this.experience.get('reaction'),
        laws:['containment','alternative'],coherences:['C05','C09','C13','C15','C28'],
        rival:'motion by a clock, a route or a different distance'},
      {relation:'contact-and-escape',expect:!t.prey.length,onCredit:true,read:(_,n,credit)=>credit,
        laws:['alternative','containment'],coherences:['C13','C15','C28'],
        prior:s.prey.some(o=>m.leaps.has(o.ink))?this.experience.get('passage'):undefined,
        rival:'a contact enables an escape through the vacated place or only one contact is required'}
    ];
    if(d===5||s.grip!==-1||!equal(s.blocks,t.blocks))
      tests.push({relation:'offset-and-attachment',expect:objects(t),read:v=>v&&objects(v),prior,
        laws:['attachment'],coherences:['C08','C11','C17','C25'],
        rival:'a selection changes appearance only, or contact merely pushes'});
    return tests;
  }
  perceive(m,b,c,next,credit){
    if(!credit)return readPursuit(m,next.rows);
  }
  revise(m,b,c,next,credit,own,v,results){
    if(credit)return {objective:'credited'};
    const s=m.state,d=m.action,t=m.forecast;
    if(!v||!d||!t){m.lost=true;return}
    const ref=next.o.observation_ref;
    m.history.push({s,d,hash:b.o.frame_hash});
    m.state=v;
    const notes=[];
    if(v.p!==s.p&&t.p===v.p)this.experience.set('controlled',results[0].proof);
    const moved=results[3];
    if(moved?.matched&&s.grip>=0&&v.grip>=0&&s.p!==v.p&&s.p-s.grip!==s.p-v.p){
      this.experience.set('transport',moved.proof);m.testCarry=false;
      notes.push({transport:moved.proof,offset:v.grip-v.p});
    }
    const intercepted=s.prey.find(x=>v.p===x.p);
    if(intercepted&&v.prey.length===s.prey.length&&!m.leaps.has(intercepted.ink)){
      const survivor=v.prey.find(o=>o.ink===intercepted.ink&&o.p===s.p+s.p-v.p);
      if(survivor){
        const claim=this.k.expect({scope:this.name,subject:survivor.ink,
          relation:'flees-behind-contact',object:true,when:{vacated:true},
          alternative:'all contacts capture immediately'});
        const proof=this.k.justify(claim,true,{kind:'survived-contact',ref,from:v.p,via:s.p,to:survivor.p});
        this.experience.set('passage',proof);m.leaps.add(survivor.ink);
        m.plan=undefined;
        // A failed transition identifies a branch point. The next decision
        // exposes the available restoration controls to Recovery.
        const back=own?repairPoint(m,next.left):undefined;
        if(back){
          const cut=m.history.at(-back);
          m.excluded.add(pursuitKey(cut.s)+'/'+cut.d);
          return {learned:true,blocked:true,reason:'contact opened an escape through the vacated cell',back,proof};
        }
      }
    }
    const move=loadMotion(m,s,d,2,m.gripOrder);
    if(move&&move.p===v.p&&equal(objects(move),objects(v))){
      const retained=this.families.filter(f=>equal(agents(responses(m,s,move,f)),agents(v)));
      if(retained.length){
        if(retained.length<this.families.length)notes.push({families:retained.length});
        this.families=retained;
        m.reaction=retained[0];
        if(results[1].matched&&s.prey.some(t=>!v.prey.some(o=>o.p===t.p)))
          this.experience.set('reaction',results[1].proof);
      }
    }else if(d===5&&s.grip===-1&&v.grip>=0){
      const h=m.adj[s.p].indexOf(v.grip);
      if(h>=1)m.gripOrder=this.order=[h,...m.gripOrder.filter(i=>i!==h)];
    }
    if(pursuitKey(v)===pursuitKey(s))m.excluded.add(pursuitKey(s)+'/'+d);
    if(!own||results.some(r=>r.matched===false))m.plan=undefined;
    else m.plan?.steps.shift();
    return {learned:true,notes};
  }
  restore(m,b,control){
    const index=control.host==='reset'?0:m.history.length-1;
    const saved=m.history[index];
    if(!saved||saved.hash!==b.o.frame_hash)return false;
    m.state=saved.s;m.history.length=index;
    m.plan=undefined;m.lost=false;
    return true;
  }
}
