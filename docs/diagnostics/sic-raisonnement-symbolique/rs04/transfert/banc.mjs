// Adaptateur Node 24. Aucune transformation des observations reçues par SIC.
import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,writeFileSync} from 'node:fs';
const [mode,jeu,sortie]=process.argv.slice(2);
assert.ok(['avec','sans'].includes(mode)&&['10','11','variantes','ressources','transfert','pénurie'].includes(jeu));
assert.ok(sortie&&!existsSync(sortie)&&!existsSync(sortie+'.json'));
const traces=[];
const précédents=new Map();
const charge=id=>JSON.parse(readFileSync(new URL('source'+id+'.json',import.meta.url)));
const pilote=registerHooks({load(url,ctx,next){
  const r=next(url,ctx);
  const edit=(c,d)=>{
    assert.equal(String(r.source).split(c).length,2,c);
    r.source=String(r.source).replace(c,d);
  };
  if(url.endsWith('/sic/observed-relay-plan.ts')){
    edit('function ordering(model:', 'export function ordering(model:');
    edit('function branches(model:', 'export function branches(model:');
    edit('    const node=dequeue(queue);','    rank.inspect?.(read,queue);const node=dequeue(queue);');
  }
  if(url.endsWith('/sic/coherence-access.ts')){
    edit('  const rank=(s:RelayState)=>{','  const origine=(s:RelayState)=>{');
    edit('  const line=await findRelayPlan(m,start,',
      '  const rank=globalThis.rs04b(scene,input,origine);\n  const line=await findRelayPlan(m,start,');
    edit('  if(!line?.length)return;','  rank.fin(line);if(!line?.length)return;');
  }
  if(url.endsWith('/sic/observed-actor-composition.ts')){
    edit('otherSituations(memory.explanations??[],o.observation_ref,access.claims)',
      'otherSituations([...(memory.explanations??[]),...globalThis.précédents(o.observation_ref)],o.observation_ref,access.claims)');
  }
  return r;
}});
const {branches,ordering}=await import('../../../../../src/sic/observed-relay-plan.ts');
const {rappeler}=await import('./rappel.mjs');
globalThis.précédents=source=>précédents.get(source)??[];
const preuve=charge(jeu==='11'?'10':'11');
globalThis.rs04b=(scene,input,origine)=>{
  const {rank,trace}=rappeler(scene,input,origine,preuve,mode==='avec',branches,ordering(scene.model,19));
  if(trace.preuve)précédents.set(input.evidence,[trace.preuve]);
  traces.push(trace);
  rank.fin=line=>{trace.physiques=line?.length??0};
  return rank;
};
try{
  if(jeu==='transfert')await import('../../../sic-bca-experiment/bca28/transfert.mjs');
  else if(jeu==='variantes'||jeu==='ressources'||jeu==='pénurie')await import('./variantes.mjs');
  else{
    const [depth,cap]=jeu==='10'?['7','150']:['5','240'];
    Object.assign(process.env,{SIC_STUDY_CONTINUITY:'1',SIC_STUDY_WORKERS:'1',SIC_STUDY_SOLVER:'sic'});
    process.argv=[process.argv[0],'scripts/compare-source100.mjs','.','.',sortie,'SS'+jeu,'1',depth,cap];
    await import('../../../../../scripts/compare-source100.mjs');
  }
  assert.ok(traces.length);
}finally{
  pilote.deregister();
  delete globalThis.rs04b;
  delete globalThis.précédents;
  writeFileSync(sortie+'.json',JSON.stringify(traces,null,2)+'\n');
  console.log(traces.map(t=>[t.motif,t.extractions,t.physiques]));
}
