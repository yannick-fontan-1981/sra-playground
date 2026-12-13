import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {vue} from './apprendre.mjs';
const dir=process.argv[2];
const lire=p=>readFileSync(p,'utf8').trim();
const modes=['sans','avec','local'];
const tous=[];
for(const [lot,charges] of [[1,3],[2,2]]){
  const fiches=new Map();
  for(const mode of modes){
    const nom=dir+'/vb'+lot+mode+'.jsonl';
    const lignes=lire(nom).split(/\r?\n/).map(l=>JSON.parse(l));
    const traces=JSON.parse(lire(nom+'.json'));
    assert.equal(lignes.length,41);
    assert.equal(traces.length,41);
    for(const [i,r] of lignes.entries()){
      const t=traces[i];
      assert.equal(vue(t.source),r.vue);
      assert.equal(t.besoin.passage,true);
      assert.equal(t.besoin.preuve,true);
      const f=fiches.get(r.vue)??{charges,position:r.cible,vue:r.vue};
      assert.deepEqual(f.position,r.cible);
      assert.ok(!f[mode]);
      const gagné=r.issue==='crédit';
      if(gagné)assert.ok(t.physiques);
      if(gagné){
        assert.equal(r.applications,mode==='avec'?4:0);
        assert.equal(r.reçus[0][1],'C08');
        assert.equal(r.reçus.filter(x=>x[1]==='C26').length,4);
        assert.ok(r.gestes<=150);
      }else{
        if(!t.physiques)assert.equal(t.extractions,65000);
        assert.equal(r.gestes,0);
      }
      f[mode]={échec:gagné?undefined:t.physiques?'ligne non admise':'budget',gestes:gagné?r.gestes:null,continus:r.continus,extractions:t.extractions,empreinte:r.empreinte};
      if(mode==='avec'){
        f.motif=t.motif;
        f.témoins=r.reçus;
      }
      fiches.set(r.vue,f);
    }
  }
  assert.equal(fiches.size,41);
  const liste=[...fiches.values()];
  if(charges===2)for(const x of liste)assert.deepEqual(x.avec,x.local);
  for(const mode of modes){
    const ok=liste.filter(x=>x[mode].gestes);
    const somme=(g,k)=>g.reduce((n,x)=>n+x[mode][k],0);
    const commun=ok.filter(x=>x.avec.gestes);
    const écart=commun.map(x=>x.avec.gestes-x[mode].gestes);
    console.error(JSON.stringify({charges,mode,crédits:ok.length,gestes:somme(ok,'gestes'),extractions:somme(liste,'extractions'),
      communs:commun.length,gains:liste.filter(x=>x.avec.gestes&&!x[mode].gestes).length,
      pertes:ok.length-commun.length,plusCourts:écart.filter(n=>n<0).length,plusLongs:écart.filter(n=>n>0).length,
      delta:écart.reduce((a,b)=>a+b,0),min:Math.min(...écart,0),max:Math.max(...écart,0)}));
  }
  tous.push(...liste);
}
assert.equal(new Set(tous.map(x=>x.vue)).size,tous.length);
console.log('[\n'+tous.map(f=>JSON.stringify(f)).join(',\n')+'\n]');
