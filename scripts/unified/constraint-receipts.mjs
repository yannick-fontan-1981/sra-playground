// Historical decision receipts are read after the native experiment.
// Check each planned prefix, not just the final result of the episode.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,digest} from './harness.mjs';
import {asset} from './constraint-verdict.mjs';
import {openCode} from './discovery-roster.mjs';

const coordinate=t=>'('+t.p.join(', ')+')';
export function receipt(r){
  openCode(r.code);
  const lines=[],reached=[];
  let start,book;
  for(const [i,event]of r.events.entries()){
    const {proof:p,review:q}=event;
    assert(q);
    const project=p.project,w=project.basis[0];
    const claim=p.requests.find(t=>t.id===w.id);
    assert.equal(claim.rel,'constraint');
    const projection=p.forecasts.find(t=>t.change==='conditional-repair');
    const read=q.reads.find(t=>t.relation==='constraint');
    assert.equal(w.steps[0],projection.where);
    const expected=projection.possible.find(t=>t.order===w.direction&&digest(t.sites)===digest(w.affected[0]));
    assert.equal(w.disagreements[0],expected.left);
    if(!p.at){
      start=i;book=project.steps;
      assert(event.reference.rules.length);
      lines.push('','## Niveau '+r.steps[i].level,'',
        (event.reference.fresh?'Induction locale':'Réapplication vérifiée')+' · '+
        event.reference.positions+' sites · '+event.reference.defects+' écarts · '+book.length+' commandes prévues dès l’ouverture.','',
        '| Geste | Écarts avant | Commande | Autre début | Effet attendu | Écarts prévus | Lecture après | Budget |',
        '|---:|---:|---|---|---|---:|---|---:|');
    }else{
      assert(project.revalidated);
      assert.equal(r.events[i-1].review.reads.find(t=>t.relation==='constraint').pending,w.remaining.length);
    }
    assert.deepEqual(book.slice(i-start),project.steps);
    assert.deepEqual(w.remaining,claim.missing);
    assert.deepEqual(p.command,project.steps[0]);
    const other=[...new Set(p.candidates.map(t=>coordinate(t.first)))].filter(s=>s!==coordinate(p.command));
    let response;
    if(q.credit){
      assert.equal(book.length,i-start+1);
      assert(read.terminal&&read.status==='unmeasured');
      assert.equal(expected.left,0);
      reached.push(i+1);
      response='Crédit, image finale inconnue';
    }else{
      assert.equal(read.status,'confirmed');
      assert.deepEqual(expected.sites,read.changed);
      assert.equal(expected.left,read.pending);
      response='Accord sur '+read.changed.length+' site'+(read.changed.length>1?'s':'');
      if(read.revision)response+=read.revision==='effect-order'?', sens déterminé':', portée réduite';
    }
    const effect=expected.sites.map((t,j)=>t+'→'+expected.next[j]).join(', ');
    const account=q.cost;
    lines.push('| '+[i+1,claim.missing.length,coordinate(p.command),other.join(', ')||'—',effect,
      expected.left,response,account.branches+' / '+account.spent.edges].join(' | ')+' |');
  }
  assert.deepEqual(reached,r.proof.reached);
  assert.equal(r.steps.length,r.events.length);
  return lines.join('\n');
}
export function report(item){
  assert.equal(item.arm,'model');
  assert.equal(digest(item.result),item.seal);
  const r=item.result;
  return '# '+r.code+' · Projet et contrôle public avant chaque geste\n\n'+
    '[Fiche](FT09.md) · [Bilan](../U771-resultats.md) · [Dossiers complets](../evidence/U771b-native.json.gz)\n\n'+
    'La commande est en coordonnées de pixels. Les sites sont numérotés localement à partir de zéro, de haut en bas puis de gauche à droite. Chaque flèche donne la valeur prévue après action. Le budget donne les branches et les unités de transition débitées. Une suite vérifiée n’est pas une décision nouvelle entre plusieurs programmes. Les '+r.won+' projets complets de départ ont été confrontés à chaque suffixe effectif. Les crédits ne servent pas à remplir les lectures manquantes.\n\n'+
    'Cette table rapproche la proposition exécutée et la validation automatique de l’effet. Elle ne remplace pas une revue HID indépendante des significations à chaque image.\n'+receipt(r)+'\n';
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const input=read(asset).items.find(t=>t.arm==='model'&&t.origin.code==='FT09');
  const text=report(input),path='docs/unified/distillation/FT09-gestes.md';
  if(process.argv[2]==='--write')writeFileSync(path,text);
  assert.equal(readFileSync(path,'utf8').replaceAll('\r\n','\n'),text);
  console.log('checked',input.result.code,input.result.steps.length);
}
