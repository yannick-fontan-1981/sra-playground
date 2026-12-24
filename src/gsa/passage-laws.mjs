// Recover directional preconditions and distinguish entering a site from
// reversing a crossing while still on it. Local evidence supersedes a
// proposed converse. Counterexamples must survive the change of view.
import { Crossings,projectApproach } from './crossing-analogy.mjs';
const opposite=[0,2,1,4,3];
const site=(z,p)=>z+'/'+p;
const pattern=(rooms,z,p)=>rooms[z].cells.get(p);
const descriptor=(rooms,z,p)=>pattern(rooms,z,p)?z+'/'+pattern(rooms,z,p):undefined;
function add(map,k,t){
  const set=map.get(k)??new Set();
  set.add(t);
  map.set(k,set);
}
function sole(map,k){
  const s=map.get(k);
  if(s?.size===1)return [...s][0];
}

export function compatibleApproaches(run,facing,samples){
  if(!facing)return;
  const tests=[
    ['oriented',d=>d===facing],
    ['axial',d=>d===facing||d===opposite[facing]],
    ['free',()=>true],
  ];
  if(!samples?.size)return {model:'converse',admit:tests[0][1]};
  const observed=[...samples].map(item=>item.split('/'));
  const evidence=[...new Set(observed.map(t=>t[0]))];
  const candidates=run.project('K01',{
    Modèle:tests.map(([name])=>[name]),
    Défini:tests.flatMap(([name])=>evidence.map(k=>[name,k])),
    Observé:observed,
    Permis:tests.flatMap(([name,check])=>evidence.map(k=>[name,k,check(+k)?'cross':'block'])),
  },'m');
  const best=tests.find(([k])=>candidates.includes(k));
  return best?{model:best[0],admit:best[1],candidates}:undefined;
}

export class PassageLaws {
  constructor(rooms,options){
    this.rooms=rooms;
    this.options=options;
    this.entries=new Map();
    this.samples=new Map();
    this.deduced=new Map();
    this.memory=new Map();
    this.projected=new Map();
    this.inverse=new Map();
    this.facing=new Map();
    this.complement=new Map();
    this.applied=new Set();
    if(options.discoveries)this.discoveries=new Crossings(rooms);
  }
  evidence(from,pos,d,observed){
    const kind=descriptor(this.rooms,from,pos);
    if(!kind)return;
    const event=d+'/'+(observed?'cross':'block');
    if(!this.samples.get(kind)?.has(event)){
      add(this.samples,kind,event);
      this.deduced.delete(kind);
    }
  }
  record(from,pos,d,to,still,source){
    const k=site(from,pos)+'/'+d;
    if(!still)this.evidence(from,pos,d,true);
    this.discoveries?.observe(from,pos,to,source);
    const key=k+'/'+to+'/'+Number(still);
    if(!this.entries.has(key))this.entries.set(key,{from,pos,d,to,still,source});
  }
  update(run){
    const {episodes,similarity,reverse}=this.options;
    // Process only additions. Algebraic projections here are unions, so
    // independent batches neither erase nor multiply previous evidence.
    const fresh=[...this.entries].filter(([key])=>!this.applied.has(key));
    const types=[],effects=[],spec=[],commands=[],dest=[];
    for(const [key,{from,pos,d,to,still}]of fresh){
      const instance='encounter/'+this.applied.size;
      this.applied.add(key);
      spec.push([instance,site(from,pos)+'/'+Number(still)]);
      commands.push([instance,'ACTION'+d]);
      dest.push([instance,to]);
      const role=descriptor(this.rooms,from,pos),other=descriptor(this.rooms,to,pos);
      if(role){
        types.push([instance,role]);
        effects.push([instance,to+'/'+d]);
      }
      if(other&&reverse&&from!==to){
        types.push(['inverse/'+instance,other]);
        effects.push(['inverse/'+instance,from+'/'+opposite[d]]);
      }
    }
    if(episodes&&spec.length){
      for(const [id,action,out]of run.rows('D02',{Épisode:spec,Geste:commands,Résultat:dest}))
        add(this.memory,id+'/'+action,out);
    }
    if(similarity&&types.length){
      // Preserve the epistemic boundary between observed instances
      // and hypothetical reciprocal ones.
      for(const inverse of [false,true]){
        const part=types.filter(([x])=>x.startsWith('inverse/')===inverse);
        if(!part.length)continue;
        const relevant=effects.filter(([x])=>x.startsWith('inverse/')===inverse);
        for(const [role,t]of run.rows('C05',{Instance:part,Effet:relevant})){
          const [to,d]=t.split('/').map(Number);
          add(inverse?this.inverse:this.projected,role,to);
          add(inverse?this.complement:this.facing,role,d);
          this.deduced.delete(role);
        }
      }
    }
    const known=new Set([...this.facing.keys(),...this.complement.keys()]);
    if(this.options.across&&this.options.directional){
      for(const [role,value]of this.deduced)
        if(value?.origins&&(fresh.length||known.has(role)))this.deduced.delete(role);
      for(const [z,r]of this.rooms.entries())for(const p of r.cells.keys()){
        const role=descriptor(this.rooms,z,p);
        if(!role||known.has(role)||this.deduced.has(role))continue;
        const analogy=projectApproach(role,this.facing,this.complement);
        if(!analogy)continue;
        const test=compatibleApproaches(run,analogy.direction,this.samples.get(role));
        if(test)this.deduced.set(role,{...test,origins:analogy.origins});
      }
    }
    for(const role of known){
      if(!this.options.directional||this.deduced.has(role))continue;
      const source=this.facing.has(role)?this.facing:this.complement;
      // A second attested approach can falsify orientation without
      // falsifying the less restrictive axis or free-entry models.
      const direction=this.facing.has(role)?[...source.get(role)][0]:sole(source,role);
      this.deduced.set(role,compatibleApproaches(run,direction,this.samples.get(role)));
    }
  }
  crossing(z,p,d,still){
    const role=descriptor(this.rooms,z,p);
    const fact=sole(this.memory,site(z,p)+'/'+Number(still)+'/ACTION'+d);
    const transfer=sole(this.projected.has(role)?this.projected:this.inverse,role);
    const requirement=this.deduced.get(role);
    if(fact!==undefined)return {zone:fact,rule:'witness'};
    if(requirement&&!requirement.admit(d))return;
    if(transfer!==undefined)return {zone:transfer,rule:this.projected.has(role)?'role':'converse'};
    return {zone:z,rule:role?'unknown':'walk'};
  }
  successor(z,p,next,d){
    const mark=descriptor(this.rooms,z,p),limit=this.deduced.get(mark);
    const limited=limit&&!limit.admit(opposite[d]);
    // In the absence of approach filters, a reciprocal crossing can
    // still be proposed by the observed direction of the counterpart.
    const explicit=!this.options.directional&&this.options.stationary&&mark&&
      sole(this.facing.has(mark)?this.facing:this.complement,mark)===d;
    if(limited||explicit){
      if(!explicit&&(!limit.admit(d)||!this.options.stationary))return;
      const back=this.crossing(z,p,d,true);
      if(back&&back.zone!==z)return {...back,at:p,reverse:true};
      if(limited)return;
    }
    if(!this.rooms[z].cells.has(next))return;
    const out=this.crossing(z,next,d,false);
    if(out&&this.rooms[out.zone].cells.has(next))return {...out,at:next};
  }
  constraints(){
    return [...this.deduced].map(([role,test])=>({role,model:test?.model??'unresolved',
      examples:[...(this.samples.get(role)??[])],candidates:test?.candidates??[],
      ...(test?.origins?{origins:test.origins}:{})}));
  }
}
