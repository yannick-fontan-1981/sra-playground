// U00–03. Resolve the catalogue against the real runtime. Historical dispatch,
// contract tests and causal interventions are deliberately separate columns.
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { posix as path } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import ts from 'typescript';
import { gsa, algebra, requiredRelations } from '../../src/sic/gsa-catalog.mjs';

const original = '9c10ff97d6c2c4fd4253fddbfe3b6817598c5489';
const lab = 'docs/diagnostics/gsr-algebra/cooperation/integration/';
const read = (file) => readFileSync(file, 'utf8').replaceAll('\r\n','\n');
const load = (name) => JSON.parse(read(lab + name + '.json'));
const sha = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const group = (xs, f) => {
  const out = {};
  for (const x of xs) (out[f(x)] ??= []).push(x);
  return out;
};
const count = (xs, keys) => Object.fromEntries(keys.map(k => [k, xs.filter(x => x[k] > 0).length]));
const i3 = load('I3-library');
const run = load('AN228c');
const register = load('AN306-register');
const ontology = load('AN217-registre');
assert.equal(run.source,register.source);
const index = read(lab + '../exhaustivite/base/suite/INDEX-B261.md').split('\n')
  .filter(line => /^\| \S+ · /.test(line)).map(line => line.split(' · ')[0].slice(2));
assert.deepEqual(index,gsa.catalog.map(x => x.id));
assert.equal(new Set(index).size,443);
const grouped = group(gsa.catalog, x => x.module + '.' + x.method);
const rows = gsa.catalog.map((descriptor, i) => {
  const { id, name, module, method, contract, proof, verdict, group } = descriptor;
  const exercise = i3.entries[i];
  for (const k of ['id','module','method','name','contract','proof','verdict'])
    assert.equal(descriptor[k], exercise[k], id + '/' + k);
  const key = module + '.' + method;
  const test = run.capabilities.find(x => x.id === id);
  const historical = register.contracts.find(x=>x.id===id);
  assert.equal(historical.method,key);
  assert.equal(ontology.contracts.find(x=>x.id===id).method,key);
  assert.equal(test.method,key);
  const { compatible, routed, before, feedback, forecastOrReview, divergences } = test;
  const formula = group === 'GT01';
  const relations = formula ? requiredRelations(id) : undefined;
  const aliases = grouped[key].filter(y=>y.id!==id).map(y => y.id);
  return { id, name, group, contract, proof, verdict, key, aliases, ...(relations ? { relations } : {}), exercise: exercise.exercise,
    historical: { gap:historical.gap, compatible, routed, before, feedback, forecastOrReview, divergences } };
});
const modules = Object.entries(algebra).map(([name, lib]) => {
  const exports = Object.keys(lib).filter(k=>typeof lib[k]==='function').sort();
  assert(exports.length, name);
  const {games,operations} = register.modules.find(m=>m.name===name);
  return {name, exports, historical:{games,operations}};
});
assert.deepEqual(modules.map(x=>x.name).sort(),readdirSync('src/sic/algebra').filter(f=>f.endsWith('.ts')).map(f=>f.slice(0,-3)).sort());
const patterns = JSON.parse(read('src/sic/coherence-patterns.json'));
assert.deepEqual(patterns,ontology.coherences);
const agenda = patterns.map(p => {
  const { id, si, essai, attente, trigger, bound, sampled, primary, changed, support, against, unknown, credit } =
    run.agenda.coverage.find(x=>x.id===p.id);
  assert.deepEqual([id,si,essai,attente],[p.id,p.si,p.essai,p.attente]);
  return { id: 'coherence/'+id, trigger, bound, sampled, primary, changed, support, against, unknown, credit };
});
assert.equal(agenda.length,28);
const raw = JSON.parse(gunzipSync(readFileSync(lab+'AN753-SYNC-HID13.json.gz')));
const pilot = load('AN753-SYNC-HID13');
const totals = new Map();
for (const g of raw.games) {
  assert.equal(g.controls.length,g.steps);
  assert.equal(sha(g.controls),g.hash);
  assert.equal(Object.values(g.methods).reduce((a,b)=>a+b,0),g.steps);
  for (const [name, n] of Object.entries(g.methods)) {
    const stats = totals.get(name) ?? { name, count:0, games:0, onWins:0 };
    stats.count+=n; stats.games++; stats.onWins+=Number(g.complete); totals.set(name,stats);
  }
}
const sum = {
  contracts: rows.length,
  methods: Object.keys(grouped).length - rows.filter(x=>x.relations).length,
  formulas: rows.filter(x=>x.relations).length,
  shared: rows.filter(x=>x.aliases.length).length,
  modules: modules.length,
  historicalModules:modules.filter(m=>m.historical.games).length,
  historicalOperations:modules.reduce((n,m)=>n+m.historical.operations.length,0),
  historicalIds:rows.filter(({historical:h})=>h.routed||h.before||h.forecastOrReview||h.feedback).length,
  gaps:Object.fromEntries(Object.entries(register.byGap).map(([k,v])=>[k,v.length])),
  catalogueAN228c: count(run.capabilities,['compatible','routed','before','feedback','forecastOrReview','divergences']),
  agendaAN228c: count(agenda,['trigger','bound','sampled','primary','changed','support','against','credit']),
  observedMethodsAN753:totals.size,
  native:pilot.totals,
  earlyLanding:totals.get('composed-landing').count,
  revision:pilot.interactions.revisions,
  composition:pilot.interactions.compositions,
};
assert.deepEqual([sum.contracts,sum.methods,sum.formulas,sum.modules],[443,293,47,57]);
assert.equal(pilot.recordsReplayed,raw.total.steps);
const output = {
  original, historicalCatalogueSource:run.source, reference:pilot.source,
  summary:sum, ledger:rows, algebra:modules, coherence:agenda, methods:[...totals.values()],
};
// Freeze a source-level dependency inventory at U00. A reachable import
// is only a candidate, never counted as a run. Ignore type-only imports.
function snapshot() {
  const git = (...args) => execFileSync('git',args,{encoding:'utf8',maxBuffer:32e6});
  const files = git('ls-tree','-r','--name-only',original,'src/gsa').trim().split('\n')
    .filter(f=>/\.(ts|mjs)$/.test(f));
  const bytes=execFileSync('git',['cat-file','--batch'],{input:files.map(f=>original+':'+f+'\n').join(''),maxBuffer:32e6});
  let offset=0;
  const graph={};
  for (const file of files) {
    const e=bytes.indexOf(10,offset);
    const [blob,kind,size]=bytes.subarray(offset,e).toString().split(' ');
    assert.equal(kind,'blob');
    const start=e+1, end=start+Number(size);
    const source=bytes.subarray(start,end).toString();offset=end+1;
    const imports=new Set();
    const tree=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true);
    function visit(n) {
      const imported=ts.isImportDeclaration(n)&&!n.importClause?.isTypeOnly;
      const exported=ts.isExportDeclaration(n)&&!n.isTypeOnly;
      const literal=imported||exported ? n.moduleSpecifier :
        ts.isCallExpression(n)&&n.expression.kind===ts.SyntaxKind.ImportKeyword?n.arguments[0]:null;
      if(literal&&ts.isStringLiteral(literal)) imports.add(path.join(path.dirname(file),literal.text));
      ts.forEachChild(n,visit);
    }
    visit(tree);graph[file]={blob,imports:[...imports].sort()};
  }
  const roots=['autonomous.ts','controller.mjs','composition.mjs'];
  for(const r of roots){
    const visited=new Set();
    const visit=(f)=>{
      if(!graph[f]||visited.has(f))return;
      visited.add(f);(graph[f].from??=[]).push(r);
      graph[f].imports.forEach(visit);
    };
    visit('src/gsa/'+r);
  }
  const candidate=files.filter(f=>graph[f].from?.length);
  const algebra=[...new Set(candidate.flatMap(f=>graph[f].imports.filter(d=>d.startsWith('src/sic/algebra/'))))].sort();
  return {original,roots,files:files.length,reachable:candidate.length,directAlgebra:algebra,graph};
}
const directory='docs/unified/evidence/';
const emit=(name,value)=>{
  const file=directory+name+'.json';
  if(process.argv.includes('--write'))writeFileSync(file, JSON.stringify(value)+'\n');
  else assert.deepEqual(JSON.parse(read(file)),value);
};
emit('U00-03',output);
if(process.argv.includes('--graph')){
  const g=snapshot();emit('U00-imports',g);
  console.log({files:g.files,candidates:g.reachable,direct:g.directAlgebra.length});
}
console.log(sum);
