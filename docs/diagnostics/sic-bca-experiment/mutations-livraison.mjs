import {spawnSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const read=name=>JSON.parse(readFileSync(new URL('./preuves/'+name+'.json',import.meta.url),'utf8'));
const script=fileURLToPath(new URL('./verifier-livraison.mjs',import.meta.url));
const dir=mkdtempSync(join(tmpdir(),'bca-test-'));
try {
  const [a,b]=['native','site'].map(s=>join(dir,s+'.json'));
  const check=(label,mutate,pass=false)=>{
    const native=read('integration'),ui=read('local');
    mutate(native,ui);
    writeFileSync(a,JSON.stringify(native));
    writeFileSync(b,JSON.stringify(ui));
    const r=spawnSync(process.execPath,[script,a,b],{encoding:'utf8'});
    assert.equal(r.signal,null);
    if(pass) assert.equal(r.status,0,r.stderr);
    else {
      assert.notEqual(r.status,0,label);
      assert.match(r.stderr,/AssertionError/);
    }
    console.log(label,pass?'accepted':'rejected');
  };
  check('original',()=>{},true);
  check('wrong target A6',(_,u)=>{u.rows[5].fields[0].text=u.rows[1].fields[0].text;});
  check('post hoc check A7',(_,u)=>{u.rows[6].fields[1].text=u.rows[6].fields[2].text;});
  check('false confirmation A20',(_,u)=>{u.rows[19].fields[2].text=u.rows[20].fields[2].text;});
  check('wrong memory A21',n=>{n.events[20].forecast.known[0].returned=n.events[19].outcome.after;});
} finally { rmSync(dir,{recursive:true,force:true}); }
