// One row per benchmark world. Missing evidence is blank, never treated
// as an observed failure. Report autonomous scores independently of teachers.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {read,evidence,digest} from './harness.mjs';
import {teaching} from './oracle-archive.mjs';
import {priorFile} from './revision-priors.mjs';
const [mode='--check',base='U168p',tag='U171']=process.argv.slice(2);
assert(['--write','--check'].includes(mode)&&[base,tag].every(t=>/^U\d+[a-z0-9]*$/.test(t)));
const inv=read(evidence+base+'-inventory.json'),depth=read(evidence+base+'-depth.json.gz');
const old=read(evidence+'U169-contrasts.json.gz');
const data=read(priorFile);
const trials=read(evidence+'U170-results.json.gz');
const cuts=read(evidence+'U171-results.json.gz');
const count=(a,f)=>a.filter(f).length;
const sum=(a,f)=>a.reduce((s,q)=>s+f(q),0);
const distinct=t=>new Set(t).size;

function table(rows,name){
  const path=evidence+tag+'-'+name+'.csv';
  const text=[Object.keys(rows[0]),...rows.map(x=>Object.values(x))].map(line=>
    line.map(t=>t==null?'':String(t).match(/[,\n"]/)?'"'+String(t).replaceAll('"','""')+'"':t).join(',')).join('\n')+'\n';
  if(mode==='--write')writeFileSync(path,text);
  else assert.equal(readFileSync(path,'utf8').replaceAll('\r\n','\n'),text);
  console.log(path,rows.length,digest(text).slice(0,14));
}

const facts=[];
const worlds=inv.rows.map(w=>{
  const {code}=w,g=depth.rows.find(r=>r.code===code);
  const reviewed=old.summary[code],records=data.rows.filter(r=>r.code===code);
  const pairs=trials.pairs.filter(t=>t.code===code);
  const ranked=pairs.filter(p=>p.ranked),self=cuts.pairs.filter(p=>p.code===code&&p.ranked);
  const signs=reviewed?.score??[];
  if(w.current===w.levels&&!w.teacher)assert(g,code+' outside win missing from registry');
  assert.equal(pairs.length,reviewed?w.levels:0);
  if(reviewed){
    const lesson=teaching(code);
    for(const [i,r]of lesson.reviews.entries()){
      const z=records.filter(t=>t.review===i+1);
      assert(z.length>0&&z.length===signs[i].n);
      facts.push({jeu:code,groupe:z[0].split,revue:i+1,principe:r.law,
        coherences:r.coherences.join(' '),niveaux:r.levels.join(' '),
        variantes:z.length,succes:count(z,t=>t.credit),
        deux_issues:+(z.some(t=>t.credit)&&z.some(t=>!t.credit)),
        erreurs_auteur:signs[i].contradictions,
        previsions_justes_hors_groupe:count(z,t=>(t.estimates.all>=.5)===t.credit),
        statut_initial:r.status,proposition:r.proposal,objection:r.rival,limite_initiale:r.assessment});
    }
  }
  return {jeu:code,provenance:w.group,parente:w.kinship,professeur:+w.teacher,niveaux:w.levels,
    reference:w.reference,local:w.local,commun:w.current,gestes:w.gestures,
    termine:+(w.current===w.levels),gain_par_transfert:+w.causal,
    dossier_exterieur:+!!g,vues_reussies:g?.completeViews,
    description:+!!reviewed,hypotheses:reviewed?signs.length:null,
    deux_issues:reviewed?count(signs,t=>t.credit&&t.credit<t.n):null,
    tests_auteur:reviewed?records.length:null,erreurs_auteur:reviewed?sum(signs,t=>t.contradictions):null,
    niveaux_auteur:reviewed?w.levels-reviewed.remaining.length:null,
    temoins_rejoues:reviewed?pairs.length:null,paires_departagees:reviewed?ranked.length:null,
    prefere:reviewed?count(ranked,p=>p.top):null,autre:reviewed?count(ranked,p=>p.bottom):null,
    retraits_eleves:g?self.length:null,retraits_valides:g?count(self,p=>p.top):null,
    economie_rejouee:cuts.campaigns[code]?.state==='WIN'?cuts.campaigns[code].before-cuts.campaigns[code].after:null};
});
const groups=Object.entries(Object.groupBy(facts,t=>t.principe)).sort().map(([principe,r])=>{
  const examples=data.rows.filter(t=>t.law===principe);
  const worlds=new Set(examples.map(t=>t.code));
  const balanced=[...worlds].filter(c=>r.some(t=>t.jeu===c&&t.deux_issues));
  const covered=distinct(r.filter(t=>t.deux_issues).map(t=>t.groupe));
  return {principe,jeux:worlds.size,groupes:distinct(r.map(t=>t.groupe)),hypotheses:r.length,
    variantes:examples.length,succes:count(examples,x=>x.credit),deux_issues:sum(r,t=>t.deux_issues),
    jeux_deux_issues:balanced.length,groupes_deux_issues:covered,
    erreurs_auteur:sum(r,t=>t.erreurs_auteur),
    previsions_justes_hors_groupe:sum(r,t=>t.previsions_justes_hors_groupe)};
});
assert.equal(facts.length,old.totals.reviews);
assert.equal(sum(worlds,r=>r.temoins_rejoues??0),old.totals.levels);
assert.equal(sum(facts,t=>t.variantes),old.totals.interventions);
assert.equal(sum(facts,t=>t.previsions_justes_hors_groupe),data.stats.all.good);
table(worlds,'worlds');table(facts,'proposals');table(groups,'principles');
console.log({principles:groups.length,multiple:count(groups,t=>t.groupes>=2),twoSided:count(groups,t=>t.groupes_deux_issues>=2)});
