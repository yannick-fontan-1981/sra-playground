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
assert(process.permission);
assert(!process.permission.has('fs.read','..'));
assert(!process.permission.has('fs.write',process.cwd()));
assert(!process.permission.has('child'));
const {contracts,patterns}=prior();
const value=compare(contracts,patterns);
console.log(createHash('sha256').update(JSON.stringify(value)).digest('hex'));
`;
export function isolated(){
  const {contracts,patterns}=prior();
  const root=resolve(mkdtempSync(join(tmpdir(),'gsa-logic-')));
  assert.equal(dirname(root),resolve(tmpdir()));
  assert.match(basename(root),/^gsa-logic-[a-z0-9]{6}$/i);
  const files=['scripts/unified/widening-prior.mjs',...['prior-possibilities','possibilities',
    'relation-signatures','collections'].map(k=>'src/gsa/factors/'+k+'.mjs')];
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
      '--input-type=module','-e',child],{cwd:root,encoding:'utf8',windowsHide:true,
      env:{...process.env,NODE_PATH:'',NODE_OPTIONS:''}}).trim();
    const saved=JSON.parse(gunzipSync(readFileSync('docs/unified/evidence/U243a-prior.json.gz')));
    const expected=createHash('sha256').update(JSON.stringify(saved)).digest('hex');
    assert.equal(result,expected);
    return {node:process.version,files:n,contracts:contracts.length,coherences:patterns.length,match:result};
  }finally{
    rmSync(root,{recursive:true,force:true,maxRetries:3});
  }
}
if(import.meta.main)console.log(isolated());
