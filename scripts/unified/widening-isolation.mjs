// Reproduce the entire logical expansion with no game repository or
// results in the child's readable area. Pass the comparison digest
// to the verifier only after the child has exited.
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,readFileSync,writeFileSync,rmSync,copyFileSync,readdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname,basename,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {prior} from './widening-prior.mjs';

const child=`
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {prior,compare} from './scripts/unified/widening-prior.mjs';
const mode=process.argv.at(-1);
const analogy=mode==='analogy',compose=mode==='composition';
assert(process.permission);
assert(!process.permission.has('fs.read','..'));
assert(!process.permission.has('fs.write',process.cwd()));
assert(!process.permission.has('child'));
const {contracts,patterns}=prior();
const value=compose?(await import('./scripts/unified/widening-composition.mjs')).compareComposition(contracts,patterns):
  analogy?(await import('./scripts/unified/widening-analogies.mjs')).compareAnalogy(contracts,patterns):
  compare(contracts,patterns);
console.log(createHash('sha256').update(JSON.stringify(value)).digest('hex'));
`;
export function isolated(analogy=false,compose=false){
  assert(!analogy||!compose);
  const {contracts,patterns}=prior();
  const root=resolve(mkdtempSync(join(tmpdir(),'gsa-logic-')));
  assert.equal(dirname(root),resolve(tmpdir()));
  assert.match(basename(root),/^gsa-logic-[a-z0-9]{6}$/i);
  const files=['scripts/unified/widening-prior.mjs',...['prior-possibilities','possibilities',
    'relation-signatures','collections'].map(k=>'src/gsa/factors/'+k+'.mjs')];
  if(analogy)files.push('scripts/unified/widening-analogies.mjs','src/gsa/factors/possible-analogies.mjs');
  if(compose)files.push('scripts/unified/widening-composition.mjs',...['coherence-roles',
    'composed-questions','possible-analogies'].map(k=>'src/gsa/factors/'+k+'.mjs'));
  function target(name){
    const dest=join(root,name);
    mkdirSync(dirname(dest),{recursive:true});
    return dest;
  }
  try{
    for(const name of files)copyFileSync(name,target(name));
    writeFileSync(target('docs/unified/distillation/widening.json'),JSON.stringify(contracts));
    writeFileSync(target('src/sic/coherence-patterns.json'),JSON.stringify(patterns));
    const n=readdirSync(root,{recursive:true,withFileTypes:true}).filter(t=>t.isFile()).length;
    assert.equal(n,files.length+2);
    const result=execFileSync(process.execPath,['--permission','--allow-fs-read='+root,
      '--input-type=module','-e',child,compose?'composition':analogy?'analogy':'base'],{cwd:root,encoding:'utf8',windowsHide:true,
      env:{...process.env,NODE_PATH:'',NODE_OPTIONS:''}}).trim();
    const saved=JSON.parse(gunzipSync(readFileSync('docs/unified/evidence/'+
      (compose?'U247a-composition':analogy?'U243b-analogies':'U243a-prior')+'.json.gz')));
    const expected=createHash('sha256').update(JSON.stringify(saved)).digest('hex');
    assert.equal(result,expected);
    return {node:process.version,files:n,contracts:contracts.length,coherences:patterns.length,match:result};
  }finally{
    rmSync(root,{recursive:true,force:true,maxRetries:3});
  }
}
if(import.meta.main)console.log(isolated(process.argv[2]==='--analogy',process.argv[2]==='--composition'));
