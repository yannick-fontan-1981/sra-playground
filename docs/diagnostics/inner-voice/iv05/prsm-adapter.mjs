// Native IV-03 provides the same isolated family, guards, cold solver, twin
// and return audit. This adapter alone decides whether to amend changedLink.
import assert from 'node:assert/strict';
import {observer as passive, projection as timeline} from '../iv03/prsm.mjs';
import {assess} from '../revision.mjs';
import {fieldState, observeLinks, portSignature} from '../../../../src/sic/linked-displays.ts';
import {revise,inferScope} from './control.mjs';
export {options} from '../iv03/prsm.mjs';

const same=(x,y)=>!!x && !!y && ['before','after','signature'].every(k=>x[k]===y[k]);
const witness=s=>s==='confirmed'?true:s==='contradicted'?false:null;
const variant=process.argv[4];

// A failure of the broad hypothesis need not test the narrower one.
// A missing premise is *not* evidence that a test never took place.
export function contract({bound,scoped,identity,provenance,reading,split,empty}) {
  const shared=['bound','scoped','identity'];
  const link=[...shared,'provenance','linkEvidence'];
  return {
    goal:'reading',
    premises:{bound,scoped,identity,provenance,measurementEvidence:witness(reading)!==null,
      linkEvidence:split==='not-tested'||witness(split)!==null},
    claims:[
      {id:'reading',needs:[...shared,'measurementEvidence'],tested:true,witness:witness(reading)},
      {id:'split',needs:link,tested:split!=='not-tested',witness:witness(split)},
      {id:'initial',needs:link,tested:empty && split!=='not-tested',witness:witness(split)}
    ]
  };
}

export function response(input,policy,previous,recalled) {
  const {verdicts:v,global,selective}=revise(input);
  const target=policy==='broad'?'split':'initial';
  const keep=policy==='global'?global:selective;
  // The specialist owns assignments. Only correct a discarded preference
  // if the primary test actually failed and the second effect has a witness.
  if(v[target]==='contradicted' && previous)return 'retire';
  if(v.reading!=='contradicted')return 'abstain';
  if(recalled && keep.includes(target))return 'record';
  if(previous && v[target]==='untested')return 'preserve';
  return 'abstain';
}

export function observer() {
  const meter=passive('observe');
  const active=variant!=='observe', muted=variant==='mute';
  let pending, tracked, cut=false;
  const infer=['induce','omitEpisode'].includes(variant);
  const episodes=[];
  return {
    rows:meter.rows,links:meter.links,
    prepare(p,first,session,twin) {
      const pre=meter.prepare(p,first,session,twin);
      const q=structuredClone(p.steps[0].resolutionExplanation.choice.facts);
      const m=p.layout, scene=observeLinks(first,m);
      const signature=q.kind==='measure'?portSignature(first,m,q.control):null;
      const selected={goal:p.sicLocalDecision?.objective?.parent??p.bundle_template?.objective_ref,property:q.kind,source:q.source,
        expected:q.expected,rival:q.rival??{reject:q.expected},terminal:p.actions[0],cost:1,
        options:q.alternatives,known:q.known.map(f=>[f.source,f.returned]),
        links:scene?.links,context:p.binding.frame_hash,prior:q.prior,budget:twin?.budget};
      pending={selected,q,m,signature,scene,session};
      return pre;
    },
    record(data) {
      const {b,a,first,second,ordinary,existing,put,status}=data;
      const {selected,q,m,signature,scene,session}=pending;
      pending=null;
      meter.record({...data,put:()=>assert.fail('observer wrote a role')});
      const row=meter.rows.at(-1);
      row.selected=selected;
      const recalled=!!row.link && same(existing,q.prior);
      const previous=tracked?.session===session && same(existing,tracked?.role) && signature===existing?.signature;
      row.post=null; row.proposal=null; row.applied=false;
      let saved=ordinary.changedLink;
      if(recalled || previous) {
        const unique=rows=>m.ports.filter(({x,y})=>portSignature(rows,m,[x,y].join(','))===signature).length===1 &&
          portSignature(rows,m,q.control)===signature && !fieldState(rows,m).includes(-1);
        const evidence={
          bound:b.observation_ref===row.before && a.observation_ref===row.after && row.before!==row.after,
          scoped:b.level_epoch===a.level_epoch && b.levels_completed===a.levels_completed,
          identity:!!signature && signature===existing?.signature && unique(first) && unique(second),
          provenance:recalled || previous,reading:status,split:row.separation,empty:q.known.length===0
        };
        const input=contract(evidence);
        // A third intervention starts with the broad hypothesis. Only mixed
        // measurement failures enter its *training* sample. Do not remove
        // the physical observation or its existing native memory in omitEpisode.
        let learned=null;
        if(infer && evidence.reading==='contradicted' && evidence.identity && evidence.bound &&
          evidence.scoped && evidence.provenance && typeof witness(evidence.split)==='boolean') {
          const context={empty:evidence.empty,tied:new Set(scene.links.map(l=>l.source)).size===1,
            candidate:!!signature};
          const effect=witness(evidence.split);
          if(variant==='omitEpisode' && effect && !cut)cut=true;
          else episodes.push({context,effect,source:row.after});
          learned=inferScope(episodes);
          row.training={episodes:structuredClone(episodes),learned};
          // The native consumer accepts only an initial tie. An unrelated
          // fitted condition cannot justify keeping this specialist's role.
          if(learned && (learned.key!=='empty'||!learned.value))learned=null;
        }
        const policy=infer?(learned?'selective':'broad'):variant==='global'?'global':variant==='broad'?'broad':'selective';
        const decide=c=>response(c,policy,previous,recalled);
        if(!cut && ['withdraw','restore'].includes(variant) && !saved && decide(input)==='record') {
          // Mask only the first relevant proof at the reviewer boundary.
          // The game, original return, ordinary memory and other facts survive.
          cut=true;
          input.premises.linkEvidence=false;
          row.withdrawal={verdict:revise(input),action:decide(input)};
          assert.equal(row.withdrawal.action,'abstain');
          if(variant==='restore') {
            const recovered=assess(scene,observeLinks(second,m));
            assert.equal(recovered,'confirmed');
            assert.equal(row.separation,recovered);
            input.premises.linkEvidence=true;
            row.withdrawal.restoredFrom=[row.before,row.after];
          }
        }
        const action=decide(input);
        row.regulation={evidence,input,policy,review:revise(input),action,previous,recalled};
        const fresh={signature,before:row.before,after:row.after};
        const requested=action==='record'?fresh:action==='preserve'?tracked.role:null;
        if(requested && !saved) {
          row.proposal=requested.after;
          if(active) {
            put(requested); saved=requested; row.applied=true;
            tracked={role:requested,session};
          }
          row.post=action==='record'?{
            question:'Did the failed reading also rule out the switch?',
            answer:'The connections split. I still have no verified reading from this source.',
            revision:policy==='broad'?'Keep the switch unless the connections stay together on a later test.':
              'Keep this shape as a possible switch when both readers point to one source and no reading is known.'
          }:row.separation==='not-tested'?{
            question:'Did this click test the switch again?',
            answer:'The readers already pointed to different sources before the click.',
            revision:'Keep the earlier result until the readers point to the same source again.'
          }:{
            question:'Does this shape always separate the connections?',
            answer:'No. They stayed together. This time I already had a reading.',
            revision:'Drop the broader claim. Keep the initial tie-break only when no reading is known.'
          };
        } else if(action==='retire') {
          // Respect a replacement made by the owner.
          if(active && same(saved,tracked.role)){put(null);saved=null;row.applied=true;}
          row.post={question:'Did the connections split this time?',
            answer:'No. The readers still point to the same source.',
            revision:'Withdraw the preference for this shape.'};
        }
      }
      if(!same(saved,tracked?.role))tracked=null;
      row.retained=tracked?.role.after??null;
      if(muted){row.pre={why:row.pre.why,check:row.pre.check};row.post=null;}
    }
  };
}

export function projection(...args) {
  const rows=timeline(...args);
  if(variant==='mute') for(const row of rows)row.fields.usedAt={text:null,status:'missing'};
  return rows;
}
