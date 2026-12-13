import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {vue} from './apprendre.mjs';
const dir=process.argv[2];
const lire=f=>readFileSync(dir+'/'+f,'utf8').trim();
const résultats=[];
const conditions=['commandes déplacées','deux charges','rive élargie','deux charges et rive élargie'];
for(const [i,condition] of conditions.entries()){
  const lot=i+1;
  const bras=lot===4?{sansComposé:'fb4sans',D:'fb4local',rappelComposé:'fb4secours'}:{
    sans:'vb'+lot+'sans',D:'vb'+lot+'local',secours:'vb'+lot+'secours',DComposé:'fb'+lot+'local',
    ...(lot<=2?{rappel:'vb'+lot+'avec'}:{})};
  const tests=new Map();
  for(const [nom,fichier] of Object.entries(bras)){
    const lignes=lire(fichier+'.jsonl').split(/\r?\n/).map(l=>JSON.parse(l));
    const traces=JSON.parse(lire(fichier+'.jsonl.json'));
    assert.equal(lignes.length,41);
    assert.equal(traces.length,41);
    for(const [j,r] of lignes.entries()){
      const t=traces[j];
      const test=tests.get(r.vue)??{cible:r.cible,vue:r.vue};
      assert.equal(vue(t.source),r.vue);
      assert.deepEqual(test.cible,r.cible);
      assert.ok(!test[nom]&&t.extractions<=65000);
      const ok=r.issue==='crédit';
      if(ok){
        assert.ok(t.physiques&&r.gestes<=150);
        const entrées=r.reçus.filter(c=>c[1]==='C26');
        assert.ok(entrées.length>=4&&entrées.every(c=>r.reçus.some(a=>a[1]==='C08'&&a[0]<c[0])));
        assert.equal(r.applications,t.preuve?entrées.length:0);
      }else{
        assert.equal(r.gestes,0);
        assert.ok(t.extractions===65000||t.physiques);
      }
      if(t.reprise)assert.equal(t.reprise,39000);
      test[nom]={gestes:ok?r.gestes:null,continus:r.continus,extractions:t.extractions,
        reprise:t.reprise,obstacle:ok?undefined:t.physiques?'admission':'budget',empreinte:r.empreinte};
      if(nom==='DComposé'||nom==='rappelComposé'){
        if(lot===4)assert.equal(t.motif,'réemploi après activation');
        if(test.D.gestes!==null)assert.equal(test.D.empreinte,r.empreinte);
        assert.equal(t.extractions,test.D.extractions);
        if(ok&&test.D.gestes===null){
          assert.equal(test.D.obstacle,'admission');
          test.témoins=r.reçus;
        }
      }
      tests.set(r.vue,test);
    }
  }
  assert.equal(tests.size,41);
  const cas=[...tests.values()];
  const stats={};
  for(const nom of Object.keys(bras)){
    const lignes=cas.map(t=>t[nom]);
    stats[nom]={crédits:lignes.filter(v=>v.gestes).length,
      gestes:lignes.reduce((s,v)=>s+v.gestes,0),extractions:lignes.reduce((s,v)=>s+v.extractions,0),
      reprises:lignes.filter(v=>v.reprise).length,
      refus:lignes.filter(v=>v.obstacle==='admission').length};
  }
  console.error(lot,JSON.stringify(stats));
  résultats.push({lot,condition,stats,cas});
}
assert.equal(new Set(résultats.flatMap(s=>s.cas.map(x=>x.vue))).size,164);
console.log('[\n'+résultats.map(({cas,...g})=>JSON.stringify(g).slice(0,-1)+',"cas":[\n'+
  cas.map(t=>JSON.stringify(t)).join(',\n')+'\n]}').join(',\n')+'\n]');
