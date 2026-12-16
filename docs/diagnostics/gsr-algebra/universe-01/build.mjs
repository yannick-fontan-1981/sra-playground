import { build } from 'rolldown';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const path=name=>fileURLToPath(new URL(name,import.meta.url));
async function bundle(name) {
  const result=await build({input:path(name),platform:'browser',write:false,
    output:{format:'iife',minify:true}});
  return result.output[0].code;
}
const worker=await bundle('browser-worker.mjs');
const viewer=await bundle('viewer.mjs');
const {report}=JSON.parse(readFileSync(path('official-replay.json')));
report.surprise=JSON.parse(readFileSync(path('official-scores.json'))).find(s=>s.refuted===s.models).world;
const script='const RUN='+JSON.stringify(report)+', SOLVER='+JSON.stringify(worker)+';\n'+viewer;
writeFileSync(path('demo.html'),readFileSync(path('layout.html'),'utf8')
  .replace('/*BUNDLE*/',()=>script.replaceAll('</script','<\\/script')));
