// Use the very same vocabulary in passive transfer, in the active test,
// and after a real return. A control is only an instance of a role.
// Inputs are in the agent's observed coordinate frame throughout.
import {PairedControls} from './paired-controls.mjs';
import {directions} from './control-alphabet.mjs';
import {identifyControls} from './control-contrast.mjs';
import {bindingSpace} from './functional-bindings.mjs';
import {hypotheses} from './functional-roles.mjs';
import {vocabulary,roleExperiment} from './role-experiment.mjs';
const [family,cue,role]=hypotheses.follows;
export const movementVocabulary=vocabulary([family,cue,'follows',role,'movement'],directions,directions);
const asRecord=pairs=>[...pairs].map(([input,observed])=>({input,observed}));

export function contrastInputs(records,seek,available,remaining,reserve){
  const result=identifyControls(records,['pose']);
  const evidence=asRecord(result.direct);
  // A single moving thing can inform the choice of a question. It cannot
  // yet decide between a constant effect and control by the experimenter.
  if(!evidence.length&&!result.ambiguous){
    for(const {control,effects} of records){
      const signals=new Set([...effects].filter(([k])=>k.startsWith('pose/')).map(([,d])=>d));
      if(signals.size===1)evidence.push({input:control,observed:[...signals][0]});
    }
  }
  const choices=available.map(input=>({input,cost:1,restore:1}));
  const q=roleExperiment(movementVocabulary,evidence,seek,choices,{remaining,reserve});
  return {...q,...(!result.direct.size||result.ambiguous)&&{key:undefined,supported:false},
    evidence,independent:result.direct.size};
}
export class RoleControls extends PairedControls{
  constructor(m,options){
    super(m,options);
    this.transfer=options.roleTransfer;
    this.inquiry=options.roleInquiry;
    this.tallies=Object.fromEntries('investigations choices determined unchanged invoked reused revoked support cancelled separated separating uninformative estimates'.split(' ').map(k=>[k,0]));
    this.disabled=new Set();
    this.cache=new Map();
  }
  observe(p,n,refuted,confirmed){
    this.cache.clear();
    const m=p.meaning;
    if(m?.roleTransfer){
      this.tallies.reused++;
      if(refuted&&!confirmed){
        this.disabled.add(m.intent);this.tallies.revoked++;
      }
    }
    super.observe(p,n,refuted,confirmed);
    if(this.request){
      this.suspect=true;
      if(!this.inquiry)this.request=undefined;
    }
  }
  advise(intent){
    const standard=super.advise(intent);
    if(!this.transfer||standard.key||!this.suspect||this.disabled.has(intent))return standard;
    if(!this.cache.has(intent)){
      const space=bindingSpace(this.charts().map(q=>q.mass));
      let q;
      if(space?.supported&&space.displaced.length&&!space.contested.length){
        this.tallies.estimates++;
        const record=space.evidence.map(({input,observed})=>({input:input+1,observed:observed+1}));
        q=roleExperiment(movementVocabulary,record,intent,[]);
        if(q?.key!=null&&directions.some(k=>k!==intent&&this.meaning.advise(k).key===q.key))q=undefined;
      }
      this.cache.set(intent,q);
      if(q?.key!=null)this.tallies.support++;
    }
    const q=this.cache.get(intent);
    return q?.key!=null?{...standard,key:q.key,roleTransfer:q,provisional:true}:standard;
  }
  chooseProbe(available,b,q){
    const proof=contrastInputs(q.records,q.seed.intent,available,b.left,q.start.price);
    const m=this.tallies;m.investigations++;
    if(proof.key!=null){m.determined++;return}
    if(!proof.next){m.uninformative++;return}
    const {choice,separated,total}=proof.next;
    m.separated+=separated;m.separating+=total;
    m.choices++;
    const defaultChoice=super.chooseProbe(available,b,q);
    if(defaultChoice.pressed===choice)m.unchanged++;
    return {pressed:choice,contrast:proof};
  }
  close(verified){
    this.cache.clear();
    if(verified)this.tallies.invoked++;
    else this.tallies.cancelled++;
    // In the experiment-only arm the two original interpreters still
    // see every gesture. Disable the new source of provisional advice.
    super.close(verified&&this.transfer);
  }
  learn(next){this.cache.clear();return super.learn(next)}
}
