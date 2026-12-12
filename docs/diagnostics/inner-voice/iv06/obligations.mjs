// Live native offers and acquired public facts only. Never construct a command.
import {createHash} from 'node:crypto';
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const cell=x=>x?.join(',');
const end=p=>p.steps.at(-1);
const scope=r=>r.split(':revision:')[0];
const contact='test_observed_object_interaction',park='bring_actor_to_unoccupied_destination';
const joint='test_complete_destination_arrangement';
const simple=p=>p.kind===contact&&!p.testsAccessTo?.length&&!p.experiment&&!p.exchangeScope&&
  !p.contactContrast&&p.steps.every(s=>s.select===undefined)&&!!end(p).contact;
const eligible=p=>simple(p)||p.kind===park;
const noChange=p=>p.effect.otherChanges?.length===0;
const reached=(p,actor,target)=>p.facts.actor===actor&&p.effect.matched===true&&
  cell(p.effect.to)===target&&cell(p.effect.from)!==target&&eq(p.facts.from,p.effect.from)&&noChange(p);
export const brief=p=>p&&({goal:p.kind,subject:p.ink,terminal:end(p).action.action_ref,
  stance:end(p).from,target:end(p).contact??end(p).to,length:p.steps.length,test:p.test?hash(p.test).slice(0,16):null});
function interrupted(history){
  const stop=history.findLast(p=>p.offer.kind===joint&&p.effect.matched===false&&p.facts.to&&
    eq(p.effect.from,p.effect.to)&&eq(p.effect.from,p.facts.from)&&noChange(p));
  if(!stop)return null;
  const barrier=cell(stop.facts.to);
  const release=history.findLast(p=>p.offer.kind===joint&&p.facts.actor===stop.facts.actor&&
    p.effect.otherChanges?.includes(barrier)&&p.effect.matched&&p.effect.to);
  const opener=release&&history.find(p=>p.effect.after===release.before&&p.effect.otherChanges?.includes(barrier)
    &&p.effect.matched&&p.facts.actor===release.facts.actor&&eq(p.effect.to,release.effect.from));
  return opener?{opener,release,stop,barrier}:null;
}

// Cost through the first resumption or recovery of placement. A changed
// surface invalidates the bound. Null is never evaluated as a free route.
export function forecast(p,entry,remaining,alternative){
  const t=end(p),prepare=p.steps.length-1;
  const branch=(keep,obligation,first,resume,restore,condition)=>{
    const total=resume===null||restore===null?null:prepare+1+resume+restore;
    return {keep,obligation,first,condition,cost:{prepare,test:1,resume,restore,total},
      feasible:total===null?null:total<=remaining};
  };
  const arrival=t.contact??t.to;
  const resume=entry?{goal:park,target:arrival,terminal:entry.command}:null;
  if(p.kind===joint)return {
    together:branch('joint positions','check credit','stop if credited',0,0,'official level change'),
    blocked:branch('last confirmed position','reopen access','test interaction',null,null,'truncate at failed step')};
  if(p.kind==='test_reachable_pressure_composition')return {
    reaction:branch('remote change','check persistence',joint,1,0,'new route while occupied'),
    unchanged:branch('attempt only','find other cause',contact,null,null,'no certified route')};
  if(!eligible(p)&&p.kind!==contact)return null;
  const other=alternative?brief(alternative):null;
  return {
    entry:branch('entry and unchanged surround','compare next contact',other,
      other?other.length:null,0,'if still admissible from the new position'),
    stationary:branch('non-entry for this command','restore placement if required',resume,
      0,entry?1:null,'same pose and local entry witnessed'),
    retreat:branch('new position only','recompute placement',resume,
      1,entry?1:null,'reversible step and same entry still accessible'),
    external:branch('changed cells','test persistence','recompute on new image',null,null,'no previous path guaranteed'),
    lost:branch('attempt only','suspend','re-identify',null,null,'unique track missing')};
}

export function regulator({info,cost,memory,cut,write}){
  const decisions=[],used=new Set();
  let v,compare;
  return {decisions,needAlternatives:eligible,
    init(api){v=this.observer=api.voice();compare=api.compare;},
    consider(p,pool,scene,h,o,rows,remaining){
      const past=v.history.filter(x=>scope(x.before)===scope(o.observation_ref));
      const frame=hash(rows),actor=p.ink,t=end(p),target=t.contact??t.to;
      const candidates=pool.filter(a=>simple(a)&&a.ink===actor&&a.steps.length<=remaining);
      const known=a=>past.filter(r=>reached(r,actor,end(a).contact??end(a).to)&&
        cell(r.effect.from)===end(a).from&&r.offer.steps[r.index].tile===end(a).tile);
      const novel=a=>{
        const seen=known(a);
        return seen.length>0&&!past.some(x=>x.facts.actor===actor&&x.command===end(a).action.action_ref&&
          seen.some(r=>r.startFrame===x.startFrame));
      };
      const compareOne=a=>compare(a,frame,past);
      const sight=known(p).at(-1),current=candidates.find(a=>a.test!==p.test);
      const f=forecast(p,sight,remaining,current);
      if(!f)return;
      const d={at:past.length+1,remaining,view:frame,original:brief(p),forecast:f};
      decisions.push(d);
      if(!eligible(p)||!scene.goals.includes(target)||scene.active.ink!==actor||
        h.selectedContactIntent?.at===o.observation_ref||p.steps.some(s=>s.select!==undefined))return;
      const parent=interrupted(past);
      const coverage=scene.goals.map(g=>past.findLast(r=>reached(r,actor,g)));
      const pair=scene.goals.length>1&&coverage.every(Boolean)&&
        !scene.actors.some(a=>a.ink!==actor&&scene.goals.includes(a.cell));
      if(!pair)return;
      const open=candidates.filter(a=>scene.goals.includes(a.target)&&novel(a));
      const last=past.at(-1);
      const unaltered=last&&last.effect.after===o.observation_ref&&last.effect.endFrame===frame;
      const sameAnchor=parent&&scene.actors.some(a=>a.ink===parent.stop.facts.actor&&a.cell===cell(parent.stop.effect.to))
        &&parent.stop.facts.actor!==actor;
      const complete=parent&&sameAnchor&&eq(scene.goals,parent.stop.facts.goals.map(cell));
      const select=(rule,a,sources,comparison)=>{
        d.rule=rule; d.sources=sources.map(r=>r.n); d.alternative=brief(a);
        d.rival=forecast(a,known(a).at(-1),remaining,null);
        d.comparison=comparison;
        // A tested passage between two known stances gives a sharper
        // conditional successor than a generic restoration. No route is issued.
        if(rule==='information'){
          const peer=coverage.find(r=>cell(r.effect.to)!==target&&r.completed);
          const path=peer?.offer.steps.slice(0,-1);
          const back=path?.findIndex(step=>step.from===t.from);
          if(back>=0&&path[0].from===target&&path.at(-1).to===cell(peer.effect.from)){
            const contactAtOther={goal:contact,target:cell(peer.effect.to),stance:cell(peer.effect.from)};
            const estimate=(prepare,resume,restore)=>({prepare,test:1,resume,restore,total:prepare+1+resume+restore});
            const goal='compare a new test at the other witnessed stance';
            const direct=estimate(a.steps.length-1,path.length-back+1,0);
            const via=estimate(p.steps.length-1,path.length+1,0);
            Object.assign(d.forecast.entry,{first:contactAtOther,obligation:goal,cost:via,
              feasible:via.total<=remaining,condition:'same approach still admissible, no priority change'});
            if(cost&&cut!=='return')Object.assign(d.rival.stationary,{first:contactAtOther,obligation:goal,
              cost:direct,feasible:direct.total<=remaining,condition:'unchanged stance, available test and optional placement'});
            else d.rival.stationary.obligation='restore the unoccupied mark';
          }
        }
        if(write){used.add(rule+':'+(rule==='resume'?target:''));d.applied=true;return a;}
      };
      if(!unaltered)return;
      // I. Same approach and same earlier entry. Information only.
      const entryProof=cut==='entry'?null:sight;
      const surrounding=cut==='outside'?null:sight?.effect.otherChanges;
      if(info&&!used.has('information:')&&simple(p)){
        const c=compareOne(p);
        const prior=c?.known[0];
        if(c?.known.length===1&&c.physical.length===1&&c.local.verdict==='new'&&
          prior===entryProof&&surrounding?.length===0){
          const a=open.find(a=>a.test!==p.test&&a.steps.length<remaining&&a.steps.length<=p.steps.length&&
            compareOne(a)?.candidate.key===c.candidate.key&&compareOne(a).exposure.verdict==='new');
          if(a)return select('information',a,[prior],{ordinary:p.steps.length,stationary:a.steps.length+1,novel:true});
        }
      }
      // C. An optional round trip to a previously visited mark can wait.
      if(cost&&p.kind===park&&!used.has('resume:'+target)&&last.completed&&last.facts.actor===actor&&
        last.offer.target===target&&noChange(last)&&last.effect.to&&cell(last.effect.to)!==target&&
        entryProof&&surrounding?.length===0){
        const a=open[0];
        if(a){
          const previous=known(a).at(-1);
          const reverse=cut==='return'?null:past.findLast(x=>x.facts.actor===actor&&cell(x.effect.from)===target&&
            cell(x.effect.to)===t.from&&x.effect.matched&&noChange(x));
          const overlap=p.steps.length===1||a.steps[0].to===t.from;
          if(overlap&&reverse&&remaining>=a.steps.length+1)
            return select('resume',a,[sight,last,previous,reverse],{viaMark:a.steps.length+3,
              direct:a.steps.length+1,restoreIfStationary:1,saved:2});
        }
      }
      // M. One new non-mark contact when the known stances are exhausted.
      const obligation=cut==='obligation'?null:parent;
      if(memory&&complete&&obligation&&!used.has('parent:')&&!open.length&&
         last.completed&&last.facts.actor===actor&&noChange(last)&&
         scene.goals.every(g=>past.some(x=>x.completed&&x.offer.target===g&&x.facts.actor===actor))){
        const a=candidates.find(a=>!scene.goals.includes(a.target)&&!scene.actors.some(x=>x.cell===a.target)
          &&!past.some(x=>x.completed&&x.offer.target===a.target)&&a.steps.length*2<=remaining);
        if(a)return select('parent',a,[parent.opener,parent.release,parent.stop,...coverage],
          {jointStillOpen:true,approach:a.steps.length-1,conditionalRetrace:a.steps.length-1,
            maximumIfStationary:a.steps.length*2-1,afterMutation:null});
      }
    }};
}
