// Offline examiner. Only provenance and historical evidence live here.
// No tutorial row, source label or example is imported by the student.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,digest,save} from '../harness.mjs';
import {lineage} from '../transport-widening.mjs';

const root='docs/unified/',dir=root+'transport/',path='src/gsa/transport/';
export const artifact=root+'evidence/U918a-inventory.json.gz';
export const anchors=[
  [
    "GSA-Pico-redistillation.md",
    31264,
    "719c6121af9838debf4e224df9eb2393c84b480633125ced4679264a5b3b70a4",
    "bc5fe3ec80eb21ff89c8ce597e2dc311084bd72d"
  ],
  [
    "GSA-Pico-controles.mjs",
    3104,
    "a982ed7c184d1ec2435522c29a7a21483c3f2e0e50e4a28854d6b2c8334317b4",
    "28b2c565d963bda88be1fea0f204c80023dd318a"
  ],
  [
    "GSA-Pico-matrice.csv",
    12886,
    "1c0b6a5c8ce272d1d06ffd80b1f270349f327fae4d5897df868e995c19724480",
    "2843aa551a76941e78310e0e41de2179794a3191"
  ]
];
const base='58f3e0163813f9af7a101b31284c94dda3c98b34';
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const source=p=>readFileSync(p,'utf8').replaceAll('\r\n','\n');
const file=p=>({path:p,bytes:Buffer.byteLength(source(p)),utf8lf:sha(source(p))});
function checked(){
  for(const [name,n,h,blob] of anchors){
    const b=readFileSync(root+name);
    assert.equal(b.length,n);
    assert.equal(sha(b),h);
    assert.equal(createHash('sha1').update('blob '+n+'\0').update(b).digest('hex'),blob);
  }
  // Strict parser for the sealed table, including quoted fields and accents.
  const quoted=x=>x.slice(1,-1).replaceAll('""','"');
  const scan=t=>{
    const fs=[...t.matchAll(/"(?:[^"]|"")*"/g)].map(x=>x[0]);
    assert.equal(fs.join(';'),t);
    return fs.map(quoted);
  };
  const [header,...fields]=source(root+anchors[2][0]).trimEnd().split('\n').map(scan);
  assert.equal(new Set(header).size,15);
  return fields.map(values=>{
    assert.equal(values.length,header.length);
    assert(values.slice(8).every(x=>x==='NR'));
    return Object.fromEntries(values.map((t,i)=>[header[i],t]));
  });
}

// Static locators distinguish a possible entry point from observed use.
function program(name){
  const p=path+name+'.ts',s=source(p);
  const line=m=>s.slice(0,m.index).split('\n').length;
  const declared=[...s.matchAll(/^(?:export\s+)?(?:async\s+)?(?:function\*?|class|const)\s+([\w$]+)/gm)]
    .map(m=>({at:line(m),name:m[1],published:m[0].startsWith('export')}));
  const imports=[...s.matchAll(/\bfrom\s*['"]\.\/([\w.-]+)\.ts['"]/g)]
    .map(m=>({at:line(m),source:m[1]}));
  return {...file(p),name,declared,imports};
}
const take=n=>read(dir+n);
const evidence=n=>read(root+'evidence/'+n+'.json.gz');
function lineageK(){
  const {room:{manifest},index}=evidence('U917b-general');
  assert.equal(index.source,base);
  assert.equal(digest(manifest.listing),manifest.seal);
  assert.equal(digest(manifest.receipt),manifest.graph);
  const names=manifest.listing.map(([k])=>k);
  const absent=names.filter(x=>x.includes('/gsa/transport/')||
    /\/(?:exclusive-resources|incidence-capacity|verified-continuation)\.ts$|\/GSA-Pico-/.test(x));
  assert.deepEqual(absent,[]);
  const related=manifest.listing.filter(([p])=>
    /\/(?:diverse-search|distribution-conditions|recurring-roles|distributed-motion|transfer-search|situated-(?:supply|evidence|profiles)|constraints)\.mjs$/.test(p));
  const consumers=['factors/confirmed-distribution.mjs','factors/meaning-assignment.mjs',
    'factors/reserved-route.mjs','factors/cohort-purpose.mjs','factors/peer-purpose.mjs',
    'factors/relational-purpose.mjs','incidence-capacity.ts','transport/distances.ts',
    'transport/observed.ts','transport/plan-v2.ts'].map(q=>{
    const p='src/gsa/'+q;
    return {...file(p),listed:names.includes(p),imports:source(p).split('\n').flatMap((v,i)=>
      /from ['"].*(?:verified-continuation|exclusive-resources)\.ts/.test(v)?[{at:i+1,line:v.trim()}]:[])};
  });
  assert(consumers.every(t=>t.imports.length));
  const shared=['exclusive-resources','verified-continuation'].map(x=>file('src/gsa/'+x+'.ts'));
  return {source:base,seal:manifest.seal,graph:manifest.graph,count:names.length,
    related,transferredFiles:absent,shared,consumers,
    qualification:'Static membership only. This cannot disprove human inspiration or copied reasoning.'};
}
export function inventory(){
  const matrix=checked();
  const syllabus=take('contrats.json'),questions=take('questions.json');
  const log=take('decisions.json.gz'),fa2=take('teacher.json.gz');
  const ht=take('widening.json.gz');
  const traced=lineage(syllabus,questions,log,fa2);
  assert.deepEqual(traced.sources,ht.ancestry.sources);
  assert.deepEqual(traced.levels,ht.ancestry.levels);
  assert.equal(matrix.length,traced.entries.length);
  const files=readdirSync(path).filter(t=>t.endsWith('.ts')).sort().map(t=>program(t.slice(0,-3)));
  const material=new Map(files.map(x=>[x.name,x]));
  const unit=Object.keys(traced.sources).filter(t=>t.startsWith('tests/')).map(file);
  const all=syllabus.gestures.concat(syllabus.techniques);
  const cards=matrix.map((proposal,i)=>{
    const {cle,origine_HT:group}=proposal,t=all[i],v=traced.entries[i],w=ht.rows[i];
    const ref=v.provenance;
    assert.equal(cle,t.key);
    assert.equal(group,i<syllabus.gestures.length?'gestures':'techniques');
    assert.equal(proposal.principe_HT,t.principle);
    assert.equal(proposal.modules_HT,t.modules.join(','));
    assert.equal(proposal.controles_HT,t.checks.join(','));
    assert.equal(w.origin,'HT/'+cle);
    assert.deepEqual(ref,w.provenance);
    assert.equal(w.axes.length,14);
    const events=ref.hid?.events??[];
    const witnessed=events.map(j=>log.study.events[j-1]);
    for(const e of witnessed)assert.equal(e.proposal.role,cle);
    const first=witnessed[0];
    const endpoints=t.modules.map(module=>{
      assert(material.has(module));
      const users=files.flatMap(f=>f.imports.filter(b=>b.source===module).map(b=>[f.name,b.at]));
      return {module,users};
    });
    return {key:cle,group,record:ref.record,source:ref.code,contract:t.contract,
      guard:t.guard,rival:t.rival,challenge:t.test,modules:endpoints,checks:t.checks,
      proposal:{N2:proposal.hypothese_N2,N3:proposal.hypothese_N3,twin:proposal.jumeau_ou_limite},
      addressed:events.length,events,eventsSeal:ref.hid?.proof??null,
      first:first?{on:first.proposal.index,level:first.proposal.level,step:first.proposal.step,
        before:first.proposal.before,prediction:first.proposal.proof,decision:first.revision.proof,
        observation:first.observation.proof,assessment:first.assessment.proof}:null,
      axes:w.axes.map(t=>[t.axis,t.applied,t.principle.status]),
      status:{N1:events.length?'recorded FA2 gesture':'archived program and checks',N2:'NR',N3:'NR'}};
  });
  assert.deepEqual(cards.flatMap(t=>t.events).sort((a,b)=>a-b),log.study.events.map((_,i)=>i+1));
  const debts=log.cases.flatMap(t=>t.debts);
  const before=debts.filter(q=>q.total<q.place).length;
  const after=debts.filter(q=>q.total>q.place).length;
  assert.equal(before+after,log.report.different);
  const n=log.report;
  assert.equal(n.losses,debts.length);
  assert.equal(n.forks,log.study.events.reduce((t,e)=>t+e.observation.alternate.length,0));
  const represented=new Set(all.flatMap(t=>t.modules));
  const recap={modules:files.length,named:represented.size,support:traced.support.length,
    controls:unit.length,contracts:cards.length,events:n.decisions,forks:n.forks,
    restored:traced.levels.reduce((s,t)=>s+t.undo,0),losses:debts.length,
    countBefore:before,countAfter:after,together:debts.length-before-after,
    shortage:n.shortage,collective:n.collective,latestCount:n.latestCount,latestPlace:n.latestPlace,
    covered:ht.summary.reduce((s,q)=>s+q.applied,0),different:ht.summary.reduce((s,q)=>s+q.distinguished,0)};
  return {base,ht:ht.frozen,log:n.proof,teacher:fa2.hash,anchors,recap,
    support:traced.support,material:files,tests:unit,cards,student:lineageK()};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const out=inventory();
  if(process.argv[2]==='--write'){assert(!existsSync(artifact));save(artifact,out)}
  assert.equal(digest(read(artifact)),digest(out));
  console.log(out.recap,out.student.count,digest(out));
}
