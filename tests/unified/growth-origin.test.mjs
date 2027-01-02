// Integrity only. The illustrative generator is never imported in GSA.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';

const frozen=[
  [
    "GSA-croissance-archetypes.md",
    43213,
    "ca4de7172e2c9543b50935311c63719809b8d5b6177abba38e9255877a514a64",
    "694388b7d3b1c1286eb9545a024467ec08cdb6b7"
  ],
  [
    "GSA-croissance-separateurs.json",
    17934,
    "2f4d309774722cb68c482ab5c6deb742c9aeb145c433bb992b85438ee2953f7a",
    "b615f633a8b6eed15531906047cf4aa8a8458574"
  ],
  [
    "GSA-croissance-separateurs.mjs",
    5981,
    "5e0cecd77da1b9f3458beda99d10de153b49f8ff136dc1eded4e7bdddf950ab2",
    "ab4d1a897101ad5e9c0d4def83ccee5eb06d5032"
  ]
];
const dir=new URL('../../docs/unified/',import.meta.url);
test('the mandate and both sidecars are byte-identical and keep their links',()=>{
  for(const [path,n,hash,blob]of frozen){
    const b=readFileSync(new URL(path,dir));
    assert.equal(b.length,n);
    assert.equal(createHash('sha256').update(b).digest('hex'),hash);
    assert.equal(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),blob);
  }
  const [m,j,s]=frozen.map(t=>t[0]);
  const spec=readFileSync(new URL(m,dir),'utf8');
  for(const target of [j,s,'GSA-fecondite-croisee.md','GSA-enrichissement-relationnel.md',
                         'GSA-trois-niveaux-enrichissement-intellectuel.md'])
    assert(spec.includes(']('+target+')'));
  assert.equal(spec.match(/^## \d+\. /gm).length,8);
});
test('separate reference calculation in a new process, no dependency on an admission',()=>{
  const [,j,s]=frozen.map(t=>t[0]);
  const r=JSON.parse(readFileSync(new URL(j,dir),'utf8'));
  const out=execFileSync(process.execPath,[s,'--check',j],{cwd:dir,encoding:'utf8',windowsHide:true});
  assert.match(out,/OK 5568 comparaisons indépendantes/);
  assert.deepEqual(r.familles.map(t=>[t.cas,t.contrats,t.classesDeRegles,t.distinctions.length]),
    [[648,8,7,21],[64,6,5,10]]);
});