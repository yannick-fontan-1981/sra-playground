// Analyse hors agent. Les seuls retours du jeu sont les images et compteurs publics.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {game} from '../../../experiments/sic-g03-r04/arc3-v3/engine.mjs';
import './replay.mjs'; // Préfixes historiques et choix opposés en A25 et A59.

const read = file => JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'));
const {rows} = read('trace.json');
const baseline = read('sic.json');
const candidate = read('sic-integration.json');
assert.equal(candidate.sha, 'e482ed32cf2f697ee77f3921f04724985174ec9b');
for(const key of ['sourceDigest','initial','recovery','limits','reason','resets'])
  assert.deepEqual(candidate[key],baseline[key],key);
assert.equal(candidate.events.length,555);
assert.deepEqual(candidate.events,baseline.events.slice(0,555));
const {events, sha, resets, reason, initial} = baseline;
const digest = frame => createHash('sha256').update(JSON.stringify(frame)).digest('hex');
assert.equal(sha, 'c40905de9c99e4f48f1adf3064c3f7adc55366a6');
assert.deepEqual([events.length, resets, reason], [563, 0, 'level_active_time_budget']);
assert.deepEqual(events.slice(0,69).map(e => [e.level,e.action,e.frames,e.pixels,e.completed]), rows.slice(0,69));
assert.deepEqual([rows.length, rows[69], rows[70][0]], [104, [2,[12,3],1,237,1], 1]);

// Sur L1 et L2, les deux signes visibles apparaissent toujours ensemble.
function ouvert(frame) {
  const encre = (x,c) => frame.slice(50,59).flatMap(row => row.slice(x,x+11)).filter(v => v===c).length;
  const signes = [encre(17,7), encre(36,10)];
  const visible = signes[0]>0;
  assert.deepEqual(signes, visible ? [24,33] : [0,0]);
  return visible;
}
// Contour des deux touches biseautées, bord inférieur inclus (board.mjs).
function touche(x,y) {
  const dy = Math.min(Math.abs(y-54),Math.abs(y-55));
  return dy<=5 && [22,41].some(cx => Math.abs(x-cx)<=7-Math.max(0,dy-3));
}
// La vitesse survit à la remise à zéro. Seule son icône est exclue ici.
const plateau = image => image.map((row,y) => y<=6 ? row.slice(0,57) : row);
const g = game();
let avant = g.observe(), debutL2;
assert.equal(digest(avant.frame), initial);
const stats = [1,2].map(niveau => ({niveau, ouvertures:[], reponses:[], clicsFermes:[], remises:[], fermetures:[]}));
for (const [i,e] of events.entries()) {
  const a = i+1, [x,y] = e.action, s = stats[avant.level-1];
  const apres = g.step({id:6,data:{x,y}});
  const delta = apres.frame.reduce((n,row,j) => n+row.filter((v,k) => v!==avant.frame[j][k]).length,0);
  assert.deepEqual([avant.level,apres.frames.length,delta,apres.levelsCompleted,digest(apres.frame).slice(0,16)],
    [e.level,e.frames,e.pixels,e.completed,e.frame], 'A'+a);
  assert.deepEqual([apres.level,apres.levelsCompleted], a<34 ? [1,0] : [2,1]);
  if (a===34) debutL2 = plateau(apres.frame);
  if (a===70) assert.deepEqual([e.action,apres.frames.length,delta], [[12,3],1,0]);
  const actif = ouvert(avant.frame), suite = ouvert(apres.frame);
  if (!actif && suite) s.ouvertures.push(a);
  if (actif && !suite) s.fermetures.push(a);
  if (touche(x,y)) (actif ? s.reponses : s.clicsFermes).push(a);
  if (x<=6 && y<=6) {
    s.remises.push(a);
    assert.deepEqual(plateau(apres.frame), debutL2, 'Retour initial L2 en A'+a);
  }
  avant = apres;
}
const [l1,l2] = stats;
assert.deepEqual([l1.ouvertures,l1.reponses], [[25],[31,34]]);
assert.deepEqual([l2.ouvertures.length,l2.ouvertures.slice(0,2),l2.reponses], [19,[123,135],[]]);
assert.deepEqual([l2.remises.length,l2.remises[0],l2.fermetures[0]], [66,78,131]);
assert.ok(l2.fermetures.every(a => l2.remises.includes(a)));
assert.deepEqual(events.slice(111,123).filter((e,i) => [0,1,6,11].includes(i)).map(e => [e.action,e.pixels]),
  [[[12,36],161],[[24,53],0],[[24,53],0],[[12,36],459]]);
assert.ok([113,118].every(a => l2.clicsFermes.includes(a)));
for (const run of [baseline,candidate]) {
  const at = indices => indices.filter(a => a<=run.events.length);
  const windows = at(l2.ouvertures).map((start,i) => [start,l2.fermetures[i]]);
  assert.ok(windows.every(([start,end]) => start<end && end<=run.events.length));
  const chances = windows.reduce((n,[start,end]) => n + end-start,0);
  assert.deepEqual([windows.length,chances], run===baseline?[19,42]:[18,41]);
  console.log(JSON.stringify({sha:run.sha,actions:run.events.length,reason,level2:{
    windows, chances, responses:at(l2.reponses), lockedClicks:at(l2.clicsFermes).length, resetClicks:at(l2.remises).length
  }},null,2));
}
