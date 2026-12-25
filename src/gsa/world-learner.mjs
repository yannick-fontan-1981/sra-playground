// Observe a peer and contribute through the same public request/return
// protocol. Hypotheses and adverse evidence survive a local restoration.
// No teacher, case description, catalogue or recording is imported here.
import {CoupledVessels} from './coupled-vessels.mjs';
import {ProgramOrigin} from './program-origin.mjs';
import {LabeledSequences} from './labeled-sequences.mjs';
import {PairInfluence} from './pair-influence.mjs';
import {DifferentialPads} from './differential-pads.mjs';
import {NeighborhoodField} from './neighborhood-field.mjs';
import {ReactiveInterception} from './reactive-interception.mjs';
import {RigidCargo} from './rigid-cargo.mjs';
import {SharedWork} from './shared-work.mjs';
import {ArticulatedReach} from './articulated-reach.mjs';
import {StackedMosaic} from './stacked-mosaic.mjs';
import {ChartedPassage} from './charted-passage.mjs';
import {CrossedSources} from './crossed-sources.mjs';
import {LinkedMotion} from './linked-motion.mjs';
import {TimedReception} from './timed-reception.mjs';
import {ProfileAllocation} from './profile-allocation.mjs';
import {IntervalEscape} from './interval-escape.mjs';
import {CollectiveSlide} from './collective-slide.mjs';
import {ReflectedAssembly} from './reflected-assembly.mjs';
import {GravitatingPassage} from './gravitating-passage.mjs';
import {LayeredPress} from './layered-press.mjs';
import {PortAssembly} from './port-assembly.mjs';
import {CoupledSupports} from './coupled-supports.mjs';
import {TransportRelay} from './transport-relay.mjs';
import {JointCentres} from './joint-centres.mjs';
import {ContourTransfer} from './contour-transfer.mjs';
import {DrawnControls} from './drawn-controls.mjs';
import {RackAssembly} from './rack-assembly.mjs';
import {AccretingFlow} from './accreting-flow.mjs';
import {LocalAttraction} from './local-attraction.mjs';
import {DemonstratedPrograms} from './demonstrated-programs.mjs';
import {FilteredPainting} from './filtered-painting.mjs';
import {TransferHierarchy} from './transfer-hierarchy.mjs';
import {InsetRepair} from './inset-repair.mjs';
import {OrientedLandings} from './oriented-landings.mjs';
import {RankedExchange} from './ranked-exchange.mjs';
import {CollectiveAdhesion} from './collective-adhesion.mjs';
import {SeriesStrategy} from './series-strategy.mjs';
import {DeliberateJumps} from './deliberate-jumps.mjs';
import {MutablePassages} from './mutable-passages.mjs';
import {ReservedDocking} from './reserved-docking.mjs';
import {TypedAllocation} from './typed-allocation.mjs';
import {RecordedService} from './recorded-service.mjs';
import {JointOrbits} from './joint-orbits.mjs';
import {MobileRelay} from './mobile-relay.mjs';
import {RemoteDisplay} from './remote-display.mjs';
import {EffectField} from './effect-field.mjs';
import { observedCommandKey as key } from '../sic/observed-command-frontier.ts';

export class WorldLearner {
  constructor(knowledge,options={}){
    this.k=knowledge;
    this.options=options;
    this.field=new EffectField(knowledge);
    this.labs=[new RemoteDisplay(knowledge),new CoupledVessels(knowledge),new ProgramOrigin(knowledge),new LabeledSequences(knowledge),new PairInfluence(knowledge),new DifferentialPads(knowledge),new NeighborhoodField(knowledge),new ReactiveInterception(knowledge),new RigidCargo(knowledge),new SharedWork(knowledge),new ArticulatedReach(knowledge),new StackedMosaic(knowledge),new ChartedPassage(knowledge),new CrossedSources(knowledge),new LinkedMotion(knowledge),new TimedReception(knowledge),new ProfileAllocation(knowledge),new IntervalEscape(knowledge),new CollectiveSlide(knowledge),new ReflectedAssembly(knowledge),new GravitatingPassage(knowledge),new LayeredPress(knowledge),new PortAssembly(knowledge),new CoupledSupports(knowledge),new TransportRelay(knowledge),new JointCentres(knowledge),new ContourTransfer(knowledge),new DrawnControls(knowledge),new RackAssembly(knowledge),new AccretingFlow(knowledge),new LocalAttraction(knowledge),new DemonstratedPrograms(knowledge),new FilteredPainting(knowledge),new TransferHierarchy(knowledge),new InsetRepair(knowledge),new OrientedLandings(knowledge),new RankedExchange(knowledge),new CollectiveAdhesion(knowledge),new SeriesStrategy(knowledge),new DeliberateJumps(knowledge),new MutablePassages(knowledge),new ReservedDocking(knowledge),new TypedAllocation(knowledge),new RecordedService(knowledge),new JointOrbits(knowledge),new MobileRelay(knowledge)];
    this.totals={issued:0,confirmed:0,refuted:0,unresolved:0,novel:0,
      interventions:0,actual:0,restorations:0,exact:0};
  }
  boundary(){
    this.field.reset();
    for(const lab of this.labs)lab.boundary();
    this.receipt=undefined;
    this.recent=[];
    this.frozen=false;
  }
  returned(next,outcome,action){
    this.totals.restorations++;
    const exact=outcome==='restored';
    this.totals.exact+=Number(exact);
    this.field.last=undefined;
    this.recent=[];
    if(!exact)this.field.reset();
    for(const lab of this.labs)lab.resume?.(next,exact,action);
    this.receipt={method:action.host,exact,remaining:this.field.slots.size};
  }
  consider(b){
    this.receipt=undefined;
    if(!this.options.active)return;
    const proposals=[];
    for(const lab of this.labs){
      const bid=lab.propose(b,this.field);
      if(bid&&bid.cost<=b.left&&b.o.available_action_refs.includes(bid.command.action_ref))
        proposals.push({...bid,issuer:lab});
    }
    const best=proposals.sort((a,b)=>b.strength-a.strength||a.cost-b.cost)[0];
    return best;
  }
  issue(b,vote,g,intervention){
    const expected=this.field.anticipate(b,vote.action,g);
    this.totals.issued+=expected.length;
    if(intervention)this.totals.interventions++;
    const question=intervention?{law:intervention.law,
      evidence:intervention.evidence,forecast:intervention.forecast,excluded:intervention.excluded}:undefined;
    const questions=[];
    for(const lab of this.labs){
      const probe=lab.issue?.(b,vote,intervention?.issuer===lab?intervention:undefined,g);
      if(probe)questions.push(probe);
    }
    return {expected,questions,question};
  }
  observe(b,vote,next,credit,intervention){
    const feedback=this.field.record(b,vote.action,next,credit);
    this.totals.actual++;
    for(const t of feedback.assessments){
      if(t.matched===null)this.totals.unresolved++;
      else if(t.matched){this.totals.confirmed++;if(t.novel)this.totals.novel++}
      else this.totals.refuted++;
    }
    this.recent.push([key(vote.action),b.o.frame_hash,next.o.frame_hash]);
    if(this.recent.length>12)this.recent.shift();
    let assessment;
    const reviews=[];
    for(const lab of this.labs){
      const author=intervention?.issuer===lab;
      const check=lab.observe?.(b,vote,next,credit,author?intervention:undefined);
      if(check){
        reviews.push(check);
        if(author)assessment=check;
      }
    }
    this.receipt={...feedback,reviews};
    return assessment;
  }
  summary(){
    return {...this.totals,programs:this.labs.map(x=>x.summary?.()).filter(Boolean)};
  }
}
