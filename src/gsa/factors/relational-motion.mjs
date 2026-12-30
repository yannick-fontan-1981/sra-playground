import {selectable} from './sufficient-return.mjs';
import {contingent,contingencyCounts,viable} from './contingent-route.mjs';
import {handovers} from './handovers.mjs';
import {MotionView} from './motion-view.mjs';
import {goalStats,beginSites,reviseSites} from './moving-destinations.mjs';
import {MovingRoles} from './recurrent-motif.mjs';
import {contactQuestion,testMotion,reversibleContact,returnCounters} from './motion-study.mjs';
import {compareImages,assessImages} from './image-tests.mjs';
import {deliveryExchange} from './delivery-exchange.mjs';
import {transport} from './transport-cut.mjs';
import {fragments,evaluateFragments,overlay,coveredSources} from './occluded-links.mjs';
import {conjunctions,throughOpenGate,buildApproach,recompose,cycleBarrier} from './obligations.mjs';
import {seekLanding} from './landing.mjs';
import {bridgePlan} from './relay.mjs';
// Pose tests, discriminate relative changes, compose the surviving
// mechanisms and compare each intermediate state before continuing.
import {anticipate,Comparisons,contactAlternatives} from './contact-evidence.mjs';
import {separation} from './opportunity.mjs';
import {unit,move} from './scene.mjs';
import {scopeTest,discriminate} from './scope.mjs';
import {Connections} from './cohorts.mjs';
import {circuitCounts} from './condition-circuit.mjs';
import {returnStats,revisionOnReturn} from './condition-return.mjs';
import {askToOpen,testCounts} from './condition-travel.mjs';
import {archiveSignal,signalChecks} from './signal-archive.mjs';
import {prefixCounts} from './plan-prefix.mjs';
import {preserveSuffix} from './condition-validation.mjs';
import {RelationStudy,differentConditions} from './relation-study.mjs';
import {siteCounts} from './vacant-sites.mjs';
import {survey,skeleton} from './grounds.mjs';
import {terrain} from './terrain.mjs';
import {mechanisms} from './relativity.mjs';
import {retrospective,challenge,transition,identify,wins,indexWorld,configure,compare} from './processes.mjs';
import {readOccupants,uncover,equal,simultaneous,receiveFaces} from './disclosures.mjs';
import {distances,route,consensusProbe,topology} from './routes.mjs';

export function interpret(s,menu,roles,memory={},flags={}){
  const f=!flags.hideActor&&survey(s,roles,memory.d?memory:undefined);
  return fromView(f,menu,roles,memory,flags);
}
export function fromView(f,menu,roles,memory={},flags={}){
  if(!f)return;
  const q=skeleton(f,roles,menu,memory,flags);
  if(!q)return;
  const g=indexWorld(terrain(q,flags));
  if(flags.noExposed)g.noExposed=true;
  if(flags.noJointRefusal)g.noJointRefusal=true;
  if(flags.noOpposition)g.noOpposition=true;
  return g;
}

const mechanics=s=>s.crates.concat(s.threats,s.mirrors);
function remember(g){
  const {m:{stride,phase},floor,tones,goal,ink,signal,border}=g;
  const q=g.frame.outline;
  return {d:stride,phase,floor,tones,goal,cargo:ink,signal,border,
    ...q&&{outline:{tone:q.tone,radius:q.radius}}};
}
// Work in the local frame of the currently selected body. Another
// actor can itself be a passenger of this intervention.
const passengers=(s,j)=>mechanics(s).concat(s.agents.filter((_,i)=>i!==j),s.bridges);
function explained(g,s,d,n,contest){
  if(!move(d)||s.turn!==n.turn)return;
  const old=s.agents[s.turn],now=n.agents[n.turn];
  const j=g.step[d][old],k=g.step[d][j],i=g.step[d%2?d+1:d-1][old];
  const before=passengers(s,s.turn),after=passengers(n,n.turn);
  const absent=p=>before.includes(p)&&!after.includes(p);
  const gained=p=>!before.includes(p)&&after.includes(p);
  const range=g.areas?.get(g.tones[s.turn])??(!s.turn&&g.range);
  if(range&&(!contest||contest.evidence>0)){
    const [x,y]=g.cells[old].p;
    for(const p of before){
      const [a,b]=g.cells[p].p,t=g.step[d][p];
      if(Math.max(Math.abs(a-x),Math.abs(b-y))<=range&&absent(p)&&gained(t))
        return {from:[1,0],to:[2,0],area:range};
    }
  }
  if(old===now||contest?.matches.includes('enclosed'))return;
  if(absent(now)&&gained(old))return {from:[1,0],to:[0,0]};
  if(now!==j)return;
  if(absent(i)&&gained(old))return {from:[-1,0],to:[0,0]};
  if(absent(j)){
    let v=k;
    while(v>=0&&before.includes(v))v=g.step[d][v];
    if(gained(v))return {from:[1,0],to:[2,0],...v!==k&&{chain:true}};
  }
}

const sameMode=(x,y)=>x.from[0]===y.from[0]&&x.to[0]===y.to[0];
function trial(g,s,choices,seen){
  const variants=[{},...choices];
  const rules=s.agents.map(()=>({}));
  let best;
  for(let d=1;d<=4;d++){
    if(seen.has(d))continue;
    const outcomes=[];let progress=0;
    for(const op of variants){
      rules[s.turn]=op;
      const z=transition(g,s,d,rules);
      if(z&&g.conditions.some(c=>c.linked.length&&c.plates.some(i=>!s.crates.includes(i)&&z.crates.includes(i))))progress++;
      outcomes.push(identify(z??s));
    }
    const weight=separation(outcomes);
    if(!weight)continue;
    if(!best||weight>best.weight||weight===best.weight&&progress>best.progress)best={d,weight,progress};
  }
  return best;
}
function experiment(g,start,choices,seen,rules){
  if(!choices.some(a=>a.length))return;
  const queue=[{state:start}],visited=new Set([identify(start)]);
  const neutral=rules.map(o=>o??{});
  const commands=[1,2,3,4,...rules.flatMap((r,i)=>r?[]:[-1-i])];
  for(const {state,first} of queue){
    if(visited.size>g.count*commands.length)break;
    if(!rules[state.turn]){
      const bank=choices[state.turn];
      const test=trial(g,state,bank,first?new Set():seen);
      if(test)return {...test,d:first??test.d};
    }
    for(const d of commands){
      if(!first&&seen.has(d))continue;
      if(d>0&&rules[state.turn])continue;
      const next=transition(g,state,d,neutral);
      if(!next||visited.has(identify(next)))continue;
      visited.add(identify(next));queue.push({state:next,first:first??d});
    }
  }
}
function extend(contacts,radius){
  const forward=contacts.find(t=>t.translation&&t.axial&&t.from[0]>0);
  // Require evidence on both axes before extending an observed
  // translation from one contact to a visibly delineated region.
  if(!forward||!contacts.some(t=>t.translation&&!t.axial))return;
  return {...forward,area:radius};
}
function expose(g,s){
  const unknown=g.conditions.filter(c=>c.plates.length&&(!c.linked.length||c.op==='constant'));
  if(!unknown.length||!mechanics(s).length)return;
  const free=unknown.flatMap(c=>c.plates.filter(p=>!s.agents.includes(p)&&!mechanics(s).includes(p)));
  if(!free.length)return;
  const reach=distances(g,s.agents[s.turn],mechanics(s));
  const target=free.filter(p=>reach[p]>0).sort((p,q)=>reach[p]-reach[q])[0];
  if(target==null)return;
  let p=target,d;
  while(reach[p]>0){
    const z=unit.findIndex((v,k)=>k>0&&reach[g.step[k][p]]===reach[p]-1);
    if(z<0)return;
    p=g.step[z][p];d=z%2?z+1:z-1;
  }
  return d;
}
export class Relative{
  constructor(memory,options={}){
    if(options.maskDestination||options.inferVacancy){
      this.vacancyCounts=siteCounts();
      options={...options,vacancyCounts:this.vacancyCounts};
    }
    if(options.movingGoals){
      this.movingCounts=goalStats();
      options={...options,movingCounts:this.movingCounts};
    }
    this.options=options;
    if(options.motionView)this.motionView=new MotionView();
    if(options.recurrentRole&&this.motionView)this.motifs=new MovingRoles();
    if(options.returnChecks)this.returnCounts=returnCounters();
    const content=memory.find(t=>t.op==='relative');
    this.contacts=mechanisms(content?.contacts??[]);
    this.foreign=this.contacts.filter(t=>t.axial);
    this.roles=content?.roles;
    this.connections=new Connections(options.maskActivation?[]:memory);
    if(options.fixedActivation)this.fixedRelation=this.connections.relation();
    if(options.reviseActivation)this.activation=new RelationStudy(undefined,options.pairedActivation,options.verifyActivation);
    if(options.testActivation)this.queryCounts=testCounts();
    if(options.prefixActivation)this.prefixStudy=prefixCounts();
    if(options.archiveActivation)this.signalStudy=signalChecks();
    if(options.contingentActivation)this.contingencies=contingencyCounts();
    if(options.returnActivation)this.routeStudy=returnStats();
    if(options.circuitActivation)this.circuitStudy=circuitCounts();
    this.confirmed=new Map();this.laws=new Comparisons();
    this.fragmentEvidence={support:0,contradictions:0};
    this.single=new Set();this.areas=new Map();this.outlines=new Map();
    this.boundary();
  }
  boundary(){
    this.activation?.boundary();this.motionView?.boundary();this.motifs?.boundary();
    this.investigation=this.measureRoute=undefined;
    this.marks=[];this.planTrace=undefined;this.scenario=this.calibration=undefined;
    this.combined=new Set();this.routeFrame=this.via=this.contactsAt=this.landing=this.contest=undefined;
    this.recent=false;this.resume=this.relay=undefined;
    this.movingSites=undefined;
    this.scene=this.path=undefined;this.started=false;this.seen=new Map();this.solutions=0;
    this.beliefs=new Map();
    this.probed=new Set();this.excluded=new Map();this.revised=0;this.budget=0;this.episodes=0;
  }
  setup(s,menu){
    if(this.started)return;
    this.started=true;
    if(!unit.slice(1).every((u,i)=>menu.includes(i+1)))return;
    this.motionView?.eligible(menu);
    const g=interpret(s,menu,this.roles,this.memory,this.options)??
      this.motifs?.propose(s,this.roles,this.memory,(view,known)=>fromView(view,menu,this.roles,known,this.options));
    if(!g){if(this.motionView)this.motionView.counts.missing++;return}
    this.attach(g,menu);
  }
  attach(g,menu){
    configure(g,g.base,this.fixedRelation??this.connections.relation());
    this.movingSites=beginSites(g,this.movingCounts);
    if(this.vacancyCounts&&g.frame.dock.origin==='vacancy'&&this.memory)this.vacancyCounts.reused++;
    this.menu=menu;
    this.marks=this.options.noFragments?[]:fragments(g);
    if(this.options.noRegionFrames)g.noRegionFrames=true;
    if(this.options.noCoverOrder)g.noCoverOrder=true;
    if(this.options.noOriented)g.twoSided=true;
    if(this.options.noSingleImage)g.allowOverlap=true;
    this.scene=g;g.areas=this.areas;g.simultaneous=this.simultaneous;
    g.outlines=this.outlines;
    if(g.frame.outline)this.outlines.set(g.tones[0],g.frame.outline);
    this.state=g.base;
  }
  continuation(menu){
    if(!this.scene||!this.path?.length)return;
    const {command:next}=this.path[0];
    if(!this.path.every(({command:d})=>menu.includes(d<0?6:d)))return;
    return {next,cost:this.path.length,complete:wins(this.scene,this.path.at(-1).edge.state)};
  }
  recovery(b,initial){
    if(!this.recent||this.options.noBridgeRelay||this.relay||!b.canReset||b.left<2||!this.scene)return;
    this.recent=false;
    const g=this.scene,rules=g.tones.map(c=>this.confirmed.get(c));
    if(!rules.every(Boolean))return;
    const cost={expanded:0};
    const result=bridgePlan(g,g.base,rules,b.left-1,this.menu,{noRegional:this.options.noRegional,cost});
    this.budget+=cost.expanded;
    if(!result)return;
    const {path,expanded,spec}=result;
    this.resume={g,menu:this.menu,path,expanded,spec};
    return {host:'reset',before:initial,rationale:'a revealed link admits a projected route from the previous arrangement',
      question:{relay:spec,length:path.length,expanded}};
  }
  restored({g,menu,path,expanded,spec}){
    this.scene=g;this.state=g.base;this.menu=menu;this.started=true;
    this.movingSites=beginSites(g,this.movingCounts);
    this.path=path;this.budget=expanded;this.relay=spec;
  }
  propose(s,menu,left){
    this.setup(s,menu);
    const g=this.scene;
    if(!g)return;
    const state=this.state,stamp=identify(state);
    if(!this.seen.has(stamp))this.seen.set(stamp,new Set());
    const seen=this.seen.get(stamp);
    const rules=g.tones.map(c=>this.confirmed.get(c));
    let lift;
    for(const [j,c]of g.tones.entries()){
      const radius=!j&&g.frame.outline?.radius||this.areas.get(c)||(!j&&g.range);
      if(rules[j]?.area&&radius&&rules[j].area!==radius)rules[j]={...rules[j],area:radius};
      if(radius&&!rules[j]&&(this.beliefs.get(c)??0)>=0){
        const t=extend(this.contacts,radius);
        if(t){lift=t;rules[j]=t}
      }
    }
    const origin=g.frame.view;
    const choices=g.tones.map(c=>this.foreign.filter(t=>!this.excluded.get(c)?.has(t)));
    const held=g.tones[state.turn],ring=this.outlines.get(held);
    const scope=ring?.radius??0;
    // Even a previously unseen mark can motivate a low-cost probe.
    // The range hypothesis alone does not establish a translation.
    if(scope&&!rules[state.turn]&&(this.beliefs.get(held)??0)>=0)
      choices[state.turn]=[...choices[state.turn],{area:scope,from:[1,0],to:[2,0]}];
    const assigned=rules.map((x,i)=>{
      if(x||!rules.some(Boolean))return x;
      // Reuse an observed operator for a similar body, subject to
      // local contradiction. Keep the transferred alternatives.
      const inherited=rules.find(t=>t&&!t.area&&
        ![...(this.excluded.get(g.tones[i])??[])].some(p=>sameMode(t,p)));
      return choices[i].filter(t=>t.translation).sort((a,b)=>b.events-a.events)[0]??inherited??choices[i][0];
    });
    let d,weight=0,expanded=0,phase,certificate;
    if(assigned.includes(undefined)){
      const test=experiment(g,state,choices,seen,rules)??
        (this.options.mobilityTrials&&!rules.some(Boolean)&&!scope&&this.episodes<4&&
          (this.returnCounts?reversibleContact(g,state,menu,seen,this.laws.best(held),left,this.returnCounts):
            contactQuestion(g,state,menu,seen,this.laws.best(held))));
      if(test){d=test.d;weight=test.weight;phase='contrast';certificate=test.certificate}
      // Measured displacement already supports free movement. A
      // contact mechanism is unnecessary on a path that assumes none.
      else if(!rules.some(Boolean)&&!g.frame.view.tracked)return;
    }
    const model=assigned.map((t,i)=>this.single.has(g.tones[i])&&t?.translation?{...t,chain:false}:t??{});
    if(d==null){
      if(!this.path?.length){
        this.investigation=this.measureRoute=this.scenario=undefined;
        if(this.budget>700000)return;
        const guess=g.range||g.tones.length>1?undefined:expose(g,state);
        if(guess&&!seen.has(guess)&&this.episodes<4&&!this.revised){
          d=guess;phase='unexplained';
        }else{
          const many=state.agents.length>1;
          const danger=state.threats.length>1&&g.conditions.length>1;
          const masked=this.marks.filter(t=>t.control.linked.length&&!g.barrier[t.place]);
          const covered=this.options.noParallelSource?[]:coveredSources(g,state);
          const unknown=many?g.conditions.filter(c=>!c.linked.length||danger||masked.some(t=>t.control===c)||covered.some(t=>c.plates.includes(t.p))).flatMap(c=>c.plates)
            .filter(t=>!this.probed.has(t)&&!state.agents.includes(t)&&!mechanics(state).includes(t)):[];
          const limit=many?340000:450000;
          const cost={expanded:0};
          const {noRegional,noConjunction,noLanding}=this.options;
          const candidate=!this.options.noLayerPrediction&&this.episodes===0&&overlay(this.fragmentEvidence,this.marks,g);
          const retaining=!this.options.noSustain&&!unknown.length&&many&&rules.every(Boolean)&&
            recompose(throughOpenGate,g,state,model,left,menu,seen,cost,!this.options.noRecompose);
          const cycling=!this.options.noInterlock&&!retaining&&many&&rules.every(Boolean)&&
            recompose(cycleBarrier,g,state,model,left,menu,seen,cost,!this.options.noRecompose);
          const approach=!this.options.noApproach&&many&&!retaining&&!cycling&&assigned.every(Boolean)&&
            buildApproach(g,state,model,left,menu,seen,cost);
          const distribution=!this.options.noTransportCut&&many&&!retaining&&!approach&&!cycling&&
            rules.every(Boolean)&&transport(g,state,model,left,menu,seen,cost);
          const assignments=!this.options.noRelayExchange&&many&&!retaining&&!approach&&!cycling&&!distribution&&
            rules.every(Boolean)&&deliveryExchange(g,state,model,left,menu,seen,cost);
          const chain=retaining||approach||cycling||distribution||assignments||!this.options.noChains&&many&&this.episodes===0&&assigned.every(Boolean)&&
            recompose(conjunctions,candidate?.other??g,state,model,left,menu,seen,cost,!this.options.noRecompose);
          this.planTrace=chain?{...chain.chain,...!retaining&&!approach&&!cycling&&!distribution&&!assignments&&candidate&&{hypotheses:candidate.inferred,
            support:candidate.support,contradictions:candidate.contradictions}}:
            covered.length&&unknown.length?{investigate:covered}:undefined;
          const together=!chain&&!noConjunction&&!unknown.length&&many&&
            consensusProbe(g,state,model,left,menu,seen,this.combined,cost);
          const land=!chain&&!noLanding&&!together&&!unknown.length&&many&&state.mirrors.length&&
            seekLanding(g,state,model,left,menu,topology(g,true),seen,cost);
          // A speculative setup must compete with a full route already
          // reachable from the present arrangement. Spending moves on
          // an incomplete precondition can close a shorter alternative.
          let direct;
          if(land?.via==='prepareLanding'&&!this.options.noDirectContest){
            const trial=route(g,state,model,left,{limit:Math.min(limit,40000),
              avoid:seen,investigate:!!g.range,menu,unverified:[],regional:!noRegional});
            cost.expanded+=trial.expanded;
            const end=trial.path?.at(-1)?.edge.state;
            if(end&&wins(g,end))direct=trial;
          }
          const result=chain||together||direct||land||route(g,state,model,left,{limit:unknown.length?52000:limit,
            avoid:seen,investigate:!!g.range,menu,unverified:unknown,regional:!noRegional});
          expanded=cost.expanded+(land||together||chain?0:result.expanded);
          this.budget+=expanded;
          this.path=result.path;this.routeFrame=result.frame;
          this.via=result.via??(masked.length&&unknown.length?'occlusion':undefined);this.contactsAt=result.contacts;this.landing=result.landing;
          this.contest=direct?{alternative:land.via,preparation:land.path.length,route:direct.path.length}:undefined;
          if(this.path?.length)this.solutions++;
          else{
            const probe=rules.includes(undefined)&&experiment(g,state,choices,seen,rules);
            const before=this.contingencies?.expanded;
            const plan=!probe&&this.contingencies&&assigned.every(Boolean)&&
              contingent(g,state,model,menu,left,seen,this.activation,this.contingencies,700000-this.budget);
            if(this.contingencies){
              this.budget+=this.contingencies.expanded-before;
              expanded+=this.contingencies.expanded-before;
            }
            const q=!probe&&!plan&&this.queryCounts&&assigned.every(Boolean)&&
              askToOpen(g,state,menu,model,seen,left,this.activation,this.queryCounts,this.routeStudy,this.circuitStudy);
            if(plan){
              const {path,hypothesis,classes,support,choices}=plan;
              this.path=path;this.scenario={hypothesis,classes,support,choices};
              this.via='contingent';this.solutions++;
              configure(g,state,hypothesis);
            }else if(q){
              this.path=q.path;this.via='question';this.investigation=q.proof;
              if(q.outputs)this.measureRoute={outputs:q.outputs,origin:identify(state)};
            }else{
              const hint=probe?.d??expose(g,state);
              if(!hint||seen.has(hint))return;
              d=hint;phase='unexplained';
            }
          }
        }
      }
      if(this.path?.length){d=this.path[0].command;phase='projection'}
    }
    const exchange=this.options.handover&&!this.investigation&&phase==='projection'
      ?handovers(g,state,this.path,model,menu,{expand:this.options.relays}):undefined;
    if(exchange?.report.shorter)this.path=exchange.plan;
    const resume=this.resumption&&phase==='projection'&&!this.investigation&&!this.scenario&&
      !this.contactsAt&&!this.landing&&!this.relay&&!certificate&&
      this.resumption.consider({initial:state,path:this.path,remaining:left,identify,
        project:(s,u)=>transition(g,s,u,model),offer:s=>selectable(menu,s.agents.length),
        goal:s=>wins(g,s),avoid:seen,rivals:(s,u)=>contactAlternatives(g,s,u,this.laws)});
    if(resume?.plan){
      this.path=resume.plan;d=this.path[0].command;
      this.planTrace=this.contest=this.routeFrame=undefined;
    }
    const comparison=this.options.handover&&d===5?compareImages(g,state,model):undefined;
    const future=phase==='projection'?this.path[0].edge.state:(d<0||rules[state.turn])&&transition(g,state,d,model);
    if(this.signalStudy&&phase==='projection'&&this.calibration?.route!==this.path)
      this.calibration=archiveSignal(g,this.path,this.signalStudy);
    if(this.scenario&&phase==='projection')this.contingencies.selected++;
    const proof={law:'relative',phase,prior:phase==='contrast'&&!!this.foreign.length||!!g.relation.sources||!!lift,weight,
      ...scope&&{area:scope,lift:!!lift},
      ...scope&&{perimeter:{radius:scope,sides:ring.covered,balance:this.beliefs.get(held)??0}},
      ...g.simultaneous&&{simultaneous:true},...g.jointRefusal&&{jointRefusal:g.jointRefusal},
      ...this.relay&&{relay:this.relay},activation:g.relation,
      actor:origin.score,guards:origin.guards,
      roles:g.tones.length,targets:g.sites.length,carriers:state.crates.length,
      rules:assigned.map(x=>x?[x.from,x.to]:null),local:rules.map(Boolean),visible:g.conditions.length,
      revised:this.revised,remaining:this.path?.length,expanded,
      before:state.agents,projection:future?.agents};
    const terminal=!!future&&wins(g,future);
    if(this.movingSites){
      const claims=g.frame.dock.reasons.filter(t=>g.sites.includes(t.i));
      proof.destinations={claims};
      this.movingCounts.proposed++;
    }
    const command=d<0?{d:6,p:g.cells[state.agents[-1-d]].source}:{d};
    const forecasts=scopeTest(g,state,d,scope);
    const trials=!scope&&anticipate(g,state,d);
    if(g.frame.view.tracked)proof.motionView={stride:g.m.stride,revealed:!!g.frame.view.tracked.revealed,
      inherited:!!g.frame.view.tracked.inherited};
    if(this.investigation&&phase==='projection')proof.activationTest=this.investigation;
    if(this.scenario&&phase==='projection')proof.conditionalPath=this.scenario;
    if(certificate)proof.returnTest={cost:certificate.cost,laws:certificate.laws,groups:certificate.groups};
    if(this.options.mobilityTrials)proof.mobility=testMotion(g,state,d,model,future);
    if(resume?.receipt)proof.resumption=resume.receipt;
    if(exchange)proof.handover=exchange.report;
    if(comparison)proof.imagesTest=comparison;
    if(this.via)proof.via=this.via;
    if(this.planTrace)proof.plan=this.planTrace;
    if(this.routeFrame)proof.axisOrder=this.routeFrame;
    if(this.landing)proof.landing=this.landing;
    if(this.contest)proof.comparison=this.contest;
    if(this.contactsAt)proof.requiredTogether=this.contactsAt;
    return {command,proof,terminal,future,model,forecasts,trials,...certificate&&{certificate},utility:future?3+Math.log2(1+(this.path?.length??1)):1+origin.score+weight};
  }
  // Read back exactly the occupant relation this plan predicts. A
  // newly revealed support remains a distinct causal question.
  publicAlternatives(test){
    const g=this.scene,old=this.state;
    if(!g||!old||!test?.future||!test.model)return;
    const predict=d=>{
      const next=transition(g,old,d,test.model);
      if(next&&!wins(g,next))return identify(next);
    };
    const read=s=>{
      const r=readOccupants(g,s);
      if(r)return identify(r.state);
    };
    return {predict,read,expected:identify(test.future)};
  }
  effect(n,test){
    const r=readOccupants(this.scene,n);
    if(!r)return false;
    return test.future?equal(test.future,r.state):!equal(this.state,r.state);
  }
  observe(s,n,c,credit,test){
    let g=this.scene;
    if(!g&&!credit&&this.motionView){
      g=this.motionView.recover(s,n,c,this.roles,this.memory,(view,menu)=>{
        const map=fromView(view,menu,this.roles,this.memory,this.options);
        if(!map)return;
        const measured=readOccupants(map,n);
        if(!measured||measured.state.agents[0]!==map.step[c.d][map.base.agents[0]]){
          this.motionView.counts.invalid++;return;
        }
        return map;
      });
      if(g){this.path=undefined;this.attach(g,this.motionView.menu)}
    }
    if(!g)return;
    if(this.movingSites){
      const chosen=!!test?.proof?.destinations;
      if(chosen){
        this.movingCounts.tested++;
        this.movingCounts.claimed+=+!!test.terminal;
        this.movingCounts.confirmed+=+!!(credit&&test.terminal);
      }else this.movingCounts.dormant++;
    }
    const motion=test?.proof?.motionView&&this.motionView?.counts;
    if(motion){
      motion.chosen++;
      if(credit)motion.credits++;
      if(test.terminal){motion.expected++;motion[credit?'granted':'contrary']++}
    }
    let old=this.state;
    const action=c.d===6&&c.p?-1-old.agents.indexOf(g.m.cells.indexOf(g.m.hit(c.p))):c.d;
    this.seen.get(identify(old))?.add(action);
    this.episodes++;
    const recalled=this.motifs&&g.frame.view.tracked?.inherited?this.motifs.counts:undefined;
    if(recalled&&test){
      recalled.selected++;recalled.credits+=+credit;
      if(test.terminal){recalled.predicted++;recalled[credit?'fulfilled':'premature']++}
    }
    const scenario=test?.proof?.conditionalPath;
    if(scenario){
      this.contingencies.paid++;
      if(credit)this.contingencies.credited++;
    }
    const question=this.queryCounts&&test?.proof?.activationTest;
    if(question){
      this.queryCounts.selected++;
      if(this.measureRoute){
        this.routeStudy.started+=+(test.proof.remaining===question.cost);
        if(question.circuit&&test.proof.remaining===question.cost)this.circuitStudy.started++;
        this.routeStudy.reverse+=+(test.proof.remaining<=question.outward);
      }
      if(test.proof.remaining===1)this.queryCounts.cycles++;
      if(credit)this.queryCounts.credited++;
    }
    const counts=this.vacancyCounts&&g.frame.dock.origin==='vacancy'&&test?this.vacancyCounts:undefined;
    if(counts){
      counts.decisions++;
      counts.expected+=+!!test.terminal;
      counts.credits+=+!!credit;
    }
    if(test?.certificate&&this.returnCounts){
      this.returnCounts.chosen++;
      if(credit)this.returnCounts.credit++;
    }
    if(credit){
      this.activation?.credit();
      if(test?.terminal)this.motifs?.credit(g.frame.view);
      this.memory=remember(g);
      return {ok:!!test?.terminal,credit};
    }
    const baseline=g;
    const trials=test?.trials??(!this.outlines.has(g.tones[old.turn])&&anticipate(g,old,c.d));
    let r=readOccupants(g,n,c.d===6?s.rows:undefined);
    // A plus-shaped control surface can look like an inactive mover.
    // Rebind it when the foreground crosses it without displacing it.
    if(!r&&g.tones.length>1&&move(c.d)&&!this.memory){
      const i=old.agents.indexOf(g.step[c.d][old.agents[old.turn]]);
      if(i>=0){
        const h=interpret(s,this.menu,this.roles,{link:g.tones[i]},this.options);
        if(h&&h.tones.length===g.tones.length){
          const v=readOccupants(h,n);
          if(v){
            this.scene=g=h;g.areas=this.areas;g.outlines=this.outlines;old=h.base;r=v;
            this.activation?.boundary();
            configure(g,old,this.fixedRelation??this.connections.relation());
            this.path=undefined;
          }
        }
      }
    }
    if(!r){
      if(recalled)recalled.refuted++;
      if(this.measureRoute)this.routeStudy.interrupted++;
      if(this.movingSites)this.movingCounts.interrupted++;
      this.scene=undefined;return {ok:false,registration:false};
    }
    const next=r.state;
    if(motion&&test.future)motion[equal(test.future,next)?'matches':'failed']++;
    if(this.motifs&&move(c.d)&&test?.future&&next.turn===0&&old.turn===0){
      const same=next.agents[0]===test.future.agents[0];
      if(recalled){
        recalled.tested++;recalled[same?'matched':'refuted']++;
        // A blocked action can falsify a free path. Only an observed
        // movement in a different direction contradicts the actor.
        if(!same&&next.agents[0]!==old.agents[0]&&next.agents[0]!==g.step[c.d][old.agents[0]]){
          this.path=this.scene=undefined;
          return {ok:false,registration:false};
        }
      }
      if(same&&next.agents[0]!==old.agents[0])this.motifs.observe(g.frame.view,g.tones[0],s,r.map.cells[next.agents[0]]);
    }
    if(counts&&test.future&&equal(test.future,next))counts.observed++;
    if(question)this.queryCounts[equal(test.future,next)?'expected':'adverse']++;
    const priorScene=receiveFaces(g,r.faces);
    // A carried block can mask a previously established support.
    for(const p of old.bridges){
      if(!g.barrier[p]?.submerged||!next.crates.includes(p)||next.bridges.includes(p))continue;
      next.bridges.push(p);next.bridges.sort((a,b)=>a-b);
    }
    if(!this.simultaneous&&simultaneous(g,r)){
      g.simultaneous=this.simultaneous=true;
      this.path=undefined;
    }
    if(test?.certificate&&this.returnCounts){
      this.returnCounts.observed++;
      if(test.certificate.expected.includes(identify(next)))this.returnCounts.consistent++;
      else this.returnCounts.contrary++;
    }
    const active=g.tones[old.turn],ring=this.outlines.get(active);
    const owner=g.tones[next.turn];
    if(r.radius)this.areas.set(owner,r.radius);
    if(r.outline){
      this.outlines.set(owner,r.outline);
      // A newly selected body can reveal a field absent at the
      // opening. Reconsider the plan under that actor's own contour.
      if(r.outline.radius!==this.confirmed.get(owner)?.area&&!this.beliefs.has(owner)){
        this.confirmed.delete(owner);
        if(old.turn!==next.turn||!test?.proof?.lift||test.proof.area!==r.outline.radius)
          this.path=undefined;
      }
    }
    for(const t of next.agents.concat(mechanics(next)))this.probed.add(t);
    const forecasts=test?.forecasts??(ring?
      scopeTest(priorScene,old,c.d,ring.radius):undefined);
    const contest=discriminate(forecasts,next);
    if(contest){
      const shifted=old.agents[old.turn]!==next.agents[old.turn];
      contest.follows=shifted?!!r.outline&&r.outline.radius===ring.radius&&r.outline.tone===ring.tone:undefined;
      const score=(this.beliefs.get(active)??0)+contest.evidence;
      this.beliefs.set(active,score);
      if(score<0&&this.confirmed.get(active)?.area){
        this.confirmed.delete(active);
        this.path=undefined;
      }
    }
    const rule=explained(priorScene,old,c.d,next,contest);
    let induced;
    let contradicted=0;
    if(move(c.d)&&g.tones.length>1){
      const id=g.tones[old.turn];
      if(!this.excluded.has(id))this.excluded.set(id,new Set());
      const excluded=this.excluded.get(id);
      const j=g.step[c.d][old.agents[old.turn]],k=g.step[c.d][j];
      const resisted=mechanics(old).includes(j)&&passengers(old,old.turn).includes(k)&&equal(old,next);
      for(const t of this.foreign){
        if(excluded.has(t))continue;
        const hypothetical=g.tones.map(()=>t);
        const forecast=transition(priorScene,old,c.d,hypothetical)??old;
        if(forecast.agents[old.turn]===next.agents[old.turn])continue;
        const common=transition(priorScene,old,c.d,g.tones.map(()=>({})))??old;
        if(common.agents[old.turn]!==next.agents[old.turn])continue;
        if(resisted&&t.translation&&t.from[0]>0){
          this.single.add(id);
          continue;
        }
        excluded.add(t);contradicted++;
      }
      const previous=this.confirmed.get(id);
      if(previous?.translation&&previous.from[0]>0&&previous.chain==null&&equal(old,next)){
        if(resisted&&
          transition(priorScene,old,c.d,g.tones.map(()=>previous))){
          this.confirmed.set(id,{...previous,chain:false});
        }
      }
    }
    if(rule&&(!this.confirmed.has(g.tones[old.turn])||rule.chain||rule.area)){
      if(rule.chain)this.single.delete(g.tones[old.turn]);
      this.confirmed.set(g.tones[old.turn],mechanisms([rule])[0]);
      induced=[rule.from,rule.to];
    }
    let comparison,repair;
    if(trials&&g===baseline&&next.turn===old.turn&&!r.outline){
      comparison=this.laws.check(active,trials,next,identify(old));
      const nextRule=this.laws.revision(active,this.confirmed.get(active));
      if(nextRule){
        this.confirmed.set(active,nextRule);
        if(nextRule.chain!==false)this.single.delete(active);
        this.path=undefined;
        repair=this.laws.best(active)[0];
      }
    }
    this.activation?.learn(g,old,r);
    compare(g,old,r,this.connections);
    const added=uncover(g,r,this.options.noVacated?undefined:old);
    const hypothesis=forecasts?{area:ring.radius}:this.confirmed.get(g.tones[old.turn]);
    const reconstruction=retrospective(priorScene,old,c.d,hypothesis,next,added);
    const shared=this.fixedRelation??this.connections.relation();
    let proposal=this.activation?this.activation.apply(g,shared):shared;
    if(scenario&&g===baseline){
      const usable=test.future&&equal(test.future,next)&&viable(g,this.activation,scenario.hypothesis);
      this.contingencies[usable?'granted':'denied']++;
      if(usable)proposal=scenario.hypothesis;
      else this.scenario=undefined;
    }
    const relation=this.activation?.validations?
      preserveSuffix(g,next,shared,proposal,this.activation,this.path,test,this.activation.validations,this.prefixStudy,this.calibration):proposal;
    const changed=this.activation?differentConditions(relation,g.relation):relation.op!==g.relation.op;
    configure(g,next,relation);
    const findings=evaluateFragments(this.fragmentEvidence,this.marks,g,added);
    this.revised+=added.length;
    this.recent=!!added.length;
    const expected=test?.future;
    const ok=expected?equal(expected,next):!equal(old,next);
    if(!ok&&expected&&c.d===5)challenge(g,old,next,priorScene);
    this.state=next;
    if(test?.proof.phase==='projection'&&this.path&&test.model&&(reconstruction||changed||this.planTrace&&added.length)){
      let updated=[],q=next;
      for(const {command} of this.path.slice(1)){
        q=transition(g,q,command,test.model);
        if(!q)break;
        updated.push({edge:{state:q},command});
      }
      this.path=q&&wins(g,q)?updated:undefined;
    }else if(!ok||added.length||changed||test?.proof.phase!=='projection')this.path=undefined;
    else this.path?.shift();
    if(this.measureRoute){
      const order=this.measureRoute;
      if(revisionOnReturn(g,r,order)){
        this.path=undefined;this.routeStudy.opening++;
      }else if(question&&test.proof.remaining===1){
        this.routeStudy[order.origin===identify(next)?'recovered':'failed']++;
      }else if(!this.path?.length)this.routeStudy.interrupted++;
      if(!this.path?.length)this.investigation=this.measureRoute=undefined;
    }
    const revision=reviseSites(this.movingSites,g,old,next,r.map);
    if(revision){
      this.path=this.scenario=this.resume=this.relay=undefined;
      if(revision.exhausted)this.scene=this.movingSites=undefined;
    }
    const imagesTest=test?.proof.imagesTest&&assessImages(test.proof.imagesTest,next);
    const predicted=test?.proof.mobility?.projected;
    return {ok,induced,...predicted!=null&&{mobilityMatched:predicted===identify(next)},...imagesTest&&{imagesTest},...findings.length&&{findings},...comparison&&{comparison},...repair&&{repair},...reconstruction!=null&&{reconstruction},...contest&&{contest},...contradicted&&{contradicted},revealed:added,observed:next.agents};
  }
}
