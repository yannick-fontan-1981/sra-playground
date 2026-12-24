import assert from 'node:assert/strict';
import { writeFileSync, readFileSync } from 'node:fs';
import { evidence, lab, read, save, sum, selected, initial, joint, baseline, digest, compare } from './harness.mjs';

const writing=process.argv.includes('--write');
function verify(label) {
  const {rows}=read(evidence+label+'-runs.json.gz'),proof=read(evidence+label+'-replay.json.gz');
  const m=read(evidence+label+'.json');
  assert.equal(digest(rows.map(r=>r.hash)),m.trajectories);
  assert.equal(digest(rows.map(r=>r.audit)),m.audit);
  assert.equal(proof.records,rows.length);
  assert.equal(proof.steps,sum(rows,r=>r.steps.length));
  for(const [i,r] of rows.entries()){
    const p=proof.runs[i];
    assert.deepEqual([p.code,p.view,p.hash,p.count,p.won,p.state],[r.code,r.view,r.hash,r.steps.length,r.won,r.state]);
    assert.equal(p.reached.length,r.won);
    assert.equal(r.fingerprint,m.fingerprint);
    assert.equal(digest(r.decisions),r.audit);
  }
  return rows;
}
const spatial=verify('U11-native'),shared=verify('U15-native'),ranked=verify('U19-native');
const rotated=verify('U18-visual'),transpose=verify('U18-transpose');
const combinations=read(evidence+'U12-15.json');
const at=(rs,c)=>rs.find(r=>r.code===c);
const history=read('docs/hid/HID-13/axes/results.json').games;
const legacy=read(lab+'AN753-control.json.gz').games;
const solo=read(lab+'AN753-repeat.json.gz').games;
const fields=['base','solo','hid','joint','spatial','shared','ranked'];
const games=selected.all.map(code=>{
  const old=at(history,code)?.runs.full ?? at(joint.witnesses,code).hid;
  const row=at(ranked,code);
  const values=[at(legacy,code),at(solo,code),old,at(baseline,code),at(spatial,code),at(shared,code),row];
  const arms=Object.fromEntries(values.map((r,i)=>[fields[i],{
    levels:r.won,cost:typeof r.steps==='number'?r.steps:r.steps?.length??sum(r.native),
  }]));
  const transitions=sum(row.decisions,d=>+(d.exchange?.arbitration?.deferred??false));
  const level=v=>v.won,win=v=>+(v.won===row.levels);
  const effect=f=>f(values[3])-f(values[2])-f(values[1])+f(values[0]);
  return {code,levels:row.levels,arms,transitions,
    interaction:{levels:effect(level),wins:effect(win)},stop:row.reason,terminal:row.state,
    result:row.hash,actions:row.cost,legacyPath:row.hash===values[3].hash};
});
const columns=fields.map(k=>({key:k,games:games.length,complete:sum(games,x=>+(x.arms[k].levels===x.levels)),
  levels:sum(games,x=>x.arms[k].levels),steps:sum(games,x=>x.arms[k].cost)}));
for(const {key,...arm} of columns.slice(0,4))assert.deepEqual(arm,initial.totals[key]);
const interventions={
  versusJoint:compare(baseline,ranked),
  versusPerception:compare(spatial,ranked),
  versusExchange:compare(shared,ranked),
};
const changes = ranked.flatMap(r=>r.decisions.flatMap(d=>{
  const a=d.exchange?.arbitration;
  if(!a||!(a.deferred||a.speakerChanged||a.forecastChanged))return [];
  return [{code:r.code,ticket:d.ticket,strategy:d.strategy,...a}];
}));
const historical=sum(games,g=>g.interaction.levels);
const data={panel:columns,interventions,changes,historical,
  historicalMask:games.filter(g=>g.interaction.levels||g.interaction.wins).map(g=>g.code),
  previousPartial:baseline.filter(r=>!r.finished&&r.won>0).length,
  partial:ranked.filter(r=>!r.finished&&r.won>0).length,unopened:ranked.filter(r=>!r.won).length,
  transformed:rotated.filter(x=>x.finished).length,transpose:transpose.filter(x=>x.finished).length,
  jointNative:combinations.native.effect.jointWins,jointTransformed:combinations.combined.effect.jointWins,
  games};
const csv=[['jeu','niveaux_disponibles',...fields.flatMap(k=>[k+'_niveaux',k+'_gestes']),
  'interaction_historique_niveaux','report','issue','cout_par_niveau','empreinte'].join(','),
  ...games.map(g=>[g.code,g.levels,...fields.flatMap(k=>[g.arms[k].levels,g.arms[k].cost]),
    g.interaction.levels,g.transitions,g.terminal,g.actions.join('/'),g.result].join(','))].join('\n')+'\n';
const path=evidence+'U19-comparison';
if(writing){save(path+'.json',data);writeFileSync(path+'.csv',csv)}
else {
  assert.deepEqual(data,read(path+'.json'));
  assert.equal(readFileSync(path+'.csv','utf8').replaceAll('\r\n','\n'),csv);
}
console.table(columns);
console.log('Cohort losses',interventions.versusJoint.losses,
  'issued changes',changes.length,'historical interaction',historical,data.historicalMask);
