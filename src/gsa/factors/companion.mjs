// A joint placement is a testable intention. It needs evidence of a
// relative displacement, a compatible cohort and a complete distribution.
// Goals and motion remain separate claims all the way to credit.
import {conversion,episodeAfter,impose,groundConditions,changes,actual,reviseParticipant} from './substances.mjs';
import {move,unit} from './scene.mjs';
import {faced,proposeEntry} from './landings.mjs';
import {tiles} from './tiling.mjs';
import {emblems,unique,id,signature,reuse,transferSubstrates} from './marks.mjs';
import {MotionEvents,balanced,signal,estimate} from './couplings.mjs';
import {sign,plan,access} from './arrangements.mjs';
import {itineraryUses,resumption} from './future-use.mjs';

function fingerprint(m,t){
  const f=t.x.fragments.find(x=>x.tag===t.tag);
  const labels=m.signs.get(t.tag);
  // Retain only common pigments of the previously identical carriers.
  const stable=t.x.fragments.filter(q=>labels.every(z=>z.fragments.some(x=>x.tag===q.tag)));
  return tile=>{
    const full=tile.fragments.some(q=>q.tag===t.tag);
    if(full)return true;
    if(stable.length===1||!stable.some(q=>q!==f&&tile.fragments.some(x=>x.tag===q.tag)))return false;
    const ink=tile.fragments.find(q=>q.tone===f.tone);
    return !!ink&&ink.mask.filter(p=>f.mask.includes(p)).length*2>=f.n;
  };
}


function infer(probe,r){
  const t=r.hit[0];
  if(!t||t.count**2>r.m.cells.length||t.n<2)return;
  const choices=balanced(r,t);
  if(choices.length!==1)return;
  const {h,k}=t,goal=choices[0];
  if(!goal.every(x=>x.fragments.length>1))return;
  const mask=signal(r,t,choices),guards=[];
  const prior=estimate(probe.lesson,mask,guards);
  return {tag:probe.selected.tag,h,k,contact:t.tag,goal:goal.map(id),initial:r.m,
    n:t.count,applies:fingerprint(r.m,t),ref:r.ref,identity:probe.selected.identity,comparison:{mask,guards,prior}};
}
// Keep only local material samples until the distribution is known.
// Full maps are never retained in the motion log.
function passages(r){
  if(id(r.a)===id(r.b))return [];
  const rows=[r.m.at(r.b.p),r.q.at(r.a.p)].map(cell=>({cell}));
  for(const f of r.hit){
    const cell=r.q.at(f.x.p);
    if(cell!==r.b)rows.push({cell,contact:f.tag});
  }
  return rows;
}
function learn(terrain,samples,contract){
  for(const {cell,contact}of samples){
    if(contact&&contact!==contract.contact)continue;
    terrain.free.add(id(cell));
    if(!contract.applies(cell)&&cell.copies>contract.n)terrain.vacant.add(cell.code);
  }
}
function snapshot(memory,m){
  const {contract,free,vacant}=memory;
  if(!contract)return;
  const actor=unique(m,contract.tag),locations=m.cells.filter(contract.applies);
  if(!actor||(contract.clauses?locations.length>contract.n:locations.length!==contract.n)||locations.includes(actor))return;
  const ids=new Map(m.cells.map((t,i)=>[id(t),i]));
  const floors=m.cells.map(t=>vacant.has(t.code)||free.has(id(t))||t===actor||locations.includes(t));
  const places=locations.map(t=>ids.get(id(t))),target=contract.goal.map(k=>ids.get(k));
  if(target.some(i=>i==null))return;
  const requirement=groundConditions(m,ids,contract.clauses);
  return {actor:ids.get(id(actor)),places,target,ids,floors,contract,m,free,vacant,requirement};
}
export function contextOf(engine,s){
  const h=engine.selected;
  if(!h||!engine.contract||!s)return;
  const m=tiles(s,h.d,h.phase);
  if(m)return snapshot(engine,emblems(m));
}
function positions(a,actor=a.actor,items=a.places){
  return [a.m.cells[actor].source,items.map(p=>a.m.cells[p].source)];
}
function prove(a,path){
  const [actor,objects]=positions(a);
  return {actor,objects,aim:a.target.map(p=>a.m.cells[p].source),
    ...a.requirement&&{conditions:changes(a,path)},
    ...a.contract.entry&&{entry:a.contract.entry,relays:path.map(t=>t.edge.partners)},
    witness:[a.contract.tag,a.contract.contact],trigger:a.contract.ref,pattern:a.contract.contact?[a.contract.h,a.contract.k]:null,
    ...a.contract.identity&&{identity:a.contract.identity},
    stride:a.m.stride,phase:a.m.phase,recalled:!!a.contract.recalled,comparison:a.contract.comparison,
    future:path.map(({edge:{state}})=>positions(a,state.actor,state.items))};
}
function same(a,b){return JSON.stringify(a)===JSON.stringify(b)}
export class Companions extends MotionEvents{
  constructor(options={},continuity={},lesson,entry,identity){
    super(identity);
    this.options=options;this.continuity=continuity;this.lesson=lesson;
    this.entry=options.entryEnabled?entry:undefined;
    this.vacant=new Set();this.free=new Set();this.samplesOfGround=[];
    this.success=0;
    if(options.combineConditions)this.recent=[];
  }
  begin(s){
    if(this.initiated)return;
    this.initiated=true;
    this.origin=s;
    const memory=this.continuity;
    const intent=proposeEntry(s,memory,this.entry);
    if(intent)this.seek(intent);
    if(this.contract||!memory.episode||this.options.noRecallCompanion)return;
    const match=reuse(s,memory,this.options.noResizeMotion);
    if(!match)return;
    const {tag,goal,contact,m}=match,{h,k,episode}=memory,d=m.stride;
    const figure=unique(m,tag),stock=m.signs.get(contact),targets=m.signs.get(goal);
    if(!figure||!stock||targets?.length!==stock.length||targets.includes(figure)||
      stock.includes(figure)||stock.some(x=>targets.includes(x)))return;
    this.selected={d,tag,phase:m.phase,support:0};
    this.vacant=new Set(this.options.noSurfaceRecall?[]:transferSubstrates(memory.d,d,memory.floor));
    this.free=new Set(targets.map(id));
    this.contract={tag,h,k,contact,goal:targets.map(id),initial:m,
      n:stock.length,applies:fingerprint(m,{x:stock[0],tag:contact}),ref:episode,recalled:true};
  }
  seek(intent){
    const {m,actor,destination,note,comparison}=intent;
    const {d,tag,ref}=note;
    const relation=this.options.noRelayTransfer||this.options.noRecallCompanion?undefined:this.continuity;
    const contact=relation?.tag===tag&&relation.d===d?relation.contact:undefined;
    const stock=m.signs.get(contact)??[];
    if(stock.includes(actor)||stock.includes(destination))return;
    const applies=stock.length?fingerprint(m,{x:stock[0],tag:contact}):()=>false;
    const h=stock.length?relation.h:[0,0],k=stock.length?relation.k:[0,0];
    this.vacant=new Set(this.options.noSurfaceRecall?[]:note.floor);
    this.free=new Set([id(destination)]);
    this.selected={d,tag,phase:m.phase,support:0};
    this.contract={tag,h,k,contact:stock.length?contact:null,goal:[id(destination)],initial:m,n:stock.length,
      applies,ref,recalled:true,relay:!this.options.noRelay,entry:{symbol:note.symbol,comparison,sourcePhase:note.phase,...stock.length&&{transfer:relation.episode}}};
    if(this.recent)impose(this.contract,relation,this.options,this.free,this.vacant);
  }
  remember(s,c,ref,step){
    if(!this.entry||!move(c.d)||step?.dependent&&!step.dependent.extension&&!step.dependent.entry)return;
    if(step?.dependent?.entry&&step.dependent.future.length===1){
      // Credit was obtained at the planned place. A later overlay
      // should not replace the visible mark that nominated it.
      this.continuity.entry={...this.continuity.entry,ref,floor:[...this.vacant]};
      return;
    }
    const option=faced(s,this.selected,c);
    if(!option?.lesson)return;
    const floor=this.contract?[...this.vacant]:[...new Set(this.samplesOfGround.filter(t=>!t.contact&&t.cell.copies>1).map(t=>t.cell.code))];
    this.continuity.entry={...option.lesson,ref,floor,phase:this.selected.phase};
  }
  retain(step,ref,joint=false){
    const z=this.contract;
    if(!z||this.strikes||!joint&&step?.dependent?.future.length!==1||z.entry)return;
    const m=z.initial;
    const goal=signature(m,z.goal.map(k=>m.cells.find(x=>id(x)===k)));
    if(!goal)return;
    // Coordinates, routes, map, old count and current action are discarded.
    Object.assign(this.continuity,{d:m.stride,tag:z.tag,h:z.h,k:z.k,goal,contact:z.contact,
      floor:[...this.vacant],episode:ref,restriction:this.recent&&episodeAfter(z,this.junctions,ref,joint)});
  }
  integrate(records){
    for(const r of records){
      if(this.recent&&!this.contract?.entry&&!this.contract?.conversions?.length){
        this.recent.push(r);
        if(this.recent.length>12)this.recent.shift();
      }
      const samples=passages(r);
      if(!this.contract){
        const contract=infer(this,r);
        if(!contract){
          this.samplesOfGround.push(...samples);
          if(this.samplesOfGround.length>48)this.samplesOfGround.splice(0,this.samplesOfGround.length-48);
          continue;
        }
        this.contract=contract;
        this.free=new Set(contract.goal);
        learn(this,this.samplesOfGround,contract);
        this.samplesOfGround=[];
      }
      if(this.recent&&!this.contract.entry&&!this.contract.conversions?.length){
        this.contract.conversions=conversion(this.recent,this.contract);
        if(this.contract.conversions.length)this.recent=[];
      }
      learn(this,samples,this.contract);
    }
  }
  reject(){
    this.strikes=true;
    this.back=this.suffix=this.junctions=undefined;
    if(!this.contract?.recalled)return;
    // A failed transfer is not a local refutation of all possible dynamics.
    if(this.contract.entry)delete this.continuity.entry;
    else delete this.continuity.episode;
    this.selected=this.contract=undefined;
    this.free.clear();this.vacant.clear();
    this.strikes=false;this.success=0;
  }
  restore(exact,question){
    this.resumed=this.options.supportTests&&exact&&question?.witness&&
      Array.isArray(question.objects)&&Array.isArray(question.aim)?question:undefined;
    this.back=this.suffix=this.junctions=undefined;
    if(this.recent)this.recent=[];
    if(!exact)this.reject();
  }
  recordRemote(was,a,ref){
    if(!was||this.options.noRemoteAccess)return;
    const entry=this.junctions?.get(a.actor);
    if(entry&&was.actor!==a.actor&&was.m.cells[a.actor].code===entry.now)entry.crossed=ref;
    if(!a.target.every(t=>a.places.includes(t)||t===a.actor))return;
    for(const [i,t]of a.m.cells.entries())if(t.code!==was.m.cells[i].code&&
        ![a.actor,was.actor,...a.places,...was.places].includes(i)){
      this.junctions??=new Map();
      this.junctions.set(i,{ref,old:was.m.cells[i].code,now:t.code,acceptsActor:a.target.includes(a.actor)});
    }
  }
  after(s,n,c,ref,step,menu,left){
    this.back=this.suffix=this.resumed=undefined;
    if(!n){
      // Another projection may have earned the credit. Require independent
      // evidence in this representation before retaining any of its links.
      let joint=false;
      if(step?.inference?.terminal&&this.contract&&!this.strikes){
        const a=contextOf(this,s);
        if(a){
          if(this.contract.entry){
            const next=a.m.cells[a.target[0]];
            const cur=a.m.cells[a.actor];
            if(move(c.d)&&cur.p.every((u,i)=>u+unit[c.d][i]===next.p[i])){
              this.continuity.entry={...this.continuity.entry,ref,floor:[...this.vacant]};
              return;
            }
          }else if(sign(a.places)===sign(a.target)&&this.junctions){
            joint=[...this.junctions.values()].some(t=>t.crossed!=null);
          }
        }
      }
      this.remember(s,c,ref,step);
      this.retain(step,ref,joint);
      return;
    }
    this.observed=this.surfaces=undefined;
    if(!move(c.d)||this.strikes)return;
    this.integrate(this.see(s,n,c,ref));
    const prior=step?.dependent;
    const a=contextOf(this,n);
    this.observed=a?positions(a):undefined;
    if(prior?.conditions){
      const {converted,remote}=prior.conditions;
      const terms=converted.concat(remote);
      this.surfaces=actual(a?.m,terms);
      if(terms.length&&!same(terms.map(t=>t.expected),this.surfaces)){
        if(this.options.noReassign||!same(prior.future[0],this.observed)||
          !reviseParticipant(a.contract.clauses,prior.conditions,this.surfaces,ref)){
          this.reject();return;
        }
      }
    }
    if(prior){
      if(!same(prior.future[0],this.observed)){this.reject();return}
      this.success++;
      this.suffix=step.route.slice(1);
    }
    if(!a)return;
    if(this.contract.entry){
      if(prior?.future.length===1)this.reject();
      return;
    }
    const was=contextOf(this,s);
    this.recordRemote(was,a,ref);
    if(this.options.noHazardReturn||!was||left<3||sign(a.places)===sign(a.target)||
        sign(was.places)===sign(a.places))return;
    const possible=plan(a,menu,left,undefined,{suffix:this.suffix});
    // Never equate an exhausted search quota with evidence of a dead end.
    if(!possible?.blocked)return;
    const lost=plan(was,menu,left-1,new Set([String(c.d)]));
    if(lost?.path)this.back={ref,...prove(was,lost.path),commands:lost.path.map(t=>t.command)};
  }
  recovery(b,initial,previous){
    const trial=this.back;
    this.back=undefined;
    if(!trial||b.left<2||!previous||trial.ref!==previous.ref)return;
    if(b.canUndo)return {host:'undo',before:previous,rationale:'a reachable distribution lost its route',question:trial};
    if(!b.canReset||this.returned)return;
    const before=contextOf(this,this.origin);
    if(!before)return;
    const menu=initial.menu.split(',').map(k=>Number(k.slice(6)));
    const found=plan(before,menu,b.left-1);
    if(!found?.path)return;
    this.returned=true;
    return {host:'reset',before:initial,rationale:'a different placement route remains from the initial state',
      question:{ref:trial.ref,...prove(before,found.path),commands:found.path.map(t=>t.command)}};
  }
  offer(e,s,menu,left,plans){
    if(this.strikes)return;
    this.begin(s);
    const a=contextOf(this,s);
    if(!a)return;
    const done=!a.contract.entry&&sign(a.places)===sign(a.target);
    const pending=this.resumed;
    this.resumed=undefined;
    const restored=pending&&!done&&!a.requirement&&!a.contract.entry&&
      resumption(pending,prove(a,[]),left);
    const resume=restored?.commands&&{commands:restored.commands,
      proof:path=>restored.verify(prove(a,path).future)};
    const answer=done?access(a,menu,left,e.tried,this.junctions):
      plan(a,menu,left,e.tried,{resume,mobilityTrials:this.options.mobilityTrials,suffix:this.suffix,limit:a.requirement?24000:a.contract.entry?65000:30000,unassigned:this.options.relaxAssignment});
    if(!answer?.path){
      if(a.contract.entry){
        this.back=this.suffix=undefined;
        this.contract=this.selected=undefined;
        this.vacant.clear();this.free.clear();
        this.success=0;
      }
      return;
    }
    const {path}=answer,proof=prove(a,path);
    if(this.options.supportTests){
      proof.uses=itineraryUses([proof.actor,proof.objects],proof.future);
      if(restored)proof.reentry={...restored.review,used:!!answer.resumed};
    }
    if(answer.maneuver)proof.maneuver=answer.maneuver;
    if(answer.effort!=null)proof.crossed=answer.effort;
    if(done)proof.extension=answer.extension;
    else Object.assign(proof,{bound:answer.lb,checked:answer.checked});
    const prior=(a.contract.entry??a.contract).comparison?.prior??.5;
    const support=(this.success+1)/(this.success+2);
    plans.push({relation:'dependent',command:{d:path[0].command},terms:[],dependent:proof,
      expanded:answer.expanded,cut:answer.cut,route:path.map(t=>t.command),
      utility:1+Math.min(1,a.places.length/2)+support+1/path.length+(prior-.5)/(1+this.success)});
  }
  bind(plan,ask,facts){
    const proof=plan.dependent;
    if(!proof)return;
    ask('jointPositions',null,proof.future[0],'the contact or the displacement is different',()=>this.observed);
    if(proof.conditions){
      const {converted,remote}=proof.conditions;
      const expected=converted.concat(remote).map(t=>t.expected);
      if(expected.length)ask('surfaceResponse',null,expected,'the material or the passage responds differently',()=>this.surfaces);
    }
    if(proof.future.length===1){
      ask('jointOutcome',null,true,'the placement only establishes an intermediate condition',()=>false);
      facts.at(-1).credit=true;
    }
  }
}
