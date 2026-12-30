// Extract only neutral descriptions and finite witnesses. No trace data
// or executable operator is serialized into a public-facing catalogue.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {writeFileSync} from 'node:fs';
import {readAtlas} from './files.mjs';
import {audit} from './distinguish.mjs';
import {compileAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';

export function describe({forms,probes},catalogue=compileAtlas()){
  const {counts,examples,coverage,influences}=audit(forms,probes);
  assert.equal(counts.flags+counts.faults+counts.unused,0);
  const entries=forms.map(f=>{
    const sibling=examples.get(f.id),revision=f.revision;
    const witnesses=influences.get(f.id).map(({args,replacement,first,second})=>
      [args,replacement,first,second]);
    return {
      id:f.id,question:f.question,roles:f.roles.map(r=>r.key),result:f.effect.key,
      probe:f.experiment.contrast,review:revision.check,pivot:f.roles.findIndex(r=>r.role===revision.pivot),
      guards:catalogue.explain(f.id).principle.requires.map(x=>x.meaning),witnesses,
      count:coverage.get(f.id),
      pair:sibling?[sibling.other,sibling.args,sibling.order,sibling.a,sibling.b]:null
    };
  });
  const titles=Object.fromEntries(forms.map(f=>[f.topic,f.title]));
  return {counts,titles,entries};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const data=describe(await readAtlas());
  const json=JSON.stringify(data).replaceAll('<','\\u003c');
  console.log({bytes:Buffer.byteLength(json),...data.counts});
  if(process.argv[2])writeFileSync(process.argv[2],json);
}
