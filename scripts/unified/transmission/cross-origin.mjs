// Verify the three immutable submissions against the authorised U876b
// baseline. This verifies transcription only, never a causal claim.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {read,sum} from '../harness.mjs';
import {openCode,registry} from '../discovery-roster.mjs';

const directory='docs/unified/';
const originals=[
  [
    "GSA-fecondite-croisee.md",
    34766,
    "0713eda68585e203a5a45849a96fac44e56df704d8320d022b42b42a6e32ed0b",
    "cf33d5cc1f801d57545465d572cc9a9ccb877738"
  ],
  [
    "GSA-fecondite-U876.json",
    14237,
    "d941062257e12a094dce2b9b3698d26b029a59ba697e0b17ab371a3cb9314912",
    "d9beb62dc0a392b5e4dcc6c9308f1d66d44bf902"
  ],
  [
    "GSA-matrice-U876.csv",
    5887,
    "9bb1d3268d4c0a4e9cbbdfe66a9f45f5d65f4ad50022673de7a5b2613fa44e6d",
    "0cd22f48eebbcfe35086008c3fa5266892bf4ff3"
  ]
];
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();

export function verifyMatrix(seed,lines){
  const [header,...rows]=lines.trim().split(/\r?\n/).map(line=>line.split(';'));
  const roster=seed.jeux.map(t=>t.jeu);
  assert.deepEqual(roster,registry.map(t=>t.code).sort());
  assert.deepEqual(header.slice(1),[...roster,'interne:verification','interne:revision','interne:controle']);
  assert.deepEqual(rows.map(t=>t[0]),[...roster,'CATL+HOLE','LS19+LS20']);
  const placed=[];
  const hist={S:0,NR:0,populated:0};
  for(const [label,...cells]of rows){
    assert.equal(cells.length,header.length-1);
    for(const [i,entry]of cells.entries()){
      const target=header[i+1];
      const matches=seed.liens.filter(r=>r.sources.join('+')===label&&r.beneficiaire===target);
      const source=label.split('+').includes(target);
      if(source)assert(!matches.length);
      const want=source?'S':matches.length?matches.map(t=>t.id).join('|'):'NR';
      assert.equal(entry,want);
      if(matches.length){placed.push(...matches.map(t=>t.id));hist.populated++}
      else hist[entry]++;
    }
  }
  assert.equal(new Set(placed).size,10);
  assert.deepEqual(placed.sort(),seed.liens.map(t=>t.id).sort());
  return hist;
}
export function startup(){
  const data=originals.map(([path,n,sha,blob])=>{
    const p=directory+path;
    const text=readFileSync(p);
    assert.equal(text.length,n);
    assert.equal(createHash('sha256').update(text).digest('hex'),sha);
    assert.equal(git('hash-object','--no-filters',p),blob);
    return text.toString('utf8');
  });
  const [mandate,s,csv]=data;
  assert.equal(mandate.match(/^## \d+\. /gm)?.length,12);
  const seed=JSON.parse(s);
  assert.equal(seed.reference,'7fcc74407001d721ea8d40ae84deea91883e439c');
  assert.equal(seed.source,'evidence/U876b-levels.json.gz');
  const path=directory+seed.source;
  assert.equal(git('rev-parse',seed.reference+':'+path),git('hash-object','--no-filters',path));
  const {table}=read(path);
  assert.equal(table.length,270);
  assert.equal(seed.jeux.length,40);
  for(const t of seed.jeux){
    openCode(t.jeu);
    const levels=table.filter(r=>r.code===t.jeu);
    assert.equal(levels.length,t.niveaux);
    assert(levels.every((r,i)=>r.group===t.lot&&r.family===t.famille&&r.level===i+1));
    const count=status=>levels.filter(l=>l.trained.status===status).length;
    assert.equal(count('credit'),t.reussis);
    assert.equal(count('unseen'),t.non_atteints);
    const open=levels.filter(l=>['attempt','observed'].includes(l.trained.status));
    assert.equal(open.length,+!!t.rupture);
    if(open.length){
      const [{level,trained:r}]=open;
      const q=t.rupture;
      assert.deepEqual([level,r.status,r.n,r.failure],[q.niveau,q.etat,q.gestes,q.arret]);
    }
  }
  assert.equal(sum(seed.jeux,t=>t.reussis),171);
  assert.equal(sum(seed.jeux,t=>t.non_atteints),83);
  assert.equal(seed.liens.length,10);
  for(const p of seed.liens)assert(existsSync(directory+p.preuve));
  const counts=verifyMatrix(seed,csv);
  return {seed,counts};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {seed,counts}=startup();
  console.log(seed.reference,seed.jeux.length,seed.liens.length,counts);
}
