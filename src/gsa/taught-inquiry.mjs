import prior from './taught-model.mjs';
import {WorldGraph} from './world-schema.mjs';
import {actionRole,anticipate,context,affordances,featureScore,flatten,kind,outcome,regions} from './interaction-evidence.mjs';

const point = (x,y)=>x+64*y;
const identify=(id,at)=>id===6?id+'/'+at:String(id);

// A silent point intervention supports a local contrast, not a permanent
// ban. Only an unchanged image admits this comparison. A new observation
// can change the meaning of two otherwise identical sites.
export class SilentSites {
  samples=[];
  observed(changed,part){
    if(changed)this.samples=[];
    else if(part)this.samples.push(new Set(part.features));
  }
  similarity(part){
    if(!part||!this.samples.length)return 0;
    return Math.max(...this.samples.map(s=>part.features.filter(f=>s.has(f)).length/part.features.length));
  }
}

// Generic remedy for a stalled experiment. The learned tendencies can order
// new probes, never overrule a supported plan or provide terminal credit.
export class TaughtInquiry {
  silent=0;
  used=0;
  touched=new Map();
  tested=new Set();
  previous;
  follow=false;
  inert=new Set();
  directionalResponse=false;
  contrasts=prior.contrastWhenStill?new SilentSites():undefined;
  observe(b,p,next){
    const id=Number(p.command.action_ref.slice(6)),data=p.command.data;
    const at=id===6?point(data.x,data.y):undefined;
    const changed=b.o.frame_hash!==next.o.frame_hash;
    if(this.contrasts){
      let part;
      if(id===6&&!changed){
        const scene=regions(flatten(b.rows));
        part=scene.parts[scene.labels[at]];
      }
      this.contrasts.observed(changed,part);
    }
    if(changed&&kind(id)==='move')this.directionalResponse=true;
    if(!changed)this.inert.add(kind(id));
    this.silent=changed?0:this.silent+1;
    this.previous={id,at,effect:changed?'changed':'still'};
    const key=identify(id,at);
    this.tested.add(b.o.frame_hash+'/'+key);
    this.touched.set(key,(this.touched.get(key)??0)+1);
    const taught=p.rule==='taught-inquiry';
    if(taught)this.used++;
    this.follow=changed&&id===6&&(taught||this.inert.has('operate'));
  }
  propose(b){
    if(this.used>=12||b.left<1||(!this.follow&&this.silent<2))return;
    const ids=b.o.available_action_refs.map(s=>Number(s.slice(6))).filter(n=>n>=1&&n<=6);
    // Switch modality only when there is another form of input to test.
    // Preserve exploratory movement once a direction has affected the board.
    if(!ids.includes(6)||!ids.some(n=>n<6)||this.directionalResponse)return;
    const switchMode=this.inert.has('move')&&kind(this.previous.id)==='move';
    if(!switchMode&&!this.follow&&!this.inert.has('operate')&&this.silent<10)return;
    const base=affordances(ids), ctx=context(ids,this.previous);
    const row=prior.actions[ctx]??prior.actions[base];
    if(!row)return;
    const grid=flatten(b.rows),candidates=[];
    const offer=(id,at,part)=>{
      const key=identify(id,at);
      if(this.tested.has(b.o.frame_hash+'/'+key))return;
      const role=actionRole(id,this.previous,at);
      const effect=anticipate(prior,ctx,role,id);
      const rating=row[role]??row[kind(id)]??prior.actions[base]?.[kind(id)]??0;
      if(!rating || (effect==='still'&&id!==6&&!this.follow))return;
      const support=prior.support[ctx+'/'+role]?.[effect]??0;
      const visual=part?featureScore(prior,ctx,part):0;
      const continuation=this.follow && id!==6;
      // After a successful selection contrast it with the complementary
      // operation. A second click has to compete on visible evidence.
      const overlap=this.contrasts?.similarity(part)??0;
      const score=rating+visual+Number(part?.reference??false)*.35+Number(continuation)*1.3+Number(switchMode&&id===6)*.6
        + (part?.features[0]==='0-compact' ? .15:0) - (part?.area<4 ? .25:0)
        - .38*(continuation?0:Math.max(this.touched.get(key)??0,overlap));
      if(score>0)candidates.push({score,id,at,role,effect,support,part,overlap});
    };
    for(const id of ids){
      if(id!==6)offer(id);
      else for(const p of regions(grid).parts)if(p.area<grid.length/3)offer(id,p.at,p);
    }
    // With equal evidence prefer an interior seed to an outer decoration.
    const eccentricity=p=>p.at===undefined?0:Math.abs(p.at%64-31.5)+Math.abs((p.at>>6)-31.5);
    const best=candidates.sort((a,b)=>b.score-a.score||eccentricity(a)-eccentricity(b))[0];
    if(!best)return;
    const {id,at,role,effect,support,part,overlap}=best;
    const world=new WorldGraph(b.o.frame_hash,this.used);
    const source=world.node('cause','intervention',{role});
    const target=world.node('response','display',{features:part?.features??[]});
    const hypothesis=world.echo(world.link(source,'responseTo',target,'induction'));
    const data=id===6?{x:at%64,y:at>>6}:{};
    return {rule:'taught-inquiry',cost:1,support:1,operations:['R02'],
      command:{action_ref:'ACTION'+id,data},
      induction:{taught:{schema:hypothesis.schema,ctx,role,effect,support,
        features:part?.features??[],...(overlap?{overlap}:{}),alternative:candidates.find(c=>c.role!==role)?.role}},
      test:next=>outcome(grid,flatten(next.rows),id,at,false)===effect};
  }
}