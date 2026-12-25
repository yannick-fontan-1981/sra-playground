// Audit only the additional claims. Physical replay and the general
// transformation audit are prerequisites for a claim of completion.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {read,save,digest,sum} from './harness.mjs';
import {collect} from './factored-results.mjs';
import {audits} from './public-audits.mjs';
import {compare} from './plan-results.mjs';
import {verify} from './accord-results.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {readings} from '../../src/gsa/factors/variables.mjs';

export function visible(frame,p,identity){
  return readings(scan(frame)).some(t=>String(t.p)===String(p)&&t.identity===identity);
}
export function checkContinuation(r,q,old,at){
  const check=r.check;
  assert(old);
  assert.equal(check.ref,at);
  assert.equal(r.id,old.calculation.id);
  assert.equal(r.want,old.calculation.want);
  assert(Number.isInteger(check.attempted)&&check.attempted>=0&&check.attempted<old.steps.length);
  assert.equal(!!r.reused,check.selected);
  if(!check.selected)return;
  assert(Number.isFinite(check.value));
  if(check.previous!=null)assert(check.value>check.previous);
  assert.equal(r.kind,'arrival');
  assert.equal(check.attempted,q.steps.length);
  assert.deepEqual(old.steps.slice(1,1+q.steps.length),q.steps);
}

export function validateFact(f,r,d,before,after,references){
  assert.equal(f.ref,d.after);
  assert.equal(f.id,r.id);
  assert(!r.aligned);
  assert.equal(f.match,r.want);
  assert(!d.modelReceipt.accord.learned?.length);
  assert(!Object.hasOwn(f,'law'));
  const matches=frame=>visible(frame,r.display,f.match);
  assert(!matches(before.frame));
  assert(matches(after.frame));
  if(!f.conditional){
    assert(visible(after.frame,r.target,r.want));
    return;
  }
  assert(r.recalled?.places?.length);
  assert.deepEqual(f.references,r.recalled.refs);
  const frames=f.references.map(ref=>{
    const a=references.get(ref);
    assert(a,'unobserved reference');
    return a;
  });
  for(const [x,y,c]of r.recalled.places)assert(frames.some(rows=>rows[y]?.[x]===c));
}

// The prior reference is an expectation about an occluded object. This
// check can establish the pixels used, not the current hidden contents.
async function validate(row,decisions,visit){
  const {code,hash,won,steps}=row;
  verify(row,decisions);
  const evidence=[],plans=[],frames=new Map();
  let level;
  const look=decisions.some(d=>d.modelReceipt?.accord?.attained);
  const inspect=(before,after,i,x)=>{
    const d=decisions[i],q=d.modeling?.question,r=q?.calculation;
    if(x.level!==level){frames.clear();level=x.level}
    if(before)frames.set(d.source,before.frame);
    const fact=d.modelReceipt?.accord?.attained;
    if(fact){
      validateFact(fact,r,d,before,after,frames);
      evidence.push({i,level,...fact});
    }
    if(!r)return;
    if(r.observed){
      assert(r.aligned);
      const proof=evidence.find(t=>t.level===level&&t.i<i&&t.ref===r.observed.ref);
      assert(proof);
      const {level:old,i:index,...prior}=proof;
      assert.deepEqual(r.observed,prior);
      assert.equal(prior.match,r.want);
      assert.equal(prior.id,r.id);
    }
    if(r.check){
      assert.equal(steps[i-1].level,level);
      checkContinuation(r,q,decisions[i-1].modeling.question,decisions[i-1].after);
    }
    if(r.exposure!=null){
      assert(r.provisions[0].after<r.exposure);
      assert.equal(r.contacts[0].after,r.exposure);
      assert.equal(r.contacts[0].method,'test');
    }
    if(r.check||r.observed||r.exposure||r.rushed||r.unresolved&&r.provisions.length){
      plans.push({i,level,checked:r.check?.attempted,kept:!!r.reused,
        choice:r.check?.selected&&r.check.previous==null?'recovered':r.reused?'improved':undefined,
        ordered:r.unresolved&&r.provisions.length?r.provisions[0].after-r.contacts[0].after:undefined,
        exposure:r.exposure,rushed:r.rushed,observed:r.observed?.ref,
        ...r.kind==='arrival'&&{length:q.steps.length,...compare(steps,won,i,q.steps)}});
    }
  };
  let replay;
  if(look){
    replay=await visit(row,inspect);
    assert.equal(replay.physical,row.physical);
  }else steps.forEach((x,i)=>inspect(null,null,i,x));
  return {code,hash,won,evidence,plans,replay};
}
export function summary(rows){
  const plans=rows.flatMap(r=>r.plans),all=rows.flatMap(r=>r.evidence);
  const support=plans.filter(t=>t.observed);
  return {checks:plans.filter(p=>p.checked!=null).length,extra:sum(plans,p=>p.checked??0),
    kept:plans.filter(p=>p.kept).length,recovered:plans.filter(p=>p.choice==='recovered').length,
    exposed:plans.filter(p=>p.exposure).length,rushed:plans.filter(p=>p.rushed).length,
    earlier:plans.filter(p=>p.ordered>0).length,later:plans.filter(p=>p.ordered<0).length,
    observations:all.length,conditional:all.filter(e=>e.conditional).length,
    use:support.length,verified:support.filter(t=>t.status==='verified').length,
    following:support.filter(t=>t.status==='verified'&&t.length>1).length,
    closure:support.filter(t=>t.status==='verified'&&t.length===1).length,
    rejected:support.filter(t=>t.status==='refuted'&&t.length===1).length};
}
async function control(folder,visit){
  const {manifest,proof,rows}=collect(folder),out=[];
  for(const r of rows){
    const list=read(join(folder,r.code+'.json.gz')).receipt.unified.decisions;
    out.push(await validate(r,list,visit));
  }
  return {manifest,proof,rows:out,summary:summary(out),hash:digest(out)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [file,...dirs]=process.argv.slice(2),show=dirs[0]==='--show';
  const runs=show?read(file):[],audit=audits();
  if(!show)for(const dir of dirs)runs.push(await control(dir,audit.visit));
  for(const a of runs){
    assert.equal(digest(a.rows),a.hash);
    assert.deepEqual(summary(a.rows),a.summary);
    console.log(a.manifest.policy,a.summary);
  }
  if(!show)save(file,runs);
}
