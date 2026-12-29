// Approved episodes only. Separate a reference reconstructed from the
// later public actions from every proposed frame, role and destination.
// This is a diagnostic of what went missing before the first plan.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {successes} from './admitted-games.mjs';
import {approved} from './semantic-choice-audit.mjs';
import {episodes,witness} from './site-hypotheses-audit.mjs';
import {decode} from './distill-records.mjs';
import {read,evidence,save,digest,matchSet} from './harness.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {survey,surveys} from '../../src/gsa/factors/grounds.mjs';
import {MotionView} from '../../src/gsa/factors/motion-view.mjs';
import {fromView} from '../../src/gsa/factors/relational-motion.mjs';
import {readOccupants} from '../../src/gsa/factors/disclosures.mjs';

const catalogue={};
export function forGroup(name,code){
  const sets=catalogue[name]??=read(evidence+name+'.json.gz').folds;
  const target=sets.filter(f=>f.test.includes(code));assert.equal(target.length,1);
  const [f]=target;assert(!f.donors.includes(code));assert.equal(f.hash,digest(f.models));
  return f.models;
}
export function collect(data){
  matchSet(data.map(t=>t.source),successes);
  const rows=[];
  for(const {source,trace}of data)for(const sequence of episodes(source,trace)){
    const ref=witness(sequence);
    if(!ref?.finish)continue;
    const {actor,finish,m}=ref;
    const observation=sequence.map(({w,frame,menu,d})=>({w,frame,menu,d}));
    rows.push({code:source.code,observation,reference:{pitch:m.stride,phase:m.phase,actor:actor.source,finish:finish.source}});
  }
  const original=read(evidence+'U386d-arguments.json');
  assert.equal(rows.length,original.tally.witness);
  return {rows,hash:digest(rows)};
}
export const image=t=>scan(decode(t.frame,t.w));
export function recover(seq,roles,settings={}){
  const sensor=new MotionView();
  sensor.eligible(seq[0].menu);
  let s=image(seq[0]);
  const counts={metric:0,built:0,readable:0};
  for(let i=0;i<seq.length-1;i++){
    const c=seq[i];
    if(typeof c.d==='string'){sensor.boundary();sensor.eligible(seq[i+1].menu);s=image(seq[i+1]);continue}
    const n=image(seq[i+1]);
    const result=sensor.recover(s,n,{d:c.d},roles,undefined,(view,menu)=>{
      counts.metric++;
      const g=fromView(view,menu,roles,{},settings);
      if(!g)return;
      counts.built++;
      const measured=readOccupants(g,n);
      if(!measured||measured.state.agents[0]!==g.step[c.d][g.base.agents[0]])return;
      counts.readable++;
      return g;
    });
    if(result)return {counts,model:result,step:i+1};
    s=n;
  }
  return {counts};
}
const agrees=(m,ref)=>!!m&&m.stride===ref.pitch&&String(m.phase)===String(ref.phase);
export function assessment(g,ref,opening=true){
  if(!g)return 'absent';
  if(!agrees(g.m,ref))return 'chart';
  if(opening&&g.m.hit(ref.actor)!==g.m.cells[g.base.agents[g.base.turn]])return 'actor';
  const target=g.m.hit(ref.finish);
  return g.sites.some(i=>g.m.cells[i]===target)?'target':'other';
}
const add=(t,k)=>t[k]=(t[k]??0)+1;
export function audit(packet){
  assert.equal(packet.hash,digest(packet.rows));
  const first={},gaps={},metric={},reconstruction={},late={},recovered={},rows=[];
  for(const row of packet.rows){
    const {code,observation}=row;
    const roles=forGroup('U141-inferences',code).inferences.find(t=>t.op==='relative').roles;
    const s=image(observation[0]),menu=observation[0].menu;
    const all=[...surveys(s,roles)],view=survey(s,roles),start=fromView(view,menu,roles);
    const built=recover(observation,roles,{inferVacancy:true});
    const ref=row.reference;
    const initial=assessment(start,ref);
    const next=assessment(built.model,ref,false);
    add(first,initial);add(late,next);
    if(initial!=='target'){
      const any=all.filter(v=>agrees(v.m,ref));
      const has=any.some(v=>v.m.hit(ref.actor)===v.active);
      const gap=!view?'noSurvey':!agrees(view.m,ref)?'wrongGrid':view.m.hit(ref.actor)!==view.active?
        'wrongActor':!start?'noTarget':'otherTarget';
      add(gaps,gap);
      add(metric,has?'actor':any.length?'grid':'absent');
      add(reconstruction,!built.counts.metric?'noView':!built.counts.built?'noModel':!built.counts.readable?'notTracked':'tracked');
      add(recovered,next);
    }
    rows.push({code,initial,next,...built.counts,step:built.step??null});
  }
  return {scope:'Admitted historical arrivals only. Opening role without a supplied pitch or actor. A later model is evaluated by a stable destination and matching grid only. No conclusion about the later actor or success.',
    source:packet.hash,first,gaps,metric,late,reconstruction,recovered,rows};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const data=collect(approved());
  if(process.argv[3])save(process.argv[3],data);
  const report=audit(data);save(process.argv[2],report);
  const {rows,...result}=report;console.log(JSON.stringify(result));
}
