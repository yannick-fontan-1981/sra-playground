// Offline only. A correct forecast produced by a sensor need not be
// the premise which justified a particular project.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {digest,read} from './harness.mjs';
import {asset} from './projection-verdict.mjs';

import {assess} from './projection-measure.mjs';
export {assess};

const command=t=>'('+t.p.join(', ')+')';
const projected=t=>t.sites.map((id,i)=>id+'→'+t.next[i]).join(', ')+' · '+t.left;
const result=t=>({
  matched:'Plan confirmé',alternative:'Autre effet prévu',credit:'Crédit sans image',
  unknown:'Lecture absente',unexplained:'Aucun effet compatible'
})[t.verdict];

export function audit({items}){
  const rows=[],seen=new Map();
  for(const {result:r,arm,seal}of items){
    assert.equal(seal,digest(r));
    const receipts=[];
    for(const [i,x]of r.events.entries()){
      const t=assess(x);
      if(!t)continue;
      assert.notEqual(t.verdict,'unexpected-credit');
      const previous=receipts.at(-1);
      const next=r.events[i+1]?.proof.project;
      if(t.reused){
        assert(previous?.carry);
        assert.deepEqual(r.events[i-1].proof.project.steps.slice(1),x.proof.project.steps);
      }
      if(t.verdict==='alternative')assert(!next?.revalidated);
      if(x.proof.at)assert.equal(previous.read.pending,t.remaining);
      receipts.push({...t,at:i+1,level:r.steps[i].level});
    }
    if(!receipts.length)continue;
    const counts={};
    for(const t of receipts)counts[t.verdict]=(counts[t.verdict]??0)+1;
    const changes=receipts.filter(t=>!['matched','credit'].includes(t.verdict)).map(t=>t.at);
    const key=arm+'/'+r.code;
    assert(!seen.has(key));
    seen.set(key,receipts);
    rows.push({arm,code:r.code,counts,changes});
  }
  return {rows,seen};
}
export const file='docs/unified/distillation/FT09-revision.md';
export function render({rows,seen}){
  const lines=['# FT09 · Vérification du projet retenu','',
    '[Fiche](FT09.md) · [Comparaison U772](../U772-revision.md) · [Archive](../evidence/U772b-native.json.gz)','',
    'L’examinateur relie la commande réellement émise à la projection du plan qui la justifie. Un capteur peut prévoir plusieurs retours. Le fait que le premier soit juste ne valide pas nécessairement le raisonnement qui a choisi la commande. Une image finale absente reste inconnue.','',
    '| Bras | Plan confirmé | Autre effet prévu | Sans explication | Crédit sans image | Écarts aux gestes |',
    '|---|---:|---:|---:|---:|---|'];
  for(const {arm,code,counts:c,changes}of rows.filter(t=>t.code==='FT09').sort((a,b)=>a.arm.localeCompare(b.arm))){
    assert(!c.unknown);
    lines.push('| '+[arm,c.matched,c.alternative??0,c.unexplained??0,c.credit,changes.join(', ')||'—'].join(' | ')+' |');
  }
  lines.push('','## Projet court avec révision complète','',
    'Les indices des sites partent de zéro. Chaque effet donne le site, la valeur attendue et, après le point médian, le nombre prévu d’écarts restants. Le nombre lu est indépendant de la prévision. Une reprise indique la revalidation d’une suite déjà construite.','',
    '| Geste | Niveau | Avant | Clic | Projection choisie | Lecture | Écarts lus | Origine |',
    '|---:|---:|---:|---|---|---|---:|---|');
  for(const t of seen.get('first/FT09'))
    lines.push('| '+[t.at,t.level,t.remaining,command(t.command),projected(t.selected),result(t),
      t.read.pending??'—',t.reused?'Reprise':'Construction'].join(' | ')+' |');
  return lines.join('\n')+'\n';
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const checked=audit(read(asset)),s=render(checked);
  if(process.argv[2]==='--write')writeFileSync(file,s);
  assert.equal(readFileSync(file,'utf8').replaceAll('\r\n','\n'),s);
  console.log(checked.rows.length,[...checked.seen.values()].flat().length);
}
