// Compare two reference points at fixed actions and observations.
// The secondary proposal is fitted to the BEFORE image. No expected
// landing or observed displacement may decide which return to track.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {scan,key,contains,unit,at,vector} from '../../src/gsa/factors/scene.mjs';
import {survey,surveys} from '../../src/gsa/factors/grounds.mjs';
import {perimeter} from '../../src/gsa/factors/perimeter.mjs';
import {indexLattice} from '../../src/gsa/factors/lattice.mjs';
import {confirm} from './motion-returns.mjs';
import {assess} from './latent-lattices.mjs';
import {read,evidence,digest,save,sum} from './harness.mjs';
function identify(frame,kind){
  const items=scan(frame).kinds.get(kind);
  return items?.length===1?items[0].p:null;
}
export function propose(frame,mark){
  const f=survey(scan(frame));
  if(!f||mark&&!contains(f.active.bbox,mark))return null;
  const {d,phase,m,active}=f;
  const outline=perimeter(m,active)??null;
  return {center:active.source,d,phase,tone:active.center,outline,
    predictions:unit.slice(1).map(v=>at(active.source,v,d))};
}
function observe(frame,proposal){
  const {d,phase,tone,outline}=proposal;
  const candidates=[...surveys(scan(frame),undefined,{d,phase,tones:[tone]})].filter(t=>t.active.center===tone);
  if(candidates.length!==1)return null;
  const {active,m}=candidates[0];
  const rim=perimeter(m,active,outline??undefined);
  return {center:active.source,rim:!!(rim&&outline&&rim.radius===outline.radius&&outline.tone===rim.tone)};
}
export function testCenter(proposal,branch,credit){
  if(!proposal)return {status:'noFit'};
  if(credit)return {status:'boundary'};
  const q=observe(branch.observation.frame,proposal);
  if(!q)return {status:'unreadable'};
  const goal=proposal.predictions[branch.action-1];
  const status=key(q.center)===key(proposal.center)?'stationary':
    key(q.center)===key(goal)?'predicted':'otherMovement';
  return {status,...q};
}
function distance(choice,p,position){
  const grid=indexLattice([p],...choice.basis);
  return grid.locate(position)??null;
}
export function other(choice,u,i,branch){
  const q=u.returns[i].q;
  if(!q||u.records[i]!=='otherMovement')return null;
  const readings=branch.film.map(frame=>identify(frame,choice.kind));
  const path=readings.filter((p,j)=>p&&(!readings[j-1]||key(p)!==key(readings[j-1])));
  const target=u.predictions[i];
  const prior=path.findIndex(p=>key(p)===key(target));
  const via=prior>=0&&key(target)!==key(q);
  const first=path.find(p=>key(p)!==key(u.p));
  return {delta:vector(u.p,q),address:distance(choice,u.p,q),
    residual:vector(target,q),predictedVisible:via,
    firstVisible:!!first&&key(first)===key(target),images:readings.length,path};
}
function crossed(a){return a.slice(0,2).includes('predicted')&&a.slice(2).includes('predicted')}
export function measure(t,frames){
  let j=0;
  const cases=t.cases.map(c=>{
    const trials=c.trials.map(u=>{
      const {before,branches,index}=frames.points[j++];
      assert.equal(index,u.index);
      assert.deepEqual(identify(before.frame,c.choice.kind),u.p);
      const proposal=propose(before.frame,u.p);
      const impacts=branches.map((b,i)=>{
        const actual=u.returns[i];
        if(!actual.credit)assert.deepEqual(identify(b.observation.frame,c.choice.kind),actual.q);
        return {action:b.action,base:u.records[i],response:testCenter(proposal,b,actual.credit),
          deviation:other(c.choice,u,i,b)};
      });
      const measured=impacts.map(t=>t.response.status);
      return {index,origin:u.p,proposal,impacts,baseCrossed:crossed(u.records),
        centerCrossed:crossed(measured),basis:measured};
    });
    const group=trials.length===2&&trials.every(t=>t.proposal);
    const common=group&&trials[0].proposal.d===trials[1].proposal.d&&
      key(trials[0].proposal.phase)===key(trials[1].proposal.phase)&&
      trials[0].proposal.tone===trials[1].proposal.tone&&
      key(trials[0].proposal.center)!==key(trials[1].proposal.center);
    const original=assess(c).replicated;
    const center=common&&trials.every(t=>t.centerCrossed&&!t.basis.includes('otherMovement'));
    const withRim=center&&trials.every(t=>t.proposal.outline&&
      crossed(t.impacts.map(a=>a.response.rim?a.response.status:'unsupported')));
    return {level:c.level,original,center,withRim,trials};
  });
  assert.equal(j,frames.points.length);
  return {code:t.code,cases};
}
function counts(xs,project){
  const data=Object.groupBy(xs,project);
  return Object.fromEntries(Object.entries(data).map(([k,v])=>[k,v.length]));
}
export function summarize(rows){
  const cases=rows.flatMap(r=>r.cases.map(c=>({...c,code:r.code})));
  const trials=cases.flatMap(c=>c.trials);
  const eligible=trials.filter(t=>t.proposal);
  const chosen=eligible.flatMap(t=>t.impacts);
  const other=trials.flatMap(t=>t.impacts.map(q=>q.deviation).filter(Boolean));
  const select=fn=>cases.filter(fn).map(t=>t.code+'-'+t.level);
  return {sites:trials.length,proposals:eligible.length,eligible:chosen.length,
    reference:counts(chosen,t=>t.base),center:counts(chosen,t=>t.response.status),
    paired:counts(chosen,t=>t.base+'-'+t.response.status),
    alternatives:other.length,aligned:other.filter(t=>t.address).length,
    pathThroughExpected:other.filter(t=>t.predictedVisible).length,
    firstExpected:other.filter(t=>t.firstVisible).length,
    ordinary:select(c=>c.original),replicatedCenter:select(c=>c.center),rim:select(c=>c.withRim),
    added:select(c=>!c.original&&c.center),lost:select(c=>c.original&&!c.center&&c.trials.every(t=>t.proposal))};
}
export function evaluate(panels,films){
  confirm(films,panels);
  const rows=films.data.map(t=>measure(panels.rows.find(v=>v.code===t.code),t));
  return {summary:summarize(rows),inputs:digest(films),actions:sum(films.data,r=>r.costs.paid),rows};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [mode]=process.argv.slice(2);
  assert(['--write','--check'].includes(mode));
  const file=evidence+'U205b-centers.json';
  const audit=evaluate(read(evidence+'U205a-motion.json.gz'),read(evidence+'U205b-films.json.gz'));
  if(mode==='--write')save(file,audit);
  else assert.equal(digest(audit),digest(read(file)));
  console.log(audit.summary);
}
