// The hypotheses describe a set of experiments. In particular, contact
// with a landmark is not intrinsically a prediction of victory.
import {alternatives,detourCounts} from './support-detours.mjs';
import {suppose,terrainCounts} from './speculative-surface.mjs';
import {SurfaceMemory,consistentSupport} from './surface-memory.mjs';
import {translationRules} from './translation-rules.mjs';
import {queryTour} from './question-order.mjs';
import {move,key} from './scene.mjs';
import {RelativeEdits} from './relative-edits.mjs';
import {inquiryRoutes,purpose} from './possible-contacts.mjs';
import {precedent} from './contact-intent.mjs';

export const inquiryCounts=()=>Object.fromEntries(
  'observed models origins searches cells cuts edges proposed planned switches alternatives inferred tried disputed stopped measured moved turned learned revised transferred selected paid sustained tested rejected mixed discoveries credited direct newGoal'.split(' ').map(k=>[k,0]));
export class ContactExperiments{
  constructor({reconsider=true,together=false,order,surface=false,extend=false,terrain=false,detours=false}={}){
    if(detours)this.detours=detourCounts();
    if(terrain)this.terrain=terrainCounts();
    if(extend)this.extensions={compared:0,preserved:0,added:0,blocked:0,allowed:0,reopened:0,withdrawn:0};
    if(surface){
      this.surface=new SurfaceMemory();
      this.surfaces={points:0,observations:0,departures:0,entries:0,projected:0,mixed:0,plans:0,
        proposals:0,selected:0,agreed:0,arrived:0,stayed:0,other:0,contacts:0,credits:0};
    }
    this.order=order;
    this.tours={asked:0,scheduled:0,opened:0,changed:0,tests:0,cuts:0,places:0,cost:0,continued:0};
    this.reconsider=reconsider;this.together=together;
    this.counts=inquiryCounts();this.grammar=new RelativeEdits();
    this.examples=[];this.boundary();
  }
  boundary(){
    this.grammar.boundary();
    this.surface?.boundary();
    if(this.terrain)this.denied=[];
    this.pending=undefined;this.focus=undefined;this.refused=new Set();
    this.queue=undefined;this.unresolved=false;
    this.failed=new Set();this.errors=0;this.recent=[];
  }
  propose(s,menu,left){
    this.pending=undefined;
    const actor=this.grammar.past?.actor,r=this.counts;
    if(!actor||!menu.some(move)||this.errors>=4||left<1)return;
    r.models++;
    const options={order:this.order,separate:!this.together,refused:this.refused,excluded:this.failed,
      limit:Math.min(600,Math.max(40,Math.floor(26000/actor.area)))};
    let inferred=false,attempted;
    const e=this.extensions;
    if(this.surface&&e){
      const initial=translationRules(this.grammar,actor,menu,options);
      options.systems=initial;
      if(initial.length){
        attempted=this.surface.contexts(actor,menu,{locations:false});
        if(attempted.length){
          const match=consistentSupport(this.surface.samples,initial,attempted);
          e.compared++;e.preserved+=match.retained;e.added+=match.gained;
          if(match.allowed){
            e.allowed++;options.systems=attempted;inferred=true;
          }else e.blocked++;
        }
      }
    }
    let all=inquiryRoutes(s,this.grammar,menu,left,this.examples,options);
    if(inferred){
      this.surfaces.projected++;
      this.surfaces.mixed+=Number(options.systems.some(u=>u.materials.size>1));
      if(all?.routes.length){this.surfaces.plans++;e.reopened++}
      else e.withdrawn++;
    }else if(this.surface&&!all?.routes.length){
      const systems=attempted??this.surface.contexts(actor,menu,{locations:false});
      if(systems.length){
        this.surfaces.projected++;
        this.surfaces.mixed+=Number(systems.some(u=>u.materials.size>1));
        const other=inquiryRoutes(s,this.grammar,menu,left,this.examples,{...options,systems});
        if(other?.routes.length){
          all=other;inferred=true;this.surfaces.plans++;
        }
      }
    }
    let assumption;
    if(this.terrain&&this.surface&&!this.queue?.length){
      const systems=attempted??this.surface.contexts(actor,menu,{locations:false});
      assumption=this.detours&&alternatives(s,this.grammar,menu,left,this.examples,options,all,
        systems,this.detours,this.denied,this.focus);
      assumption??=suppose(s,this.grammar,menu,left,this.examples,options,all,systems,this.terrain,this.denied);
      if(assumption){
        all=assumption.all;
        if(!inferred){
          this.surfaces.projected++;
          this.surfaces.mixed+=Number(systems.some(u=>u.materials.size>1));
          this.surfaces.plans++;inferred=true;
        }
      }
    }
    if(!all?.counters.origins)return;
    const {routes,counters}=all;
    r.origins+=counters.origins;r.searches++;r.cells+=counters.positions;
    r.cuts+=Number(counters.cut);r.edges+=counters.contacts;
    r.alternatives+=routes.length;
    const enabled=this.order&&this.order!=='late'||this.unresolved;
    const stay=enabled&&this.focus&&all.questions.find(t=>t.site.name===this.focus.name&&
      t.stance===this.focus.stance&&t.cost===this.focus.cost-1);
    if(stay)this.tours.continued++;
    const continued=stay||this.focus&&routes.find(t=>t.site.name===this.focus.name&&t.cost<this.focus.cost);
    const independent=continued||purpose(all);
    if(this.order==='late'&&!independent&&routes.length)this.unresolved=true;
    const promised=this.queue?.[0];
    const carry=promised&&all.questions.find(q=>q.site.name===promised.name&&q.stance===promised.from&&
      q.ground===promised.ground&&q.direction===promised.direction);
    if(!carry)this.queue=undefined;
    const tour=!assumption&&(enabled||this.unresolved)&&!continued&&!carry&&queryTour(all,left,this.order);
    if(tour){
      const a=this.tours;
      a.asked++;a.scheduled+=tour.count;a.tests+=tour.examined;
      a.cuts+=Number(tour.cut);a.places+=tour.places;a.cost+=tour.cost;
      a.opened+=Number(!independent);
      a.changed+=Number(!!independent&&independent.commands[0]!==tour.plan.commands[0]);
    }
    if(tour?.reserve)this.queue=tour.reserve;
    const selected=assumption?.route??carry??tour?.plan??independent;
    if(!selected)return;
    if(continued)r.sustained++;
    else if(this.focus)r.switches++;
    const {commands,cost,site,position,rarity,support}=selected;
    const d=commands[0],origin=key([actor.x,actor.y]),edge=origin+'>'+d;
    const prior=support>0;
    const utility=1.18+.55*rarity+.35*Number(!!continued)+.48*Math.min(3,support)
      -.18*cost/left-.16*selected.indirect/cost;
    const proposal={command:{d},expected:position,kind:actor.kind,utility,suffix:cost,
      terminal:prior&&cost===1,contact:cost===1,edge,subject:site.name,stance:selected.stance,
      proof:{law:'contactExperiment',phase:'projection',price:cost,via:commands.length-1,
        choices:routes.length,retained:!!continued,learned:prior,projected:selected.indirect,
        positions:counters.positions,unknown:!prior}};
    r.proposed++;r.planned+=cost;r.inferred+=selected.indirect;
    if(prior)r.transferred++;
    if(cost===1)r.tried++;
    if(inferred)this.surfaces.proposals++;
    if(assumption){
      const q=assumption.condition;
      proposal.proof.premise={effect:'entry',after:q.index+1,command:q.d,area:assumption.area};
      if(assumption.count)proposal.proof.premise.requirements=assumption.requirements.map(x=>x.index+1);
      if(assumption.recovery!=null)proposal.proof.premise.afterRefusal=assumption.recovery;
      this.terrain.issued++;
    }
    this.pending={proposal,all,inferred,assumption};
    return proposal;
  }
  effect(n,t){
    if(!n)return;
    return n.objects.some(q=>q.kind===t.kind&&key(q.p)===key(t.expected));
  }
  observe(s,n,c,credit,chosen){
    const r=this.counts;
    r.observed++;
    if(chosen)r.selected++;
    const p=this.pending,t=p?.proposal;
    const same=t&&t.command.d===c.d;
    if(p?.assumption){
      if(chosen)this.terrain.chosen++;
      if(same){
        this.terrain.matched++;
        if(credit)this.terrain.credited++;
      }
    }
    if(p?.inferred){
      if(chosen)this.surfaces.selected++;
      if(same){
        this.surfaces.agreed++;
        if(t.contact)this.surfaces.contacts++;
        if(credit)this.surfaces.credits++;
      }
    }
    this.pending=undefined;this.focus=undefined;
    if(credit){
      if(chosen)r.credited++;
      if(same&&t.contact){
        r.direct++;
        const sample=precedent(p.all.sites,t.subject,'arrival');
        if(sample){this.examples.push(sample);if(this.examples.length>8)this.examples.shift();r.newGoal++}
      }
      this.boundary();return {ok:true};
    }
    if(!n){this.boundary();return}
    if(!move(c.d)){
      this.queue=undefined;this.unresolved=false;
      this.grammar.boundary();this.surface?.boundary();return;
    }
    const before=this.grammar.past?.actor;
    const prediction=this.grammar.predict(s,c);
    const q=this.grammar.update(s,n,c,false,prediction);
    if(q!=null){r.measured++;r.moved+=Number(q);r.turned+=Number(prediction.turn)}
    const now=this.grammar.past?.actor;
    if(this.surface){
      this.surfaces.points++;
      const w=this.surface.observe(s,n,c,this.grammar.past);
      if(w){
        this.surfaces.observations++;
        this.surfaces.departures+=w.from.length;this.surfaces.entries+=w.to.length;
      }
    }
    if(!same){this.queue=undefined;this.unresolved=false;return}
    r.paid++;
    const advanced=this.effect(n,t);
    const stayed=now&&before?.signature===now.signature;
    if(p.assumption){
      const m=this.terrain;
      if(p.assumption.condition.index>0)m.before++;
      else if(stayed){
        m.contradicted++;
        this.denied.push({tone:p.assumption.tone,point:p.assumption.condition.where});
        if(this.denied.length>16)this.denied.shift();
      }else if(advanced)m.passed++;
      else m.undecided++;
    }
    if(p.inferred&&!t.contact){
      const remained=n.objects.some(a=>a.signature===before?.signature);
      this.surfaces[remained?'stayed':advanced?'arrived':'other']++;
    }
    if(t.contact){
      r.tested++;
      const changed=s.rows.some((row,j)=>row.some((value,i)=>value!==n.rows[j]?.[i]));
      if(stayed&&changed)r.mixed++;
      if(stayed&&!changed){
        r.rejected++;
        if(this.queue?.[0]?.name===t.subject)this.queue.shift();
        if(this.reconsider){this.failed.add(t.subject);this.refused.add(t.edge);r.revised++}
      }else{
        r.discoveries++;this.failed.clear();this.refused.clear();
        this.queue=undefined;this.unresolved=false;
        if(stayed&&this.reconsider)this.refused.add(t.edge);
      }
    }else if(advanced){
      r.learned++;
      this.focus={name:t.subject,cost:t.suffix,stance:t.stance};
    }else{
      r.disputed++;this.queue=undefined;this.unresolved=false;
      if(stayed){this.refused.add(t.edge);r.stopped++}
      if(chosen)this.errors++;
    }
    this.recent.push(t.edge);
    if(this.recent.length>8)this.recent.shift();
    if(this.recent.filter(x=>x===t.edge).length>=3&&this.reconsider)this.refused.add(t.edge);
    return {ok:!!advanced&&!t.terminal};
  }
}
