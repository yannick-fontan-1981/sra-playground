// Counterfactuals supplied by a planner can identify its interface even
// when a gesture moves no object in the direction printed on the button.
// A label denotes an equivalence class of *visible* predictions in a
// single scene, never a physical key or an expected solution.
import {PairedControls} from './paired-controls.mjs';
import {signature} from './control-study.mjs';
import {movementVocabulary} from './role-controls.mjs';
import {roleExperiment} from './role-experiment.mjs';
import {directions} from './control-alphabet.mjs';
import {scan} from './scene.mjs';

export function partitionEffects(model,intent){
  if(model?.expected==null||!directions.includes(intent))return;
  const projections=directions.map(d=>model.predict(d));
  if(projections[intent-1]!==model.expected)return;
  const classes=[...new Set(projections.filter(x=>x!=null))];
  if(classes.length<2)return;
  const label=v=>{const i=classes.indexOf(v);if(i>=0)return i};
  const outcomes=projections.map(label);
  // Retain only a few local class numbers in long-lived evidence.
  const context=localClasses(outcomes);
  return {outcomes,context,distinct:classes.length,measure:s=>label(model.read(s))};
}
const localClasses=labels=>({forecast:d=>labels[d-1]});
const readings=record=>record.filter(t=>t.observed!=null);
const lines=(record,choices,seek,budget)=>roleExperiment(movementVocabulary,readings(record),seek,choices,budget);

// Compare the same command through possibly different views or levels.
// If an observation is incompatible with every hypothesis, suspend only
// the contested correspondence. Neither a new experiment nor a past one
// can erase a role that is unrelated to that command.
export class ProjectedControls extends PairedControls{
  constructor(m,options){
    super(m,options);
    this.acquire=!!options.projectedTransfer;
    this.diagnose=!!options.projectedInquiry;
    this.log=[];this.ordinary=new Set();
    this.metrics=Object.fromEntries('offered simulated shared incompatible unobserved missing passed displaced probes attempts transfers recalled late withdrawn invalidated verified measured unknown inferred corroborated disputed'.split(' ').map(k=>[k,0]));
  }
  prepare(p){
    const m=p.meaning,t=p.plan?.trialInference;
    if(!m||m.input||m.key&&!m.provisional||!t?.future||t.terminal||
       t.proof?.phase!=='projection'||!p.plan.study?.publicAlternatives)return;
    const r=this.metrics;r.offered++;
    const map=partitionEffects(p.plan.study.publicAlternatives(t),m.intent);
    if(!map){r.incompatible++;return}
    r.simulated++;r.shared+=+(map.distinct<directions.length);
    p.counterfactual=map;
    return {roles:directions,effects:map.outcomes};
  }
  commit(record){
    if(!this.acquire||!record.length)return;
    let history=this.log.slice();
    for(const t of readings(record)){
      const key=t.input;
      const claims=directions.filter(d=>t.context.forecast(d)===t.observed);
      if(!claims.length)continue;
      const past=history.filter(x=>x.input===key);
      const conflicts=past.filter(x=>claims.every(d=>x.context.forecast(d)!=null&&x.context.forecast(d)!==x.observed));
      if(conflicts.length){
        this.metrics.disputed++;
        history=history.filter(x=>!conflicts.includes(x));
        for(const [d,a]of this.assignments){
          if(a.key===key||a.implied){this.assignments.delete(d);this.metrics.withdrawn++}
        }
      }
      history.push(t);
    }
    // Collapse repeated descriptions of one constraint. Repeated names
    // cannot convert absence of evidence into a measured alternative.
    const seen=new Set();
    this.log=history.reverse().filter(t=>{
      const mask=directions.map(d=>{
        const v=t.context.forecast(d);
        return v==null?'?':v===t.observed?'+':'-';
      }).join('');
      const id=t.input+'/'+mask;
      if(seen.has(id))return false;
      seen.add(id);return true;
    }).slice(0,16).reverse();
    const test=lines(this.log,[],directions[0]);
    if(!test.compatible){
      this.metrics.invalidated++;
      this.log=readings(record).slice(-4);
      this.assignments.clear();
      return;
    }
    if(!test.supported)return;
    const fresh=new Map();
    for(const d of directions){
      const x=lines(this.log,[],d);
      if(x.key==null)continue;
      const witnessed=this.log.some(t=>t.input===x.key&&t.context.forecast(d)===t.observed);
      if(!witnessed&&!x.implied)continue;
      if(x.implied)this.metrics.inferred++;
      fresh.set(d,{key:x.key,implied:x.implied,support:this.log.length});
    }
    // Store identities for comparison, but do not mark a normal keyboard
    // as translated in the absence of a genuine change.
    if([...fresh].some(([d,t])=>t.key!==d)){
      for(const [d,a]of fresh)if(a.key!==this.assignments.get(d)?.key)this.metrics.transfers++;
      this.assignments=fresh;
    }else this.assignments.clear();
  }
  observe(p,n){
    const map=p.counterfactual;
    if(!map||!n)return;
    const m=p.meaning,{pressed,intent}=m,r=this.metrics;
    const observed=map.measure(n);
    if(m.paired)r.recalled++;
    if(observed==null){r.unobserved++;return}
    r.measured++;
    const test={input:pressed,observed,context:map.context};
    if(observed===map.context.forecast(intent)){
      r.passed++;if(m.paired)r.verified++;
      if(!m.key&&map.outcomes.filter(x=>x===observed).length===1)this.ordinary.add(pressed);
      this.commit([test]);return;
    }
    // The real result is explained by another intervention on the
    // very same world model. Save the competing explanation before
    // considering a new probe.
    r.displaced++;
    if(!this.start||this.active||this.spent.has(this.start.signature)||!this.diagnose||
       this.ordinary.size>=2||signature({o:p.observation})!==this.start.signature){
      r.late++;this.commit([test]);return;
    }
    this.request={control:pressed,at:this.start.signature,intent,map,test,effects:new Map()};
  }
  begin(b){
    const t=this.request;
    super.begin(b);
    if(!this.pair&&t)this.commit([t.test]);
  }
  interpretRecords(){return {direct:new Map()}}
  chooseProbe(available,b,q){
    const {map,intent}=q.seed;
    const rows=q.records.map(t=>t.test);
    const choices=available.map(input=>({input,context:map.context,restore:1}));
    const proposal=lines(rows,choices,intent,{remaining:b.left,reserve:q.start.price});
    if(!proposal.next||proposal.key!=null)return;
    this.metrics.probes++;
    return {pressed:proposal.next.choice,contrast:proposal,forecasts:map.outcomes};
  }
  learn(next){
    const t=this.trial,q=this.pair;
    const result=super.learn(next);
    if(!t?.paired||t.host||!this.pair||!q.pending)return result;
    const {map,intent}=q.seed;
    const observed=map.measure(scan(next.rows));
    q.pending.test={input:t.pressed,context:map.context,observed};
    this.metrics.attempts++;
    if(observed==null)this.metrics.unknown++;
    else if(observed===map.context.forecast(intent))this.metrics.corroborated++;
    return {...result,forecastClass:observed??null};
  }
  close(verified){
    if(verified)this.commit(this.pair.records.map(t=>t.test));
    else this.metrics.missing++;
    super.close(false);
  }
}
