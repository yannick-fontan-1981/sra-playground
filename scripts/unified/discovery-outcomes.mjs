// The level is a unit of analysis in this examiner only. No label is
// transmitted to the readers. An offered action need not earn credit.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest,sum} from './harness.mjs';
import {registry,openFixed} from './discovery-roster.mjs';
import {schedule} from './discovery-prefixes.mjs';
import {distribution} from './project-occasions.mjs';

const source='04df38cbcf574e440669d2051123aa429faf3316';
const fieldsSource='cece497e4c5bc7c6024448c7a9e700175013dda6';
const conditions=['stable','adaptive','direct'];
const groups=(arr,key)=>Object.entries(Object.groupBy(arr,key));
const frequencies=(arr,key)=>Object.fromEntries(groups(arr,key).map(([k,items])=>[k,items.length]));
function pointSummary(points){
  return {frames:points.length,proposals:sum(points,p=>Number(!!p.prior.candidate)),
    reasons:frequencies(points,p=>p.prior.reason??'proposed')};
}
function validate(item,revision){
  const {origin,arms,mode}=item;
  assert.deepEqual(origin,registry.find(t=>t.code===origin.code));
  assert.equal(item.source,revision);
  const fixed=openFixed(origin.code);
  assert.deepEqual(Object.keys(arms),conditions);
  for(const r of Object.values(arms)){
    assert.equal(r.count,sum(r.chronology,t=>t.frames));
    const steps=mode==='prefix'?fixed.steps:r.steps;
    assert.equal(r.hash,digest(steps));
    assert.equal(steps.length,sum(r.chronology,t=>t.received));
    if(mode==='prefix'){
      assert.equal(r.chronology.length,origin.levels);
      assert.equal(r.count,steps.length);
      assert.deepEqual(r.chronology.map(t=>t.frames),fixed.cost);
    }else{
      assert.equal(r.proof.count,steps.length);
      assert.equal(r.proof.hash,r.hash);
      assert.equal(r.won,sum(r.chronology,t=>t.credits));
    }
    for(const episode of r.chronology){
      for(const [pos,x] of Object.entries(episode.points)){
        if(x.unavailable)continue;
        assert.equal(digest(x.prior),x.sealed);
        assert(x.prior.remaining>0);
        if(!x.chosen)continue;
        assert.equal(digest(x.chosen),x.frozen);
        const y=steps[episode.offset+Number(pos)];
        assert.deepEqual(x.chosen.command,{d:y.action,...y.point&&{p:[y.point.x,y.point.y]}});
      }
    }
  }
}
export function totals(items,name){
  const solo=items[0].mode==='solo';
  const runs=items.map(t=>t.arms[name]),all=runs.flatMap(t=>t.chronology);
  const byTime=Object.fromEntries([0,1,2,4,8].map(i=>[i,pointSummary(all.filter(e=>e.points[i]).map(t=>t.points[i]))]));
  const clocks=Object.fromEntries(Object.keys(runs[0].clocks).map(k=>{
    const series=runs.map(t=>t.clocks[k]);
    return [k,{total:sum(series,q=>q.total),medianRunMedian:distribution(series.map(t=>t.median)).median,
      medianRunP95:distribution(series.map(t=>t.p95)).median,maximum:Math.max(...series.map(t=>t.max))}];
  }));
  return {runs:runs.length,folds:new Set(items.map(t=>t.origin.fold)).size,
    levels:sum(items,t=>t.origin.levels),episodes:all.length,episodesOffering:all.filter(t=>t.offers).length,
    runsOffering:runs.filter(t=>t.chronology.some(e=>e.offers)).length,byTime,
    offers:sum(all,e=>e.offers),align:sum(all,e=>e.align),first:frequencies(all,t=>t.failure??'none'),
    ...(solo&&{won:sum(runs,r=>r.won),complete:runs.filter(r=>r.finished).length,cpuUs:sum(runs,r=>r.cpuUs)}),
    actions:sum(all,e=>e.received),decisions:sum(runs,r=>r.count),
    peak:Math.max(...runs.map(t=>t.peak)),
    costs:Object.fromEntries(Object.keys(runs[0].used).map(k=>[k,sum(runs,r=>r.used[k])])),
    clocks};
}
function summarize(items){
  const compared=(a,b)=>items.filter(t=>t.arms[a].signature===t.arms[b].signature).length;
  return {arms:Object.fromEntries(conditions.map(k=>[k,totals(items,k)])),
    stableAgreement:compared('stable','adaptive'),directAgreement:compared('adaptive','direct'),
    sharedCpuUs:sum(items,t=>t.cpuUs),peakKiB:Math.max(...items.map(t=>t.peakKiB))};
}
export function combine(path,fields=false){
  const revision=fields?fieldsSource:source;
  const rows=schedule().map(({code,mode})=>{
    const r=read(join(path,mode+'-'+code+'.json.gz'));
    assert.equal(r.origin.code,code);
    assert.equal(r.mode,mode);
    validate(r,revision);
    return r;
  });
  assert.equal(new Set(rows.map(t=>t.options)).size,1);
  const panels={};
  for(const [mode,byMode]of groups(rows,t=>t.mode)){
    const section=panels[mode]={};
    for(const [name,items]of groups(byMode,t=>t.origin.population)){
      section[name]={...summarize(items),byFold:Object.fromEntries(groups(items,t=>t.origin.fold).map(
        ([id,list])=>[id,summarize(list)]))};
    }
  }
  return {source:revision,panels,rows};
}
const symbol={reading:'L',budget:'C',project:'P',goal:'B',action:'A',other:'?',unreported:'?'};
export function table(data){
  const enriched=data.source===fieldsSource;
  const text=[enriched?'# U693 · Lecture partagée sur 40 jeux de développement':'# U687 · Première rupture par ouverture de développement','',
    'Le lecteur enrichi observe le pilote U630g sans pouvoir choisir. Chaque position dans une suite correspond à un niveau dans son ordre natif. Les nombres indiquent les gestes déjà faits dans ce niveau. Un tiret indique qu’aucune occurrence n’a été observée. À l’ouverture, + est une proposition, L une lecture manquante, B un but sans appui, P un projet non trouvé, C une limite de calcul, A une commande indisponible ou répétée. Le premier désaccord ne donne aucune information sur le crédit alternatif. Les deux dernières colonnes viennent des départs libres depuis le premier niveau.',
    '', enriched?'Développement uniquement. Le témoin de cette série est le lecteur adaptatif de U687c. [Mesures](evidence/U693b-breaks.json.gz).':'Développement uniquement. [Protocole](U687-protocole.md) · [Mesures](evidence/U687c-breaks.json.gz).',''];
  for(const key of ['A','B']){
    const {prefix,solo}=data.panels;
    const t=prefix[key].arms.adaptive,z=solo[key].arms.adaptive;
    text.push('## Groupe '+key,'',t.runs+' départs, '+t.folds+' groupes d’exclusion. '+t.byTime[0].proposals+
      ' propositions initiales sur '+t.episodes+' ouvertures de niveau imposées. En autonomie, '+z.won+'/'+z.levels+
      ' niveaux en '+z.actions+' commandes.','',
      '| Départ | Groupe | Ouvertures | Premier refus | Première offre | Premier désaccord | Niveaux libres | Gestes libres |',
      '|---|---:|---|---|---|---|---:|---:|');
    for(const {code,fold} of registry.filter(t=>t.population===key)){
      const get=mode=>data.rows.find(t=>t.origin.code===code&&t.mode===mode).arms.adaptive;
      const history=get('prefix').chronology,free=get('solo');
      const present=history.map(t=>t.points[0].prior.candidate?'+':symbol[t.failure]).join('');
      const vals=k=>history.map(t=>t[k]??'–').join(' ');
      text.push('| '+[code,fold,present,vals('firstBlock'),vals('firstOffer'),vals('firstDifferent'),
        free.won+'/'+history.length,free.proof.count].join(' | ')+' |');
    }
    text.push('','| Gestes déjà effectués | Niveaux encore observables | Témoin | Enrichi | Direct |',
      '|---:|---:|---:|---:|---:|');
    for(const [k,v]of Object.entries(t.byTime))
      text.push('| '+[k,v.frames,...conditions.map(n=>prefix[key].arms[n].byTime[k].proposals)].join(' | ')+' |');
    text.push('');
  }
  return text.join('\n');
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const r=combine(process.argv[2],process.argv[5]==='fields');
  save(process.argv[3],r);
  writeFileSync(process.argv[4],table(r));
  for(const mode of ['prefix','solo'])for(const group of ['A','B']){
    const {arms,directAgreement,stableAgreement}=r.panels[mode][group],a=arms.adaptive;
    console.log(mode,group,a.actions,a.won??'-',a.offers,a.align,directAgreement,stableAgreement);
  }
}
