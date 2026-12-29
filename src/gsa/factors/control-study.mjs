// An intended operation, the pressed control and the observed effect
// are three different facts. If two contrasted observations contradict
// the conventional readings, investigate the alphabet before abandoning
// a plan. A controlled restart, when available, consumes one real input.
import {dictionaries} from './permutation.mjs';
import {partitionBy} from './opportunity.mjs';
import {Meanings,changes,directions} from './control-alphabet.mjs';
import {scan} from './scene.mjs';
import {bindingSpace,inquiry,recall} from './functional-bindings.mjs';
import {poseChanges} from './turning-motion.mjs';

export function readCommand(before,after,pose){
  const delta=pose?poseChanges(before,after):undefined;
  const reading=changes(before,after,delta);
  const turns=delta?.groups?.map(({a,b,d,turns})=>({from:a.p,to:b.p,parts:a.parts.length,d,turns}));
  return {reading,turns};
}

function strongest(row){
  const top=Math.max(...row);
  if(top<=0||row.filter(v=>v===top).length!==1)return;
  return row.indexOf(top);
}
export function contradictions(tables){
  const pairs=[];
  for(const i of tables[0].keys()){
    const rows=tables.map(a=>a[i]);
    const j=strongest(rows[0]);
    if(j==null||j===i||!rows.every(t=>!t[i]&&strongest(t)===j))continue;
    pairs.push([i,j]);
  }
  return new Set(pairs.map(t=>t[1])).size>=2?pairs:[];
}

// Allow a distinct number of meanings and controls. Censored outcomes
// do not license rejection of an assignment. Keep every equally good
// dictionary in either interpretation while planning a diagnostic.
export function askChannel(charts,tries,unavailable=new Set(),threshold=8){
  const initial=charts[0];
  const permitted=initial.fit.extra.map((row,i)=>row.map((_,j)=>
    charts.some(t=>t.fit.extra[i][j]<threshold)));
  const {answers,truncated}=dictionaries(permitted);
  if(truncated||!answers.length)return;
  let best;
  for(const i of permitted.keys()){
    if(unavailable.has(i))continue;
    const {counts,separation,worst}=partitionBy(answers,p=>p[i]);
    const support=Math.min(...charts.map(q=>q.count[i]));
    // A single response can be a coincidence. A second test still
    // matters when only one dictionary remains.
    const value=(separation+1/(1+support))/(1+tries[i]);
    if(!best||value>best.value)best={i,value,worst,possible:[...counts.keys()],n:answers.length};
  }
  return best;
}
export const signature=b=>[b.o.frame_hash,b.o.state,b.o.levels_completed,b.o.available_action_refs.join()].join('/');
export const four=b=>directions.every(d=>b.o.available_action_refs.includes('ACTION'+d));
export class ControlStudy{
  constructor(meaning,{restart=true,functions=false,pose=false,challenge=false}={}){
    this.functions=functions;this.pose=pose;this.challenge=challenge;
    if(!(meaning instanceof Meanings))throw Error('Missing interpretations');
    this.meaning=meaning;
    this.restart=restart;
    this.spent=new Set();
  }
  boundary(){this.active=undefined;this.start=undefined;this.trial=undefined;this.review=false;this.replan=false}
  // Feedback has the visual result but may omit host controls. Check the
  // current menu and remaining cost only when a new gesture is requested.
  consider(intent,refuted){this.review=true;this.lastIntent=intent;this.refuted=refuted}
  bindings(){
    return this.functions?bindingSpace(this.charts().map(t=>t.mass)):undefined;
  }
  initial(b,estimate){
    this.start??={signature:signature(b),price:Math.max(1,estimate??0),level:b.o.levels_completed};
  }
  charts(){
    return this.meaning.opinions();
  }
  investigate(b){
    const start=this.start;
    if(!start||this.active||this.spent.has(start.signature)||b.o.state!=='NOT_FINISHED'||!four(b)||
        start.level!==b.o.levels_completed||!b.canReset||b.left<=start.price+1)return;
    let initial=contradictions(this.charts().map(t=>t.mass));
    const space=this.bindings();
    if(!initial.length&&space?.displaced.length&&!this.reconsider&&!space.contested.length&&
       (!this.challenge||this.refuted)){
      // A first discrepancy warrants a discriminating question, not
      // an immediate transfer. Ask while a recovery is affordable.
      const active=space.displaced.filter(({input:i,observed:j})=>
        this.charts().every(t=>!t.mass[i][i]&&(!t.count[i]||strongest(t.mass[i])===j)));
      const supported=space.supported||active.some(({input:i})=>
        this.charts().some(t=>t.count[i]>1)||this.charts().length>1&&this.charts().every(t=>t.count[i]));
      if(active.length&&(!this.challenge||supported))initial=active.map(t=>[t.input,t.observed]);
    }
    if(!initial.length)return;
    this.spent.add(start.signature);
    this.reconsider=true;
    this.active={initial,tested:0,tries:[0,0,0,0],idle:new Set(),start};
  }
  advise(intent){
    const q=this.meaning.advise(intent);
    if(!this.reconsider||q.key)return q;
    const decision=recall(this.bindings(),intent-1);
    if(decision)return {...q,key:decision.input+1,provisional:true,binding:decision};
    // An existing probe can also test an unresolved input. Never press
    // a known incompatible key just because its label used to match.
    const readings=this.charts().map(chart=>chart.choices(intent).tied);
    const common=readings[0].filter(d=>readings.every(set=>set.includes(d)));
    if(!common.length||common.includes(intent)&&common.length>1)return q;
    const cost=d=>this.charts().reduce((s,t)=>s+t.count[d-1],0);
    const key=common.sort((a,b)=>cost(a)-cost(b))[0];
    return {...q,key,provisional:true,possible:common};
  }
  propose(b){
    if(this.trial)throw Error('Outstanding investigation');
    if(this.review){this.review=false;this.investigate(b)}
    if(!this.active)return;
    const {start,tries,initial,idle,tested}=this.active;
    const left=b.left-start.price-1;
    const source=b.o.observation_ref;
    if(this.active.reverse&&left>0&&b.canUndo){
      const {signature:expected,i}=this.active.reverse;
      this.active.reverse=undefined;
      this.trial={source,reverse:expected,i};
      return {host:'undo',source,strategy:'reconsider',restoration:{
        reason:'isolateUnexplainedResponse',question:{initial,tested,control:i+1},
        expected:expected.split('/')[0]}};
    }
    this.active.reverse=undefined;
    const assigned=directions.map(d=>this.meaning.advise(d).key??null);
    const confirmed=assigned.filter(Boolean).length;
    const resolved=directions.every(d=>this.charts().every(t=>t.choices(d).key!=null)&&
      new Set(this.charts().map(t=>t.choices(d).key)).size===1);
    const space=this.bindings();
    const candidate=left>0&&tested<directions.length*2&&confirmed<directions.length&&!resolved&&four(b)&&
      b.o.state==='NOT_FINISHED'&&(space?inquiry(space,{remaining:b.left,reserve:start.price+1,
        denied:idle,attempts:tries,seek:this.lastIntent-1}):askChannel(this.charts(),tries,idle));
    const evidence={initial,assigned,reserve:start.price,tested,...space&&{bindings:space.answers.length,
      constant:space.unknownConstant,contrast:space.supported}};
    if(candidate){
      const pressed=directions[candidate.i];
      this.trial={source,b,candidate,pressed};
      const meaningTest={...evidence,pressed,candidate};
      return {action:{action_ref:'ACTION'+pressed,data:{}},source,strategy:'factorized',prediction:true,
        modeling:{question:{relation:'distinguishControls',meaningTest,terms:[],hypotheses:[]}}};
    }
    if(!this.restart||!b.canReset||b.left<=start.price||start.level!==b.o.levels_completed||
       signature(b)===start.signature||!tested&&!confirmed){
      // Observations made outside an existing plan invalidate its stale
      // prefix even if a cycle returned to the same visible arrangement.
      this.replan=tested>0;
      this.active=undefined;
      return;
    }
    this.trial={source,restart:start.signature};
    return {host:'reset',source,strategy:'reconsider',
      restoration:{reason:'replanAfterControlTest',question:evidence,expected:start.signature.split('/')[0]}};
  }
  learn(next){
    const t=this.trial;
    this.trial=undefined;
    if(!t||next.o.observation_ref===t.source)throw Error('Unpaired control test');
    if(t.restart){
      this.boundary();
      return {restart:true,exact:t.restart===signature(next)};
    }
    if(t.reverse){
      const exact=t.reverse===signature(next);
      if(exact)this.active.idle.add(t.i);
      else this.active.tested=directions.length*2;
      return {undo:true,exact};
    }
    const {b,pressed,candidate}=t;
    const credit=next.o.levels_completed>b.o.levels_completed;
    const changed=next.o.frame_hash!==b.o.frame_hash;
    const {reading,turns}=changed&&!credit&&next.o.state==='NOT_FINISHED'?
      readCommand(scan(b.rows),scan(next.rows),this.pose):{reading:[]};
    const naming=this.meaning.note(pressed,reading);
    const {idle,tries}=this.active;
    if(changed&&naming)idle.clear();else idle.add(candidate.i);
    tries[candidate.i]++;
    this.active.tested++;
    if(credit)this.boundary();
    else if(changed&&!naming)this.active.reverse={signature:signature(b),i:candidate.i};
    const observed=[...new Set(reading.map(t=>t.heading-1))];
    const matched=observed.length===1?candidate.possible.includes(observed[0]):null;
    return {pressed,credit,changed,naming,observed,matched,...turns&&{turns}};
  }
}
