// When a projected decision has erased a visible effect, keep an
// alternative reading of the affected variables. Look for an operation
// under which the distinction matters and use it as an experiment.
import {relationTable,reviseRelations,witnessed} from './variable-participants.mjs';
import {repeatedSubjects} from './repeated-subjects.mjs';
import {consistent} from './participant-support.mjs';
import {at,key,unit,move,contains} from './scene.mjs';
import {opKey} from './effects.mjs';
import {problemOf,places,refresh} from './intervention-field.mjs';
import {markedPlaces} from './instrument-discovery.mjs';
import {alternativesOf,means} from './role-substitution.mjs';
import {examine,describe} from './conditional-means.mjs';
import {EvidenceSeries,agrees,conditioned,differenceOf,successor} from './observed-channels.mjs';

export const names='claimed explored same reorders ignored siblings varied channels aliases partial readings repeated forecasts confirmed conflicts plans combined composed bounded simulations expanded steps shifted inferred blocked changed verified credited abandoned';
export const temporalCounts=()=>Object.fromEntries(names.split(' ').map(k=>[k,0]));
const code=t=>t.samples.join('.');
const read=field=>new Map([...field.items.values()].filter(t=>t.id!==field.start).map(t=>[t.id,code(t)]));
const scope=(from,to,reading)=>JSON.stringify([from,to,reading]);
const reserve=(field,left)=>left>1&&field.target!==field.start;

// The ordered contents of a carrier can change while its membership
// stays fixed. Preserve the command for a different use in that case.
export function permutationOnly(before,after){
  const delta=differenceOf(before,after);
  const signature=x=>x.split('.').sort().join('.');
  return !!delta.length&&delta.every(k=>signature(before.get(k))===signature(after.get(k)));
}

// Same surrounding object gives a testable alternative to same colour or
// shape. A sibling is still just a possible command in the public menu.
export function siblings(scene,binding,input){
  const anchor=binding.signatures.find(t=>t.role===input)?.subject;
  if(!anchor)return [];
  const surfaces=new Set(anchor.largeNeighbors.map(t=>t.i));
  return scene.objects.filter(t=>t!==anchor&&t.copies===1&&t.area>1&&
    !contains(binding.field.bbox,t.point)&&t.largeNeighbors.some(n=>surfaces.has(n.i)))
    .map(t=>({input:key(t.point),signature:t.signature,signs:[t.color]}));
}

export function orderedUses({field,menu,links,blocked,background,channels,dormant,barred,refused,local=new Set(),
  remaining,chart,simultaneous=false,grouped,limit=chart?131072:16384}){
  const processes=chart?[...channels,chart]:channels;
  const states=new Set(processes.flatMap(c=>c.ids));
  const allowed=v=>typeof v==='boolean'?v:!barred.has(v)&&!v.split('.').every(s=>Number(s)===background);
  const items=new Map(field.items);
  const values=markedPlaces(field,background,new Set())
    .filter(t=>!grouped?.has(t.id)&&(!chart||!chart.excluded.some(v=>t.inks.includes(v)))).map(t=>describe(items.get(t.id)));
  const {out,cut}=alternativesOf({values,instruments:dormant,refuted:refused});
  if(cut)return {cut:true};
  const prospective=new Set(out.flatMap(t=>[t.from,t.to]));
  for(const [k,t]of items){
    const open=k===field.start||k===field.target||states.has(k)||prospective.has(k)||(grouped?.has(k)||t.open)&&allowed(code(t))&&
      (!chart||!t.samples.every(x=>x===chart.surface));
    items.set(k,{...t,open});
  }
  const world=problemOf({...field,items},menu,links,blocked);
  if(!world)return {impossible:true};
  const problem=conditioned(world,processes,allowed,(v,e)=>!local.has(scope(e.from,e.to,v)));
  if(!problem)return {conflict:true};
  const solve=examine(problem,simultaneous);
  const baseline=solve([],field.target,remaining,limit);
  const first={expanded:baseline.expanded,simulations:1};
  if(baseline.status==='found')return {...first,best:baseline};
  if(!out.length||first.expanded>=limit)return {...first,cut:first.expanded>=limit};
  // Reuse the already paid negative trial in the regression pass.
  const test=means({start:field.start,edges:problem.transitions,goals:[{at:field.target}],proposals:out,
    remaining,limit:limit-first.expanded,solve:(rules,goal,left,effort)=>{
      if(!rules.length)return {...baseline,expanded:0};
      return solve(rules,goal,left,effort);
    }});
  if(test.best){
    // Recover every forecast position, including during a reconfiguration.
    // Uses retain the actual guessed bindings, not a precomputed pathway.
    const indices=new Map(test.best.uses.map(t=>[t.index,t.relation]));
    let from=field.start;
    test.best.arrivals=test.best.steps.map((input,i)=>{
      if(indices.has(i))from=indices.get(i).to;
      else if(move(input))from=key(at(items.get(from).p,unit[input],field.stride));
      return from;
    });
  }
  return {...test,expanded:first.expanded+test.expanded,simulations:Math.max(1,test.simulations)};
}

// A changed repertoire may only allow a further experiment. Seek a
// route to an unaccounted observation before giving up on the plan.
// Each proposed destination still needs a full witness and a reserve.
export function investigationRoute(options,visited){
  const main=orderedUses(options);
  if(main.best||main.cut||main.conflict)return main;
  const {field,channels,links,background,remaining}=options;
  const used=new Set([...channels.flatMap(t=>t.ids),...[...links.values()].flat(),...options.grouped??[]]);
  const candidates=markedPlaces(field,background,visited).filter(t=>!used.has(t.id));
  let expanded=main.expanded??0,simulations=main.simulations??0;
  let left=options.limit??16384;
  for(const t of candidates){
    if(expanded>=left||remaining<2)return {cut:true,expanded,simulations};
    const route=orderedUses({...options,field:{...field,target:t.id},remaining:remaining-1,limit:left-expanded});
    expanded+=route.expanded??0;simulations+=route.simulations??0;
    if(route.best)return {best:{...route.best,interest:t.id},expanded,simulations};
  }
  return {expanded,simulations,cut:expanded>=left};
}

export class TemporalUses{
  constructor(stats=temporalCounts(),{other=true,compose=true,induce=true,reclassify=false,scopeBlocks=false,group=false,relations=false,distinct=false,informative=false}={}){
    Object.assign(this,{stats,other,compose,induce,reclassify,scopeBlocks,group,relations,distinct,informative});this.boundary();
  }
  boundary(){
    this.pending=this.active=this.queue=this.program=this.series=undefined;
    this.channels=[];this.dormant=[];this.excluded=new Set();this.local=new Set();this.barred=new Set();this.good=new Set();
    this.disabled=false;this.chart=this.lesson=this.visit=undefined;this.witnesses=[];
  }
  // Acquiring a new means can change the relevance of earlier questions.
  // Carry confirmed transitions and their constraints across the inquiry.
  reconsider(scene,binding,lesson,supply,inactive){
    if(this.disabled||this.active||!lesson||!supply?.chart||supply.disabled||!supply.completedInquiry||
      !consistent(scene,lesson,supply.chart,binding))return;
    const roles=[...binding.signatures.map(t=>t.role),lesson.finding.intervention,
      ...supply.chart.moves.map(m=>m.input)];
    const known=new Set(roles);
    this.queue=this.other?siblings(scene,binding,roles[0]).filter(t=>!known.has(t.input)):[];
    const used=new Set(supply.crossings.map(t=>t.input));
    this.dormant=binding.signatures.filter(t=>inactive?.has(t.role)||used.has(t.role))
      .map(t=>({input:t.role,signs:[t.subject.color]}));
    this.lesson=lesson;
    this.chart={...supply.chart,moves:supply.chart.moves.filter(t=>!supply.forbidden.has(t.from+'@'+t.input))};
    this.active=true;this.stats.claimed++;this.stats.siblings+=this.queue.length;
    this.good.add(binding.example.join('.'));
    return true;
  }
  extend(scene,binding,acquisition,contexts){
    if(!acquisition?.extensions?.size||this.disabled||this.visit||this.active||this.chart)return;
    if(![...acquisition.extensions].some(k=>acquisition.tested.has(k)))return;
    const assigned=new Set(binding.signatures.map(t=>t.role));
    const list=siblings(scene,binding,binding.signatures[0].role)
      .filter(t=>!assigned.has(t.input)&&!binding.field.extra?.has(t.input));
    this.queue=list;
    this.visit=acquisition.visited;
    this.dormant=binding.signatures.map(t=>({input:t.role,signs:[t.subject.color]}));
    for(const marker of contexts?.tested??[]){
      const [role,from]=JSON.parse(marker);
      this.excluded.add(role+'@'+from);
    }
    this.stats.claimed++;this.stats.siblings+=list.length;
    this.good.add(binding.example.join('.'));this.active=true;
    return true;
  }
  remember(input,before,after){
    if(!this.relations)return;
    const e=witnessed(input,before,after);
    if(e)this.witnesses.push(e);
  }
  begin(scene,binding,input,before,after){
    if(this.active||this.disabled||before.start!==after.start)return;
    const a=read(before),b=read(after);
    if(!differenceOf(a,b).length)return;
    const m=this.stats;
    if(this.reclassify&&permutationOnly(a,b)){m.reorders++;return}
    m.claimed++;
    this.active=true;
    this.queue=this.other?siblings(scene,binding,input):[];
    if(this.distinct&&this.visit){
      const known=new Set([...binding.signatures.map(t=>t.role),...this.channels.map(t=>t.input)]);
      this.queue=this.queue.filter(t=>!known.has(t.input)&&!binding.field.extra?.has(t.input));
    }
    m.siblings+=this.queue.length;
    this.series=new EvidenceSeries(input,a);
    this.series.append(b);
    this.good.add(binding.example.join('.'));
  }
  abandon(){
    this.disabled=true;this.stats.abandoned++;this.active=false;
    this.program=this.series=this.pending=undefined;
  }
  decide(scene,binding,field,candidates,menu,links,blocked,left,initial,actual){
    this.pending=undefined;
    if(!this.active||this.disabled)return;
    const m=this.stats;
    let question,input,steps,arrival,extra={};
    if(this.series){
      if(!reserve(field,left)||this.series.readings.length>32){m.partial++;this.abandon();return}
      input=this.series.input;question='repeat';steps=[input];arrival=field.start;
    }else{
      while(this.queue.length){
        const t=this.queue.shift();
        if(links.has(t.input)||!candidates.has(t.input)||scene.label(t.input.split(',').map(Number))?.signature!==t.signature){
          m.ignored++;continue;
        }
        if(!reserve(field,left))break;
        input=t.input;question='sibling';steps=[input];arrival=field.start;extra={candidate:t};break;
      }
      if(!steps){
        if(!this.compose||!this.channels.length&&!this.chart&&!this.visit){this.abandon();return}
        if(!this.program){
          const options={field,menu,links,blocked,background:binding.field.color,
            channels:this.channels,chart:this.chart,dormant:this.dormant,barred:this.barred,local:this.local,remaining:left,
            refused:(input,from)=>this.excluded.has(input+'@'+from)};
          const grouped=this.visit&&this.group?repeatedSubjects(scene,binding,field):undefined;
          const table=this.relations&&this.visit&&relationTable({...options,grouped,witnesses:this.witnesses});
          const simulation=table?reviseRelations({...options,grouped},this.visit,table,this.informative):
            this.visit?investigationRoute({...options,grouped,simultaneous:true},this.visit):orderedUses(options);
          m.simulations+=simulation.simulations??0;m.expanded+=simulation.expanded??0;
          if(simulation.cut)m.bounded++;
          if(simulation.conflict)m.conflicts++;
          if(!simulation.best?.steps.length){this.abandon();return}
          this.program={...simulation.best,index:0};
          m.plans++;
          if(this.channels.length>1)m.combined++;
          if(this.program.uses.length)m.composed++;
        }
        const program=this.program;
        steps=program.steps.slice(program.index);
        if(steps.length>left){this.abandon();return}
        input=steps[0];arrival=program.arrivals[program.index];question='interleave';
        extra={...program.interest&&{interest:program.interest,access:program.access},uses:program.uses.filter(t=>t.index>=program.index).map(t=>({...t.relation,after:t.index-program.index}))};
      }
    }
    const choice=candidates.get(input);
    if(!choice){m.ignored++;this.abandon();return}
    const proposal=opKey(actual(choice.command,choice));
    const channel=this.channels.find(c=>c.input===input);
    const stage=channel?successor(channel):undefined;
    const shift=this.chart?.moves.find(t=>t.from===this.chart.index&&t.input===input);
    const driven=shift?.to??this.chart?.index;
    const terminal=field.target===arrival;
    const proof={question,actor:binding.actor.p,target:binding.goal.p,stride:binding.stride,
      initial,selected:proposal,cost:steps.length,witness:steps,terminal,
      conditional:steps.filter(t=>!move(t)).length,
      periods:this.channels.map(t=>[t.period,t.transient,t.index]),...extra,
      forecast:{position:arrival,...this.chart&&{driver:this.chart.positions[driven],linked:!!shift},...channel&&{stage,sites:channel.ids.length}},
      alternative:question==='interleave'?'context or recurrence refuted':'same reading or a different successor'};
    this.pending={input,choice,proof,proposal,arrival,terminal,channel,stage,driven};
    return {choice,proof};
  }
  observe(prior,command,scene,credit,over){
    const p=this.pending,m=this.stats;
    this.pending=undefined;
    if(!p||p.proposal!==opKey(command)){this.abandon();return}
    const {proof,input,arrival}=p;
    if(proof.question==='interleave')m.forecasts++;
    m.steps++;if(proof.initial!==p.proposal)m.changed++;
    if(credit||over||!scene){
      if(credit&&p.terminal){m.verified++;m.credited++}
      else m.conflicts++;
      this.active=false;return;
    }
    const binding=refresh(scene,prior.binding);
    if(!binding){m.conflicts++;this.abandon();return}
    if(this.chart){
      this.chart.index=p.driven;
      if(!consistent(scene,this.lesson,this.chart,binding)){m.conflicts++;this.abandon();return}
    }
    const before=prior.field,after=places(scene,binding),values=read(after);
    const match=arrival===after.start;
    if(proof.question!=='interleave'){
      if(!match){m.conflicts++;this.abandon();return}
      if(proof.question==='sibling'){
        m.explored++;
        if(this.reclassify&&permutationOnly(read(before),values)){
          m.reorders++;this.dormant.push(proof.candidate);
          this.excluded.add(input+'@'+before.start);
          return;
        }
        this.series=new EvidenceSeries(input,read(before));
      }else m.repeated++;
      const next=this.series.append(values);
      m.readings++;
      if(next.status==='periodic'){
        const c=next.channel;
        if(this.channels.some(v=>v.ids.some(k=>c.ids.includes(k)))){
          m.conflicts++;this.abandon();return;
        }
        m.channels++;m.aliases+=c.overlap;m.varied+=c.ids.length;
        this.channels.push(c);this.series=undefined;
      }else if(next.status!=='open'){
        if(next.status==='stationary'){
          if(proof.candidate){
            this.dormant.push(proof.candidate);this.excluded.add(input+'@'+before.start);
          }
          m.same++;
        }else m.partial++;
        this.series=undefined;
      }
      return;
    }
    if(p.channel){
      if(agrees(p.channel,values,p.stage)!==true){
        m.conflicts++;this.abandon();return;
      }
      m.confirmed++;p.channel.index=p.stage;
    }
    if(this.channels.some(t=>agrees(t,values)===false)){
      m.conflicts++;this.abandon();return;
    }
    const attempted=before.items.get(arrival);
    if(!match){
      if(move(input)&&after.start===before.start&&attempted){
        m.blocked++;
        const material=code(attempted);
        if(this.induce&&!this.good.has(material)){
          m.inferred++;this.barred.add(material);
        }
        this.program=undefined;
        if(this.scopeBlocks&&this.channels.some(c=>c.ids.includes(arrival))){
          this.local.add(scope(before.start,arrival,material));
          return;
        }
        return {blocked:before.start+'/'+arrival};
      }
      m.conflicts++;this.abandon();return;
    }
    if(move(input)&&attempted)this.good.add(code(attempted));
    if(before.start!==after.start&&!move(input)){
      m.shifted++;
      this.remember(input,before,after);
    }
    m.verified++;
    if(++this.program.index===this.program.steps.length){
      if(this.program.interest===after.start){
        this.active=false;this.program=undefined;
        return {opportunity:after.start};
      }
      // A projected terminal observation without public credit rejects
      // this goal interpretation, even when its location was correct.
      if(p.terminal)m.conflicts++;
      this.abandon();
    }
  }
}
