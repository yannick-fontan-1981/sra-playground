// Investigate a suspected change of alphabet at a reproducible origin.
// A paid experiment is a press *and* a verified return. One comparison
// can identify an object in motion even if the scene also evolves on its own.
import {ControlStudy,signature,four,readCommand} from './control-study.mjs';
import {channels,identifyControls} from './control-contrast.mjs';
import {scan} from './scene.mjs';
import {directions} from './control-alphabet.mjs';

const headings=effects=>new Set([...effects].filter(([name])=>name.startsWith('pose/')).map(([,d])=>d));
const decode=records=>identifyControls(records,['pose']);
const ongoing=b=>b.o.state==='NOT_FINISHED';
export class PairedControls extends ControlStudy{
  constructor(m,options){
    super(m,options);
    this.counts=Object.fromEntries('observations disagreements disputed requested pressed verified lost named implied reused withdrawn observed fulfilled diverted ended confirmed'.split(' ').map(k=>[k,0]));
    this.assignments=new Map();
  }
  boundary(){
    super.boundary();
    this.pair=undefined;
    this.request=undefined;
  }
  observe(p,n,refuted,confirmed=false){
    const m=p.meaning;
    if(!m||m.input||!n||!ongoing({o:p.observation}))return;
    const {pressed,intent}=m;
    if(m.paired)this.counts.reused++;
    if(m.key&&!m.paired)return;
    if(!m.paired&&(!this.start||this.measured||this.active||this.spent.has(this.start.signature)))return;
    const effects=channels(p.s.raw??p.s,n);
    this.counts.observations++;
    const options=headings(effects);
    if(m.paired){
      if(options.size===1){
        this.counts.observed++;
        if(options.has(intent))this.counts.fulfilled++;
        else if(refuted){
          // A new observation challenges only the binding in use and any
          // guess that depended on it. Independent evidence is retained.
          for(const [d,a]of this.assignments){
            if(a.key===pressed||a.implied){this.assignments.delete(d);this.counts.withdrawn++}
          }
        }
      }
      return;
    }
    if(!options.size||options.has(pressed))return;
    // A competing displacement does not invalidate an intervention
    // whose public consequences the planner already predicted.
    if(confirmed){this.counts.confirmed++;return}
    if(options.size!==1&&!refuted){this.counts.disputed++;return}
    this.counts.disagreements++;
    this.request={control:pressed,effects,at:signature({o:p.observation}),intent};
  }
  advise(intent){
    const prior=super.advise(intent),a=this.assignments.get(intent);
    if(!a||prior.key&&!prior.provisional)return prior;
    // Even a new firm binding on a *different* axis can disprove a
    // tentative dictionary. Never press a key already spoken for.
    if(directions.some(d=>d!==intent&&this.meaning.advise(d).key===a.key))return prior;
    return {...prior,key:a.key,paired:true,provisional:true,implied:a.implied,support:a.support};
  }
  begin(b){
    const seed=this.request,start=this.start;
    this.request=undefined;
    if(!seed||!start||this.active||this.measured||this.spent.has(start.signature)||!four(b)||
      !ongoing(b)||start.level!==b.o.levels_completed)return;
    const atOpening=seed.at===start.signature;
    if((!atOpening||!b.canUndo)&&!(b.canReset&&this.restart))return;
    // Reserve the original plan, a return and at least two distinct
    // outcomes including the first move if its origin is verified.
    if(b.left<start.price+1+(atOpening?2:4))return;
    this.spent.add(start.signature);
    this.review=false;
    this.counts.requested++;
    this.pair={start,seed,records:[],pending:atOpening?seed:undefined,back:true,adjacent:atOpening};
  }
  close(verified){
    const q=this.pair;
    if(verified&&q.records.length>=2){
      const {direct,implied,ambiguous}=decode(q.records);
      if(direct.size>=2&&!ambiguous&&[...direct].some(([k,d])=>k!==d)){
        this.measured=true;
        for(const [k,d]of direct){
          this.assignments.set(d,{key:k,implied:false,support:direct.size});
          this.counts.named++;
        }
        if(implied){
          this.assignments.set(implied[1],{key:implied[0],implied:true,support:direct.size});
          this.counts.implied++;
        }
      }
    }
    this.pair=undefined;
    this.replan=true;
    this.counts.ended++;
  }
  interpretRecords(records){return decode(records)}
  chooseProbe(available,b,q){
    return {pressed:available.includes(q.seed.intent)?q.seed.intent:available[0]};
  }
  propose(b){
    if(this.trial)throw Error('Outstanding intervention');
    if(this.request)this.begin(b);
    if(!this.pair)return super.propose(b);
    const q=this.pair,{records,start}=q,source=b.o.observation_ref;
    if(!ongoing(b)||start.level!==b.o.levels_completed){this.close(false);return}
    if(q.back){
      const host=q.adjacent&&b.canUndo?'undo':this.restart&&b.canReset?'reset':undefined;
      if(!host||b.left<=start.price){this.close(false);return}
      this.trial={paired:true,source,host,expected:start.signature};
      return {host,source,strategy:'reconsider',restoration:{reason:'compareFromSameOrigin',
        question:{control:q.pending?.control,compared:records.length},expected:start.signature.split('/')[0]}};
    }
    if(signature(b)!==start.signature){this.close(false);return}
    const available=directions.filter(k=>!records.some(r=>r.control===k));
    const {direct,implied}=this.interpretRecords(records);
    if(!available.length||implied||b.left<start.price+2||!b.canUndo&&!(this.restart&&b.canReset)){
      this.close(true);return;
    }
    const probe=this.chooseProbe(available,b,q);
    if(!probe){this.close(true);return}
    const {pressed}=probe;
    this.trial={paired:true,source,b,pressed};
    this.counts.pressed++;
    const meaningTest={...probe,paired:true,compared:records.length,assigned:[...direct],reserve:start.price};
    return {action:{action_ref:'ACTION'+pressed,data:{}},source,strategy:'factorized',prediction:true,
      modeling:{question:{relation:'distinguishControls',meaningTest,terms:[],hypotheses:[]}}};
  }
  learn(next){
    const t=this.trial,q=this.pair;
    if(!t?.paired)return super.learn(next);
    if(t.source===next.o.observation_ref)throw Error('Unpaired control test');
    this.trial=undefined;
    if(t.host){
      const exact=t.expected===signature(next);
      if(!exact){
        this.counts.lost++;
        this.close(false);
      }else{
        this.counts.verified++;
        if(q.pending)q.records.push(q.pending);
        q.pending=undefined;q.back=false;
      }
      return {paired:true,[t.host==='undo'?'undo':'restart']:true,exact,continuing:exact};
    }
    const {b,pressed}=t,credit=next.o.levels_completed>b.o.levels_completed;
    if(credit||!ongoing(next)){
      this.counts.diverted++;
      this.close(false);
      return {paired:true,pressed,credit,matched:null};
    }
    const changed=next.o.frame_hash!==b.o.frame_hash;
    const before=scan(b.rows),after=scan(next.rows);
    const effects=changed?channels(before,after):new Map();
    const observed=[...headings(effects)];
    const naming=changed?this.meaning.note(pressed,readCommand(before,after,this.pose).reading):undefined;
    q.pending={control:pressed,effects};q.adjacent=true;q.back=true;
    return {paired:true,pressed,credit,changed,naming,observed,matched:null};
  }
}
