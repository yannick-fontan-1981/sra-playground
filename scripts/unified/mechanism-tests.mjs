// Check precommitted material edits against every earlier campaign.
// The cards and their worlds are only available to this offline benchmark.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,digest,evidence,sum} from './harness.mjs';
import {folder,variant} from './oracle-archive.mjs';
import {lessonSource} from './revision-priors.mjs';
import {shape,substantial,pending,baseline} from './contrast-depth.mjs';

export const trialsFile=folder+'mechanism-tests.json';
export const comparisons=evidence+'U176b-reviews.json.gz';
export const reviewed=read(baseline);
const archives=[read(evidence+'U170-design.json.gz'),read(evidence+'U172-design.json.gz'),
  read(folder+'challenges.json')];
export function validate(data,cache){
  assert.equal(data.protocol,'mechanism-contrast');
  assert.equal(data.previous,digest(reviewed.rows));
  const target=pending(reviewed.rows);
  assert.deepEqual(Object.keys(data.plans),[...new Set(target.map(x=>x.code))]);
  for(const [code,script] of Object.entries(data.plans)){
    const {lesson,plan,tape,path}=lessonSource(code,cache);
    const prior=archives[1].plans[code];
    assert.deepEqual(script.repairs,prior.repairs);assert.deepEqual(script.corrections,prior.corrections);
    const expected=target.filter(t=>t.code===code).map(t=>t.review);
    assert.deepEqual([...new Set(script.probes.map(p=>p.review))].sort((a,b)=>a-b),expected);
    const seen=new Set();
    if(tape)for(const source of [lesson,plan,...archives.map(t=>t.plans[code])]){
      for(const p of source?.probes??[]){
        const alt=variant(p.control??path(p.level),p.edits);
        seen.add(digest([p.level,alt]));
      }
    }
    for(const p of script.probes){
      const {level,review,edits,why,changed,kind,predict}=p;
      assert(lesson.reviews[review-1].levels.includes(level));
      assert(why.length>=50&&typeof predict==='boolean'&&substantial(p));
      if(tape){
        const base=path(level),alt=variant(base,edits),at=edits[0][0]-1;
        assert(at<base.length);
        assert.deepEqual(p.control,tape[level-1].won?undefined:base);
        assert.notDeepEqual(base[at],alt[at]);
        assert.equal(shape(base,alt),kind);
        assert.equal(digest([level,alt]),changed);
      }
      assert(!seen.has(changed),code+' repeated path');seen.add(changed);
    }
  }
  const plans=Object.values(data.plans);
  const all=plans.flatMap(t=>t.probes);
  return {worlds:plans.length,reviews:target.length,levels:sum(plans,t=>new Set(t.probes.map(z=>z.level)).size),
    variants:all.length,expected:all.filter(p=>p.predict).length};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  console.log(validate(read(trialsFile),process.argv[2]));
