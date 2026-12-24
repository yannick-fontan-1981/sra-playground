// Evaluator only. Bind an actual descriptive coherence to the effect of
// the projected intervention before delivering an observation. The two
// outcomes (global change and local displacement) stay separate.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {checked} from './campaign.mjs';
import {read,save,digest,evidence} from './harness.mjs';
import {inspect} from './panel.mjs';
import {observedLaws} from './movement-audit.mjs';
import {snapshots} from './world-replay.mjs';
import {rotate} from './situated-study.mjs';
import {intervention} from '../../src/gsa/intervention-relations.mjs';
import {grounding} from '../../src/gsa/coherence-invention.mjs';

export function extract(r,frames,votes){
  const journal=r.unified.knowledge.journal;
  const claims=new Map(journal.filter(t=>t.kind==='define').map(t=>[t.id,t.body]));
  const k={beliefs:{claims}};
  const contrasts=new Map(votes.events.map(t=>[t.at,t]));
  const totals=new Map(),previous=new Map(),observations=[];
  let covered=0;
  for(const t of observedLaws(r,snapshots(frames,r))){
    const d=r.unified.decisions[t.at-1];
    const v=d.exchange.expectations.world;
    const a=t.target;
    const programs=v.investigation?.programs??[];
    // Repetition is the selected expectation before the outcome. Source
    // dependence can give additional support for a change of context.
    const repeat=programs.find(p=>p[1]==='C11');
    const scope=programs.find(p=>p[1]==='C24');
    const illustrative=contrasts.get(t.at);
    if(a&&(repeat||scope||programs.some(p=>p[1]==='C15'))){
      const selected=repeat??scope??programs.find(p=>p[1]==='C15');
      const g=grounding(k,selected);
      assert.equal(claims.get(g.claim).scope,claims.get(a.claim).scope);
      assert.equal(a.command,t.command);
      assert(a.at<t.at);
      const triple=[a.claim,a.at,a.proof];
      const law=claims.get(a.claim);
      const key=law.scope+'/'+law.subject;
      const counts=totals.get(a.claim);
      assert(counts&&counts[0]>0);
      const basis={at:t.at,frame:t.before.split(':frame:').at(-1),
        claim:g.claim,coherence:g.schema.coherence,schema:g.schema,
        track:key,law:triple,focused:!!t.actor,
        previous:previous.get(a.claim),counts:counts.slice(),
        facts:[0,1,2,3].map(n=>{
          const [stimulus]=rotate([t],n);
          const p=intervention(v,{...stimulus,command:t.command,laws:[a]});
          assert.deepEqual(p.links,[{claim:a.claim,proof:a.proof}]);
          return p.features;
        })};
      if(illustrative&&illustrative.match!=null){
        assert.equal(a.claim,illustrative.claim);
        assert.equal(illustrative.match,t.measurement.match);
        assert.equal(illustrative.proof,t.measurement.proof);
        covered++;
      }
      const m=t.measurement;
      observations.push({basis,return:m?{match:m.match,proof:m.proof}:null,
        visual:illustrative?illustrative.expected:null});
    }
    for(const {claim,match}of t.results.values()){
      if(!totals.has(claim))totals.set(claim,[0,0]);
      totals.get(claim)[Number(!match)]++;
      previous.set(claim,match);
    }
  }
  assert.equal(covered,votes.events.filter(t=>t.match!=null).length);
  return {code:r.code,observations};
}
export function compile(id,root){
  const panel=checked(id+'-native'),packets=read(evidence+id+'-learning-receipts.json.gz');
  const interventions=read(evidence+id+'-interventions.json');
  const movements=read(evidence+id+'-movement.json');
  assert.equal(movements.binding,digest(interventions));
  assert.equal(interventions.receipts,digest(packets));
  assert.equal(packets.length,panel.rows.length);
  const games=packets.map((p,i)=>{
    const row=inspect(p);
    assert.equal(row.receipt,panel.rows[i].receipt);
    assert.equal(row.code,movements.details[i].code);
    const tape=read(root+'/'+row.code+'.json.gz');
    assert.equal(tape.expected,row.receipt);
    assert.equal(digest(tape.frames),interventions.details[i].frames);
    return extract(p.receipt,tape.frames,movements.details[i]);
  });
  return {id,movements:digest(movements),games};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [id,root,op]=process.argv.slice(2);
  const data=compile(id,root),out=evidence+id+'-condition-trials.json.gz';
  if(op==='--write')save(out,data);
  assert.deepEqual(read(out),data);
  const rows=data.games.flatMap(t=>t.observations);
  const active=rows.filter(t=>t.return),visual=active.filter(t=>t.visual!=null);
  const frequency=t=>t.basis.counts[0]>=t.basis.counts[1];
  const hits=(a,f)=>a.filter(t=>f(t)===t.return.match).length;
  console.log('historical predictions',visual.length,'change rule',hits(visual,t=>t.visual),
    'movement frequency',hits(visual,frequency),'previous',hits(visual,t=>t.basis.previous));
  console.log('eligible',rows.length,'measurable',active.length,
    'movement frequency',hits(active,frequency),'previous',hits(active,t=>t.basis.previous));
}
