// Protect commitments. Compare only alternative ways of addressing the
// current scene when the original step repeats a local experiment.
import {projections} from './encounter-effects.mjs';
import {aspects,RelationsOfAction} from './approach-fields.mjs';
import {predictions,lensNames,validateApproaches} from './approach-classes.mjs';

const grade=(r,k,a,b)=>{
  const inherited=projections(a,r,k).mean;
  const readings=predictions(b,r,k);
  return {...readings,inherited,pool:(inherited+readings.mean)/2};
};
export function rankOptions(group,old,model){
  return group.map(r=>{
    const credit=grade(r,'credit',old,model),novel=grade(r,'novel',old,model);
    return {credit,novel,stamp:JSON.stringify([r.site,r.local,r.context]),input:r.input,
      attempted:!!(r.history&(1<<aspects.history.indexOf('attempted'))),
      refused:!!(r.history&(1<<aspects.history.indexOf('refused')))};
  });
}
export function chooseApproach(features,at,stalled,policy){
  const start=features[at];
  const {effect='novel',method='pool',scope='all',agreement=false,protect=false}=policy;
  const gate=stalled||start.attempted;
  if(scope==='stalled'&&!gate||scope==='attempted'&&!start.attempted)return;
  const choices=[];
  for(const [i,t]of features.entries()){
    if(i===at)continue;
    if(scope==='same'&&t.stamp!==start.stamp)continue;
    if(agreement&&lensNames.some(k=>t[effect][k]<start[effect][k]))continue;
    if(protect&&(t.credit.pool<start.credit.pool||t.novel.pool<start.novel.pool||t.attempted))continue;
    const margin=t[effect][method]-start[effect][method];
    if(margin>0)choices.push({i,margin});
  }
  choices.sort((a,b)=>b.margin-a.margin);
  if(choices.length&&(!choices[1]||choices[0].margin-choices[1].margin>1e-9))return choices[0];
}

export const approachMeasures='considered familiar opposed admitted aligned omitted separated selected interrupted progress novel credit ineffective defeated';
export class ApproachChoice{
  constructor(model,settings={}){
    this.model=validateApproaches(model);
    this.settings=settings;
    this.counts=Object.fromEntries(approachMeasures.split(' ').map(k=>[k,0]));
    this.relations=new RelationsOfAction();
  }
  reset(){this.relations.reset()}
  propose(s,rows,w,prior,stalled){
    const c=this.counts;
    c.considered++;
    const known=this.relations.describe(s,rows[0].c,rows[0].reading,w);
    const familiar=!!(known.history&(1<<aspects.history.indexOf('attempted')));
    if(familiar)c.familiar++;
    if(!familiar&&!(this.settings.stalled&&stalled)){c.omitted++;return}
    const described=rows.map((r,i)=>({...r.reading,...(i?this.relations.describe(s,r.c,r.reading,w):known)}));
    const features=rankOptions(described,prior,this.model);
    if(features.slice(1).some(t=>t.stamp===features[0].stamp&&t.novel.pool!==features[0].novel.pool))
      c.separated++;
    const policy={scope:this.settings.stalled?'stalled':'attempted',protect:true};
    const answer=chooseApproach(features,0,stalled,policy);
    if(!answer){c.aligned++;return}
    const {i,margin}=answer,t=rows[i],original=features[0],next=features[i];
    c.opposed++;
    if(margin<=t.cost||t.used){c.omitted++;return}
    c.admitted++;
    const proof={changed:true,modified:true,approach:true,forecast:next.novel.pool,parent:original.novel.pool,
      margin:margin-t.cost,competitors:rows.length,choice:i,input:next.input,
      familiar,projectedCredit:next.credit.pool,priorCredit:original.credit.pool,
      history:next.novel.history,geometry:next.novel.geometry,operation:next.novel.operation};
    return {key:t.key,choice:t.p,proof};
  }
  observe(s,c,q,w,n,value,pending,key){
    this.relations.observe(s,c,q,w,n,value>0);
    if(!pending?.proof?.approach)return;
    const stats=this.counts;
    if(pending.key!==key){stats.interrupted++;return}
    stats.selected++;
    stats.progress+=+(value>0);stats.novel+=+(value===1);stats.credit+=+(value===2);
    stats.ineffective+=+(value===0);stats.defeated+=+(value===-1);
  }
}
