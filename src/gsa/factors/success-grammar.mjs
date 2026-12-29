// A credit witnesses one working history. It neither proves that its
// interventions were necessary nor that an unchosen gesture was wrong.
// Store relations, roles and relative actions, never a list of addresses.
import {move,unit,taxicab,locus} from './scene.mjs';
import {interior} from './response-learning.mjs';
import {measureBasis} from './meaning-branches.mjs';

export const recallCounts=()=>Object.fromEntries(
  'read considered familiar proposed promoted retained cyclic ignored learned antecedents continued confirmed contradicted asked issued won positive refused cold started partial'.split(' ').map(k=>[k,0]));
const distinct=xs=>[...new Set(xs)].sort();
const motion=d=>move(d)?'motion':d===5?'activation':'address';
const relation=m=>m.path.slice(0,5).join('/');
const name=(a,b)=>a===b?'same':'other';
function towards(c,t,previous){
  if(!t||!move(c.d)||!previous?.actor)return;
  const u=unit[c.d],origin=previous.actor.p;
  const along=u[0]*(t.p[0]-origin[0])+u[1]*(t.p[1]-origin[1]);
  return along>0?taxicab(t.p,origin)===along?'aligned':'toward':along<0?'away':'across';
}
function repeat(c,prev){
  const old=prev?.functions?.command;
  if(!old)return 'start';
  if(move(c.d)&&move(old.d)){
    if(c.d===old.d)return 'continue';
    const u=unit[c.d],v=unit[old.d];
    return u[0]*v[0]+u[1]*v[1]<0?'return':'turn';
  }
  if(c.p&&old.p)return taxicab(c.p,old.p)===0?'sameSite':'otherSite';
  return motion(old.d);
}
// Local appearance has no meaning across independent universes. Its
// optional contribution is separated from the relational description.
export function describeEvent(view,c,claims){
  const s=view.scene,previous=view.previous;
  const subject=claims.find(m=>m.path[4]==='contact')?.subject??
    (c.p?locus(s,c.p):claims[0]?.subject);
  const old=previous?.focus;
  const roles=distinct(claims.filter(t=>t.subject===subject).map(relation));
  const site=subject?.bounded?subject:undefined;
  const link=site&&old?[name(site.color,old.color),name(site.shape,old.shape),
    taxicab(site.p,old.p)<=Math.max(site.scale,old.scale)*2?'near':'far',
    site.p.some((x,i)=>x===old.p[i])?'aligned':'offset'].join('/'):'none';
  const form=site?[site.rectangular?'block':site.encloses.length?'hollow':'mark',
    site.margin===0?'edge':site.container?.bounded?'inset':'free',
    site.copies<=2?site.copies:'many',site.repeats>site.copies?'related':'plain'].join('/'):'empty';
  const focus=site?site.kind:undefined;
  const operation=motion(c.d),from=repeat(c,previous),target=towards(c,site,previous)??link;
  const qualified=roles.slice(0,12);
  return {operation,roles:qualified,form,from,target,focus};
}
function effect(claims,n,credit){
  if(credit)return 'end';
  let local=false,related=false;
  for(const m of claims){
    const r=measureBasis(m,n,false);
    local||=!!r.local;related||=!!r.related;
  }
  return local?related?'both':'self':related?'other':'indirect';
}
const prefix=word=>word.operation+'|';
export function signs(word){
  const p=prefix(word),base=word.roles.length?word.roles:['unbound'];
  return {
    form:p+word.form,
    role:p+base.join(','),
    relation:p+word.from+'|'+word.target,
    context:p+base.join(',')+'|'+word.form+'|'+word.from+'|'+word.target,
    appearance:word.focus?p+word.focus:undefined
  };
}
// The context can be a previous result or a recurrence of two events.
// A repeated pair is never interpreted as two independent endorsements.
function contexts(history){
  const last=history.at(-1),before=history.at(-2);
  if(!last)return ['any','start'];
  const result=t=>t.word.operation+'/'+t.effect;
  const role=t=>t.signs.role+'>'+t.effect;
  const options=['any','after/'+result(last),'role/'+role(last)];
  if(before)options.push('two/'+role(before)+'&'+role(last));
  return options;
}
const channels=['form','role','relation','context','appearance'];
const rate=(positive,total)=>positive/(total+1);
const row=()=>({total:0,final:0,count:new Map(),ends:new Map()});
function incidence(map,k){map.set(k,(map.get(k)??0)+1)}
export class SuccessGrammar{
  constructor(counts=recallCounts(),{appearance=false}={}){
    this.appearance=appearance;this.counts=counts;this.store=new Map();this.witnesses=0;
    this.boundary();
  }
  boundary(){this.history=[];this.states=new Map();this.pending=undefined}
  teach(){
    const prefix=[];
    for(const t of this.history){
      for(const context of contexts(prefix)){
        let x=this.store.get(context);
        if(!x){this.store.set(context,x=row());this.counts.antecedents++}
        x.total++;
        if(t.credit)x.final++;
        for(const k of channels){
          const value=t.signs[k];
          if(!value)continue;
          const label=k+'|'+value;
          incidence(x.count,label);
          if(t.credit)incidence(x.ends,label);
        }
      }
      prefix.push(t);this.counts.learned++;
    }
    this.witnesses++;this.counts.promoted++;
  }
  forecast(word,depth=3){
    const probes=signs(word),r=this.counts;
    r.read++;
    const active=contexts(this.history).slice(0,depth+1);
    const votes={};
    for(const k of channels)votes[k]=0;
    const final={};
    let value=0,conditional=0,depthSeen=0;
    for(const [j,context]of active.entries()){
      const x=this.store.get(context);
      if(!x)continue;
      let support=0;
      for(const k of channels){
        if(!probes[k])continue;
        const tok=k+'|'+probes[k];
        const n=x.count.get(tok)??0;
        if(!n)continue;
        const vote=rate(n,x.total);
        votes[k]=Math.max(votes[k],vote);
        if(k!=='appearance'){
          const terminal=x.ends.get(tok)??0;
          final[k]=Math.max(final[k]??0,rate(terminal,n)*rate(terminal,x.final));
          support+=vote;
        }
      }
      if(support>0){
        depthSeen=j;
        if(j)conditional=support/4;
        value=Math.max(value,support/4);
      }
    }
    r.familiar+=Number(value>0);r.continued+=Number(depthSeen>0);
    // Shared morphology alone cannot erase evidence differentiating
    // two roles. The average is a ranking score, not a probability.
    const ending=Object.values(final).reduce((a,b)=>a+b,0)/4;
    return {...votes,conditional,depthSeen,value,ending,witnesses:this.witnesses};
  }
  observe(view,c,claims,n,credit,over){
    const r=this.counts;
    if(over||!credit&&!n){this.boundary();return}
    const previous=interior(view.scene.rows);
    if(this.states.has(previous)){
      // Remove a publicly unproductive loop from the demonstration.
      // Do not infer impossibility of progress through hidden state.
      const i=this.states.get(previous);
      for(const t of this.history.splice(i)){this.states.delete(t.before);r.cyclic++}
    }
    if(!credit&&interior(n.rows)===previous){r.ignored++;return}
    const word=describeEvent(view,c,claims);
    if(!this.appearance)word.focus=undefined;
    this.states.set(previous,this.history.length);
    this.history.push({before:previous,word,signs:signs(word),credit,effect:effect(claims,n,credit)});
    r.retained++;
    if(credit){this.teach();this.boundary()}
  }
}

// Use the previous working histories to disambiguate the prior only.
// Scores are evidence for a useful attempt, never a declaration of victory.
export const sequenceSupport=x=>(x.role+x.form+x.relation+x.context)/4+x.conditional+x.ending;
export function recallGain(current,next,cost,counts){
  if(!current||!next||!current.recall||!next.recall||!next.recall.witnesses||
     !Number.isFinite(cost)||cost<0||!Number.isFinite(current.fixed))return;
  counts.considered++;
  if(current.fixed!==next.fixed||!next.recall.depthSeen)return;
  counts.asked++;
  const gain=sequenceSupport(next.recall)-sequenceSupport(current.recall)-cost;
  if(gain>.22){counts.proposed++;return gain}
}
// A tie between two expected successes carries different information
// from a tie between two doubtful interventions. The history must
// suggest completion to override a positive expectation of response.
export function resolveOpportunity(fixed,before,after){
  if(!Number.isFinite(fixed)||!before||!after)return false;
  return fixed<=.5||after.ending>.2&&after.ending>before.ending;
}
