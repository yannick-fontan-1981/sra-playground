import {readFileSync, writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const {events}=JSON.parse(readFileSync(new URL('preuves/all.json',import.meta.url)));
const outputs=new URL('PARCOURS.md',import.meta.url);
const words=[];
const emit=x=>words.push(x);
emit('# Les 29 décisions de la session réussie');
emit('');
emit('Lecture du [reçu natif](preuves/all.json). Les colonnes jusqu’au geste sont extraites de la prévision capturée avant la commande. La dernière colonne décrit le retour. Les repères G et D sont les côtés gauche et droit de cette interface. Les lettres a, b, c, d désignent des motifs de pixels distincts, numérotés ici par ordre d’apparition. Elles ne sont pas transmises à SIC.');
emit('');
emit('Pour une lecture, 1 signifie que la commande vise une source encore inconnue. Pour une réponse, 1 signifie que son symbole correspond au fait enregistré. Le tiret signale une commande déjà écartée dans le contexte. En cas d’égalité, le rôle rappelé peut passer en premier. Le rappel indique la mesure antérieure qui a séparé les deux liaisons. Plusieurs valeurs identiques restent distinguées par leur provenance.');
const letters=new Map(), refs=new Map();
const symbol=value=>{
  if(!letters.has(value)) letters.set(value,String.fromCharCode(97+letters.size));
  return letters.get(value);
};
const left=(a,b)=>Number(a.split(',')[0])-Number(b.split(',')[0]);
for(let level=1;level<=6;level++) {
  const entries=events.filter(e=>e.level===level);
  const sources=[...new Set(entries.map(e=>e.forecast.source))].sort(left);
  assert.equal(sources.length,2);
  const side=source=>sources.indexOf(source)===0?'G':'D';
  emit('');
  emit('## Niveau '+level);
  emit('');
  emit('| Geste | Faits acquis | Rappel | Lecteur ou réponse G | Lecteur ou réponse D | Décision | Retour |');
  emit('| --- | --- | --- | --- | --- | --- | --- |');
  for(const e of entries) {
    const q=e.forecast,o=e.outcome;
    const controls=[...new Set(entries.filter(t=>t.forecast.kind===q.kind)
      .flatMap(t=>t.forecast.alternatives.map(a=>a.control)))].sort(left);
    assert.equal(controls.length,2);
    const candidates=controls.map(control=>{
      const a=q.alternatives.find(a=>a.control===control);
      return a?(q.kind==='reply'?'réponse pour ':'vers ')+side(a.source)+' · '+a.gain:'—';
    });
    const n='A'+(events.indexOf(e)+1);
    const known=q.known.map(f=>side(f.source)+'='+symbol(f.value)+' ('+refs.get(f.prior)+')').join(', ');
    const recall=q.prior?refs.get(q.prior.before):'—';
    assert.ok(recall && !known.includes('undefined'));
    const gesture=(q.kind==='reply'?'Répondre ':'Lire ')+(controls.indexOf(q.control)===0?'G':'D');
    const result=o.status==='confirmed'?side(o.source)+'='+symbol(o.value):
      o.status==='contradicted'?'Mesure contredite':o.status==='credit'?'Crédit L'+level:'Nouvelle demande';
    emit('| '+[n,known||'—',recall,...candidates,gesture,result].join(' | ')+' |');
    refs.set(e.observation,n);
  }
}
emit('');
emit('Comparer A2 et A6 pour la nouvelle liaison, A11 et A12 pour les valeurs égales, A19 à A21 pour la conservation d’un fait après un échec. [Résultats des retraits](BILAN.md) · [Reproduire cette page](journal.mjs).');
const text=words.join('\n')+'\n';
if(process.argv.includes('--ecrire')) writeFileSync(outputs,text);
assert.equal(readFileSync(outputs,'utf8'),text);
console.log(refs.size,'tickets,',letters.size,'distinct readings');
