// Usage: node scripts/audit-sic-lot1-circuit.mjs OUTPUT.json
// Offline reconciliation only. The runtime does not know any ordinal in this report.
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const digest = buf => createHash('sha256').update(buf).digest('hex');
import {circuitReading} from "../src/sic/circuit-reading.ts";
import {renderSentence,isReasoningClause} from "../src/sic/reasoning-english.ts";
import {readFileSync,writeFileSync} from "node:fs";
import {gunzipSync} from "node:zlib";
const root="public/sic-lot-1-review/campaign-2/";
const load = path => {
  const bytes = gunzipSync(readFileSync(root+path+'.json.gz'));
  if (path.startsWith('tenth/')) {
    const seals = JSON.parse(readFileSync('src/sic-lot-1-tenth-seals.json'));
    assert.equal(digest(bytes), seals[path.split('/')[1]]);
  }
  return JSON.parse(bytes);
};
const data=[];
for (const game of ['SS03','THER']){
 const v=load('viewer/'+game.toLowerCase()),patch=load('tenth/'+game);
 assert.equal(patch.viewerSha256, digest(gunzipSync(readFileSync(root+'viewer/'+game.toLowerCase()+'.json.gz'))));
 const ms=new Map(patch.fields.map(([i,k,,text])=>[i+'/'+k,text]));
 for(let s of v.levels.flatMap(l=>l.timeline)){
 const action=s.action,a=v.actions[action-1], choice=s.choice, result={...circuitReading(choice,a.command,a.before),...circuitReading(choice,a.command,a.before,a.after)};
 for(const field of ['reason','expectation','result']){
 const clause=result?.[field],text=clause&&renderSentence(clause,v.palette),review=ms.get(action+'/'+field)??a.fields[field].candidate;
 if(clause&&!isReasoningClause(clause))throw Error('invalid');
 data.push({game,action,field,text,review,choice,patch:ms.has(action+'/'+field),step:s});
 }
 }
}
const approved=[],excluded=[];
const circuit = new Set([69,74,161,162,163,164,165,166,168,177,215,271,274,294,295,296,297,298,301,302,307,315,316,317,318,331,425,441,478,479]);
const trial = new Set([11,12,13,14,15,16,20,21,22,23,24,25]);
function rationale(x) {
 const {game,action,field,choice,review,text}=x;
 if(!text||!x.patch) return;
 if(game==='THER') {
   if(field!=='expectation'||!review.startsWith('Watch the '))return;
   trial.delete(action);
   return "Les deux formes sont identifiées par la surface, la couleur, la position du clic et le contour. Comparer les formes voisines, l’animation, le plateau stabilisé et les commandes disponibles reste un test.";
 }
 if(!choice.criterion.startsWith('circuit.'))return;
 const f=choice.facts;
 if(field==='expectation') {
   if(f.revelation) return "Le départ dégage la case de l’acteur. Vérifier son arrivée et la direction de l’ouverture distingue les orientations compatibles.";
   return "Le déplacement vérifie le départ et l’arrivée prévus. Chaque pièce doit rester en place, y compris sur les commandes qui nécessitent une pression continue.";
 }
 if(field==='result') {
   if(f.step.gateMotion)return "Les masques confirment le déplacement de la pièce contrôlée, la fermeture et l’occupation en tête de ligne. La position finale ne permet pas d’attribuer une trajectoire individuelle aux pièces identiques.";
   if(f.revelation)return "La forme de l’ouverture apparaît sur la case libérée. Son lien avec une commande reste à prouver.";
   if(f.effect.closed.length||f.effect.opened.length)return "Le masque de chaque passage modifié est vérifié indépendamment du déplacement. La disponibilité d’un passage est distincte d’une traversée.";
   if(f.effect.vacatedBodies.length)return "Les motifs du départ et de l’arrivée confirment la traction jusque dans la case quittée. Les autres appuis qui restent occupés sont localisés.";
   return "L’arrivée de la pièce contrôlée et l’immobilité de toutes les autres pièces sont vérifiées sur leurs cases. Les appuis conservés restent distincts de l’occupation par la pièce contrôlée.";
 }
 if(f.step.gateMotion && (circuit.has(action) || /line of|pulls the piece behind|should push/.test(review))) {
  circuit.delete(action);
  return "La pression et le déplacement induit par la fermeture sont deux prédictions distinctes. La longueur de la ligne, son extrémité et l’éventuelle nouvelle ouverture proviennent du plan.";
 }
 if(f.step.after.actor===f.goal) {
  circuit.delete(action);
  return "L’accès à la sortie en un geste est distingué de sa confirmation par le jeu. Les appuis nécessaires ou l’absence de nouveau changement des passages restent précisés.";
 }
 if(f.next&&f.stance&&!f.futurePiece&&!f.effect.bodies.length&&!f.effect.closed.length&&!f.effect.opened.length) {
  if(!circuit.has(action)&&![167,169,170].includes(action))return;
  circuit.delete(action);
  return "Le mouvement prépare la position du prochain appui. L’alignement, la case restant à parcourir et le moment de la pression sont distingués par la distance et l’axe. La suite est conditionnelle.";
 }
 if(f.futurePiece && f.stance && !f.effect.bodies.length && !f.effect.closed.length && !f.effect.opened.length) {
   if(!circuit.has(action)&&(!review.includes("would take")&&!review.includes("can then hold that control")&&!review.includes("The last result supports continuing the route")&&!review.includes("The previous check supports continuing this route")||/Later,|barrier|pressed|sets up the pull/i.test(review)))return;
   circuit.delete(action);
   return "Le déplacement rejoint ou prépare la position de traction. Le plan indique la pièce, la commande et l’arrivée projetée. Une route reprise repose sur un résultat antérieur.";
 }
 if(f.effect.bodies.length && review.includes('The measured pull'))return "La pièce suit la case libérée et prépare la route vers la sortie. La longueur de la route trouvée reste distincte du nombre de gestes à exécuter.";
 if(!f.next&&review.includes("along the planned route")&&f.segmentRemaining)return "Le chemin vers la sortie et le nombre de déplacements restant dans ce segment sont distingués du nombre de commandes du parcours projeté.";
 if(f.effect.opened.length||f.effect.closed.length) {
  if(!/presses the control|releases the control|releasing the control/.test(review)) return;
  return "Les commandes libérées ou maintenues conditionnent séparément chaque fermeture ou ouverture. La suite est celle de la route projetée.";
 }
}
for (const x of data) {
 const {game,action,field,text,review}=x;
 const justification=rationale(x);
 if(justification) approved.push({game,action,field,text,review,justification});
 else if(x.patch&&text) excluded.push([action,field,review])
}
console.log('approved',approved.length,'excluded',excluded.length,'missing',circuit,trial);
console.log(Object.fromEntries(Object.entries(Object.groupBy(approved,x=>[x.game,x.field])).map(([k,v])=>[k,v.length])))
if(circuit.size||trial.size)throw Error('missing obligations');
writeFileSync(process.argv[2],JSON.stringify(approved)+'\n');
