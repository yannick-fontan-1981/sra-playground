// The complete, searchable map is generated from the actual contracts.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {asset} from './affinity-inventory.mjs';
import {read} from './harness.mjs';
import {pathToFileURL} from 'node:url';

const quote=t=>String(t).replaceAll('|','/').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function render({rows}){
  const lines=['# U836b · Carte des 900 formes','','[Résultats et limites](U836-carte.md) · [Contrats, conditions de retrait et comptages](evidence/U836b-affinities.json.gz)','',
    'Les colonnes de producteurs sont alignées sur les entrées dans leur ordre de déclaration. Le premier nombre donne les autres formes de type compatible, le second les autres formes de sortie du même terme. Un nom commun peut déjà fournir le lien. La compatibilité seule ne prouve aucun service rendu. Le suffixe &#42; désigne une condition de validité. Les essais unitaires indiquent les réponses positives et les inapplicabilités vérifiées. Les appels comptent les occurrences dans une requête réussie du modèle de développement, sans attribution de la victoire. Le tiret indique une mobilisation inconnue sur ces parcours.',''];
  let topic;
  for(const [i,t]of rows.entries()){
    if(t.topic!==topic){
      topic=t.topic;
      lines.push('## '+t.family+' / '+topic,'',
        '| Forme et question | Entrées | Producteurs type / terme | Sortie | Essais + / refus | Appels U833 / U835 |',
        '|---|---|---|---|---:|---:|');
    }
    const given=t.inputs.map(v=>quote(v.type)+(v.guard?'&#42;':'')).join(', ');
    const support=t.inputs.map(v=>v.candidates.type+'/'+v.candidates.term).join(', ');
    lines.push('| `'+t.id+'` '+quote(t.question)+' | '+given+' | '+support+' | '+
      quote(t.principle.produces.type)+' | '+t.test.confirmed+' / '+t.test.inapplicable+' | '+
      (t.native.supplied.found??'–')+' / '+(t.native.contrasts.found??'–')+' |');
    if(rows[i+1]?.topic!==topic)lines.push('');
  }
  return lines.join('\n');
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const path='docs/unified/U836-formes.md',s=render(read(asset));
  if(process.argv[2]==='--write')writeFileSync(path,s);
  assert.equal(readFileSync(path,'utf8').replaceAll('\r\n','\n'),s);
  console.log('verified',s.split('\n').length);
}
