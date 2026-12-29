// Online transfer of the *form* of a controlled contrast. Do not infer
// identical roles, a causal effect or a goal from a numerical resemblance.
import {expandFrames,gradeFrames} from '../contrast-frames.mjs';
import {anticipateCurve,gradeCurve} from '../exposure-curve.mjs';
import {library,transfer,certificate,alternativesAfterScaling,elementary,rankMeasurements} from './analogy.mjs';
import {locus,move,unit} from '../scene.mjs';
import {opKey} from '../effects.mjs';
import {proposeProfiles,assessProfiles} from '../visible-profiles.mjs';
import {weighOptions,creditDecision,creditClaim,checkClaim} from '../effect-relevance.mjs';


// Coverage is deliberately a union. Compatible projections do not
// count as independent decisions. An exclusive prediction is stronger:
// no other source derived that particular quantity on that occasion.
export const materialCoverage=()=>({compatible:Array(1400).fill(0),exclusive:Array(1400).fill(0),
  confirmed:Array(1400).fill(0),altered:Array(1400).fill(0)});
const slot=id=>(Number(id.slice(1,3))-1)*100+Number(id.slice(4))-1;
function supportOf(answer){
  return new Set(answer.groups.flatMap(g=>g.sources.map(t=>slot(t.id))));
}

export const comparisonCounts=()=>({
  observed:0,conflicts:0,matched:0,proposed:0,selected:0,switched:0,
  repeated:0,disputed:0,measured:0,correct:0,alternative:0,outside:0,
  better:0,worse:0,tied:0,unread:0,interrupted:0,credit:0,distinctScales:0
});
const actors=event=>event.public.delta.pairs.filter(t=>t.old.margin>0||t.now.margin>0);
export function physical(event){
  if(!event?.public||!event.edits)return;
  const {facts,effect,delta}=event.public;
  const displacements=actors(event),shifts=displacements.length;
  return {shifts,distances:displacements.reduce((v,t)=>v+Math.abs(t.d[0])+Math.abs(t.d[1]),0),
    disappearing:delta.lost.length-delta.pairs.length,appearing:delta.gain.length-delta.pairs.length,
    central:effect.central,perimeter:effect.border,changed:event.edits.indices.length,
    spread:new Set(displacements.map(t=>t.d.join(','))).size,
    ...facts};
}
function recipient(s,c){
  if(!c.p)return;
  const t=locus(s,c.p);
  if(!t)return;
  return {color:t.color,shape:t.shape,multiple:t.copies>1,interior:t.margin>0};
}
const pair=(a,b)=>Number(a)+2*Number(b);
// A is a contrast between admissible public commands or recipients.
// B is either visible before that command or measured on the preceding
// observation. Only the quantity on the right awaits the next image.
export function situations(s,c,prior){
  if(!prior)return [];
  const before=prior.readings,last=prior.command,tests=[];
  const add=(name,a,b,quantity)=>{
    if(typeof a==='boolean'&&typeof b==='boolean')tests.push({name,cell:pair(a,b),quantity});
  };
  const change=opKey(c)!==opKey(last);
  add('changeAfterMotion',change,before.shifted,'shifts');
  add('changeAfterPeripheral',change,before.periphery,'central');
  add('changeAfterResponse',change,before.region,'perimeter');
  add('changeAfterLoss',change,before.missingParts,'appearing');
  add('changeAfterCreation',change,before.newParts,'disappearing');
  add('switchAfterResponse',move(c.d)!==move(last.d),before.region,'changed');
  if(move(c.d)&&move(last.d)){
    const u=unit[c.d],v=unit[last.d],dot=u[0]*v[0]+u[1]*v[1];
    add('crossAfterMotion',dot===0,before.shifted,'distances');
    add('reverseAfterMotion',dot<0,before.shifted,'shifts');
    add('turnAfterGroup',dot!==1,before.group,'spread');
    add('turnAfterRecolor',dot===0,before.recolor,'central');
  }
  const t=recipient(s,c),u=prior.target;
  if(t){
    add('multipleAfterMotion',t.multiple,before.shifted,'shifts');
    add('interiorAfterResponse',t.interior,before.region,'changed');
    add('multipleAfterSelection',t.multiple,before.pointEffect,'disappearing');
    if(u){
      add('colorAfterSelection',t.color!==u.color,before.pointEffect,'central');
      add('shapeAfterRemote',t.shape!==u.shape,before.remote,'appearing');
      add('differentColorAndShape',t.color!==u.color,t.shape!==u.shape,'changed');
    }
  }
  return tests;
}
export const arbitrationCounts=()=>({first:0,newValue:0,measured:0,novel:0,right:0,newRight:0,
  simple:0,simpleNew:0,earned:0,lost:0,baselineOnly:0,rankChanged:0,learned:0});
const admissible=p=>!!p&&!p.route&&['response','responseTo','activation'].includes(p.relation);
const units=(xs)=>Math.max(2,Math.min(8,Math.max(...xs)-Math.min(...xs)));
const certain=xs=>xs.every(t=>t&&!t.conflict);
export class MaterialAnalogies{
  constructor(counts=comparisonCounts(),lessons=new Map(),index=library,coverage=materialCoverage(),ordering){
    this.ordering=ordering;
    this.coverage=coverage;
    this.provenance=new WeakMap();
    this.counts=counts;
    this.lessons=lessons;
    this.index=index;
    this.records=new Map();
  }
  interrupt(){
    if(this.previous)this.counts.interrupted++;
    this.previous=undefined;
  }
  record({name,cell},value,ref,cues,channels){
    if(!Number.isSafeInteger(value)||value<0)return;
    if(!this.records.has(name))this.records.set(name,Array(4).fill(null));
    const rows=this.records.get(name),prior=rows[cell];
    if(prior?.value===value){
      if(prior.ref===ref)return;
      if(cues)prior.cues=cues;
      if(channels)prior.channels=channels;
      prior.count++;prior.ref=ref;
      if(prior.count>=2)prior.conflict=false;
    }else{
      if(prior)this.counts.conflicts++;
      rows[cell]={value,ref,count:1,conflict:!!prior,...cues&&{cues},...channels&&{channels}};
    }
  }
  imagine(test,maximum){
    const {cell,name}=test,rows=this.records.get(name);
    if(!rows||rows[cell])return;
    const controls=rows.filter((_,i)=>i!==cell);
    if(!certain(controls)||new Set(controls.map(t=>t.ref)).size!==3)return;
    const actual=controls.map(t=>t.value),different=new Set(actual).size;
    if(different<2)return;
    const size=units(actual),values=rows.map(t=>t?.value??null);
    const answers=transfer(this.index(size),values,cell,{maximum});
    if(!answers.length)return;
    const additive=values[cell^1]+values[cell^2]-values[cell^3];
    const support=Math.min(...controls.map(t=>t.count));
    // One estimate per distinct physical answer. Never learn a single
    // success for a group of laws that diverge under a scale change.
    const ranked=this.ordering?rankMeasurements(answers,values,cell,{maximum}):answers.map(answer=>({answer}));
    const projections=ranked.map(({answer,prior,value})=>{
      const v=answer?certificate(answer):{value,source:'independent',units:'additive',
        field:'independent',equivalentProjections:0};
      const continuations=answer?alternativesAfterScaling(answer):1;
      const series=JSON.stringify([name,cell,v.units,v.coefficient]);
      const key=continuations>1?series+'@'+size:series;
      const history=this.lessons.get(key)??{hit:0,n:0};
      const accuracy=prior==null?(history.hit+1)/(history.n+2):(history.hit+prior)/(history.n+1);
      return {...v,continuations,key,accuracy,evidence:history.n,...prior!=null&&{prior}};
    });
    // Novel predictions compete against independent additive effects.
    // Prefer nearby continuations on a tie in witnessed reliability.
    const anchor=values[cell^1];
    const cold=projections[0].value;
    const simple=elementary(values,cell).simple;
    if(this.ordering)projections.sort((a,b)=>b.accuracy-a.accuracy);
    else projections.sort((a,b)=>b.accuracy-a.accuracy||
      Math.abs(a.value-anchor)-Math.abs(b.value-anchor)||a.value-b.value);
    const rivals=new Set([additive,...answers.map(t=>t.value)]);
    const informative=rivals.size>1&&answers.some(t=>!actual.includes(t.value));
    const strength=1-1/(support+1);
    const benefit=Number(informative)*strength*(different-1)/2;
    const proposal={...test,size,additive,...this.ordering&&{simple,cold},projections,values,sources:rows.map(t=>t?.ref??null),
      informative,benefit,support};
    this.provenance.set(proposal,answers);
    return proposal;
  }
  propose(s,initial,plans,left,tried,actual=c=>c){
    if(!this.previous)return;
    const max=s.w*s.h,seen=new Map(),c=this.counts;
    const find=p=>{
      let best;
      const command=actual(p.command,p);
      for(const test of situations(s,command,this.previous)){
        const key=test.name+'@'+test.cell;
        if(!seen.has(key)){
          const upper=test.quantity==='distances'?max*(s.w+s.h):max;
          const match=this.imagine(test,upper);
          if(match)c.matched++;
          seen.set(key,match);
        }
        const t=seen.get(key);
        if(t&&(!best||t.benefit>best.benefit||t.benefit===best.benefit&&t.support>best.support))best=t;
      }
      if(best)return {choice:p,command,match:best};
    };
    const start=find(initial);
    let selected=start,gain=0;
    const rivals=this.studyNeeds?[]:undefined;
    if(left>=3&&admissible(initial)&&plans?.length&&plans[0].relation===initial.relation&&
        opKey(plans[0].command)===opKey(initial.command))for(const p of plans){
      if(p.relation!==initial.relation||!admissible(p)||opKey(initial.command)===opKey(p.command)||tried(p.command))continue;
      const cost=initial.utility-p.utility;
      if(cost<0||cost>=.08)continue;
      const t=find(p);
      if(!t?.match.informative)continue;
      c.proposed++;
      const net=.08*(t.match.benefit-(start?.match.benefit??0))-cost;
      if(rivals)rivals.push({option:t,net});
      if(net>gain){selected=t;gain=net}
    }
    let contribution;
    if(rivals){
      const result=weighOptions(start,rivals,.08,{live:this.useNeeds});
      creditDecision(this.studyNeeds,result,this.useNeeds);
      ({option:selected,gain}=result.selected);
      if(selected)contribution=creditClaim(this.studyNeeds,result.selected);
    }
    if(!selected)return;
    const {match,choice,command}=selected;
    const proof={...match,initial:opKey(actual(initial.command,initial)),command:opKey(command),gain,switched:!!gain};
    if(contribution)proof.contribution=contribution;
    if(this.possibilities)proof.possibilities=this.possibilities.propose(s,command,proof,this.previous);
    if(this.profiles){
      const rows=this.records.get(match.name),channels=rows.filter((_,j)=>j!==match.cell).map(t=>t?.channels);
      const prepared=proposeProfiles(this.provenance.get(match),match,channels);
      (this.extraReadings??=new WeakMap()).set(proof,prepared);
    }
    if(this.frames){
      const limit=match.quantity==='distances'?max*(s.w+s.h):max;
      const expanded=expandFrames(n=>this.index(n),match.size,match.values,match.cell,limit);
      (this.untested??=new WeakMap()).set(proof,expanded);
    }
    if(this.curve){
      const limit=match.quantity==='distances'?max*(s.w+s.h):max;
      const prepared=anticipateCurve(this.provenance.get(match),match.values,match.cell,limit);
      (this.blindCurves??=new WeakMap()).set(proof,prepared);
    }
    for(const answer of this.provenance.get(match)){
      const all=supportOf(answer);
      for(const i of all)this.coverage.compatible[i]=1;
      if(all.size===1&&(!this.ordering||answer.value!==proof.simple)){
        const [i]=all;
        this.coverage.exclusive[i]=1;
        const t=proof.projections.find(t=>t.value===answer.value);
        t.exclusive=i;
        // Would removing this prediction leave the same incentive?
        if(proof.switched&&!proof.values.includes(t.value)&&
           !proof.projections.some(u=>u!==t&&!proof.values.includes(u.value)))this.coverage.altered[i]=1;
      }
    }
    if(this.ordering){
      const r=this.ordering,choice=proof.projections[0];
      r.first++;
      r.newValue+=Number(!proof.values.includes(choice.value));
      r.rankChanged+=Number(proof.cold!==proof.simple);
      r.baselineOnly+=Number(choice.source==='independent');
      r.learned+=Number(proof.cold!==choice.value);
    }
    c.selected++;c.switched+=Number(proof.switched);
    c.repeated+=Number(proof.projections.some(t=>t.evidence>0));
    c.disputed+=Number(proof.informative);
    c.distinctScales+=Number(proof.projections.some(t=>t.continuations>1));
    return {choice,proof};
  }
  observe(event,command,proof,credit=false){
    const c=this.counts,readings=!credit&&physical(event);
    let verdict;
    if(proof){
      const match=readings&&opKey(command)===proof.command&&
        situations(event.old.raw??event.old,command,this.previous)
          .some(t=>t.name===proof.name&&t.cell===proof.cell&&t.quantity===proof.quantity);
      const value=match?readings[proof.quantity]:undefined;
      this.possibilities?.assess(proof,value);
      if(credit)c.credit++;
      if(!Number.isSafeInteger(value)){
        c.unread++;verdict={measured:false};
      }else{
        if(this.profiles&&this.extraReadings?.has(proof)){
          assessProfiles(this.profiles,this.extraReadings.get(proof),value);
          this.extraReadings.delete(proof);
        }
        if(this.frames&&this.untested?.has(proof)){
          gradeFrames(this.frames,this.untested.get(proof),value);
          this.untested.delete(proof);
        }
        if(this.curve&&this.blindCurves?.has(proof)){
          gradeCurve(this.curve,this.blindCurves.get(proof),value);
          this.blindCurves.delete(proof);
        }
        const {projections,additive}=proof;
        const answers=projections.map(t=>t.value===value);
        const actual=Number(answers[0]),baseline=Number(additive===value);
        if(this.ordering){
          const r=this.ordering,novel=Number(!proof.values.includes(value)),simple=Number(proof.simple===value);
          r.measured++;r.novel+=novel;r.right+=actual;r.newRight+=novel*actual;
          r.simple+=simple;r.simpleNew+=novel*simple;
          r.earned+=Number(actual>simple);r.lost+=Number(actual<simple);
        }
        c.measured++;c.correct+=actual;
        c.alternative+=Number(!actual&&answers.some(Boolean));
        c.outside+=Number(!answers.some(Boolean));
        c[actual>baseline?'better':actual<baseline?'worse':'tied']++;
        for(const [i,{key}] of projections.entries()){
          if(answers[i]&&projections[i].exclusive!=null)this.coverage.confirmed[projections[i].exclusive]=1;
          const prior=this.lessons.get(key)??{hit:0,n:0};
          this.lessons.set(key,{n:prior.n+1,hit:prior.hit+Number(answers[i])});
        }
        verdict={measured:true,value,answers,additiveMatched:!!baseline};
        if(this.studyNeeds&&proof.contribution)
          verdict.contribution=checkClaim(this.studyNeeds,proof,readings,value);
      }
    }
    if(!readings){this.interrupt();return verdict}
    const s=event.old.raw??event.old;
    this.possibilities?.record(s,command,readings,this.previous);
    const cues=this.readCues?.(s,command,this.previous);
    for(const t of situations(s,command,this.previous))this.record(t,readings[t.quantity],event.ref,cues,this.profiles?readings:undefined);
    this.previous={command,readings,target:recipient(s,command)};
    c.observed++;
    return verdict;
  }
}
