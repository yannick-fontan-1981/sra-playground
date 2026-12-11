// Human controls only. No solver, evaluator, hidden readout or replay of old frames.
import { campaign } from './tableaux.mjs';
import { start, observe, act, palette } from './game.mjs';

const select = query => document.querySelector(query);
const canvas = select('canvas');
const context = canvas.getContext('2d', { alpha: false });
const titles = [
  'Première lumière', 'Reflets', 'Traversée',
  'Contre-jour', 'Lueur fragile', 'Dernier éclat',
];
const lessons = [
  ['Étalonne le lecteur', 'Appuie sur le carré turquoise. Un seul cadre bleu montre deux copies du même signe.',
    'Suis le fil jusqu’au signe du haut. Un cadre bleu donne deux copies de la même empreinte.'],
  ['Compare les formes', 'Le fil a bougé. Suis-le, puis appuie sur le carré du centre pour vérifier le second signe.',
    'Regarde les deux copies dans le cadre bleu. Ce sont les deux empreintes d’une seule lecture.'],
  ['Assemble les signes', 'Choisis en bas la tuile qui reproduit le duo visible en haut.',
    'Prends le signe de gauche en premier, puis celui de droite. Le cadre bleu ne montre que ta dernière lecture.'],
  ['Repère la première source', 'Deux nouveaux signes sont cachés. Mémorise le côté relié aux deux fils, puis appuie sur la fourche.',
    'La fourche lit le signe relié, puis sépare les fils. La lecture concerne le branchement d’avant le clic.'],
  ['Cherche ce qui manque', 'Le cadre bleu montre deux copies du premier signe. Suis le fil du côté encore inconnu.',
    'Si les deux copies sont nettes et identiques, cherche le côté manquant. La fourche peut resservir. Si les copies sont rayées ou se contredisent, essaie l’autre poussoir. Deux cadres séparés donnent chacun un signe.'],
  ['Choisis ta tuile', 'Le cadre bleu a remplacé la première lecture. Assemble les deux signes de mémoire, de gauche à droite.',
    'Pour deux lectures simples, pense au côté de chaque signe avant le clic. Une vue panoramique se lit directement de gauche à droite.'],
];
const keys = new Map([
  [' ', [31, 30]], ['1', [16, 30]], ['2', [46, 30]],
  ['q', [8, 55]], ['s', [24, 55]], ['d', [40, 55]], ['f', [56, 55]],
]);

// Only the unlocked boards and the selected board survive a reload.
const saveKey = 'prismes-human-v1';
const last = campaign.length - 1;
let current = 0, cleared = 0, game, packet;
try {
  const saved = JSON.parse(localStorage.getItem(saveKey));
  if (Number.isInteger(saved?.cleared) && saved.cleared >= 0 && saved.cleared <= campaign.length)
    cleared = saved.cleared;
  if (Number.isInteger(saved?.current) && saved.current >= 0 && saved.current <= Math.min(last, cleared))
    current = saved.current;
} catch { /* Storage is optional. */ }

const tabs = campaign.map((_, i) => {
  const tab = document.createElement('button');
  tab.type = 'button';
  tab.textContent = String(i + 1);
  tab.setAttribute('aria-label', 'Tableau ' + (i + 1) + ' · ' + titles[i]);
  tab.addEventListener('click', () => { if (current !== i) openBoard(i); });
  select('nav').append(tab);
  return tab;
});

function saveProgress() {
  tabs.forEach((tab, i) => {
    tab.disabled = i > cleared;
    if (i === current) tab.setAttribute('aria-current', 'step');
    else tab.removeAttribute('aria-current');
  });
  try { localStorage.setItem(saveKey, JSON.stringify({ current, cleared })); }
  catch { /* Continue in memory in private browsing. */ }
}

function openBoard(i) {
  current = i;
  // A mouse click on the previous board must not steal the next Space press.
  if (document.activeElement?.tagName === 'BUTTON') document.activeElement.blur();
  game = start(campaign[current]);
  select('#number').textContent = 'Tableau ' + String(current + 1).padStart(2, '0') + ' / ' + campaign.length;
  select('#name').textContent = titles[current];
  saveProgress();
  render();
}

function render() {
  packet = observe(game);
  const { frame, stepIndex, state } = packet;
  frame.forEach((row, y) => row.forEach((pixel, x) => {
    context.fillStyle = palette[pixel];
    context.fillRect(x, y, 1, 1);
  }));
  const active = state === 'NOT_FINISHED';
  const won = state === 'WIN';
  canvas.classList.toggle('active', active);
  select('.guide').classList.toggle('win', won);
  select('#budget').textContent = stepIndex + ' / 6 gestes';
  select('details').open = false;
  select('#controls').hidden = !active;
  select('#next').hidden = active;
  if (active) {
    const [title, instruction, hint] = lessons[stepIndex];
    select('#prompt').textContent = title;
    // Fade the tutorial without revealing a configuration or the result of a read.
    select('#tip').hidden = current > 1;
    select('#tip').textContent = current === 0 ? instruction : 'À toi de jouer. Les indices restent disponibles.';
    select('#hint').textContent = current === 0 || stepIndex === 0 || stepIndex >= 4 ? hint : instruction + ' ' + hint;
    select('#calibration').hidden = stepIndex >= 2;
    select('#scanners').hidden = stepIndex < 3;
    select('#tiles').hidden = stepIndex < 2;
    return;
  }
  select('#tip').hidden = false;
  if (won) {
    cleared = Math.max(cleared, current + 1);
    saveProgress();
    select('#prompt').textContent = current === last ? 'Les six tableaux sont résolus !' : 'Les deux signes concordent !';
    select('#tip').textContent = current === last
      ? 'Choisis un tableau en haut pour rejouer.'
      : 'Tu peux maintenant passer au tableau suivant.';
    if (current === 1)
      select('#tip').textContent = 'La fourche donne le même signe que dans le premier tableau, mais elle le lit de l’autre côté. Voilà pourquoi le bon geste change.';
    if (current === 4)
      select('#tip').textContent = 'Les rayures ne donnent aucun signe. Deux cadres séparés permettent de retrouver la paire.';
    if (current === last)
      select('#tip').textContent = 'Deux copies différentes dans un même cadre signalent une erreur. Tu peux rejouer le tableau de ton choix.';
    select('#next').textContent = current === last ? 'Revenir au premier tableau' : 'Tableau suivant';
  } else {
    select('#prompt').textContent = 'Fin de l’essai';
    select('#tip').textContent = stepIndex <= 3
      ? 'Commence par les deux lectures du centre, puis reproduis les signes visibles.'
      : 'Repars du début. Repère le côté relié avant de toucher la fourche.';
    select('#next').textContent = 'Nouvel essai';
  }
}

function press(x, y) {
  if (packet.state !== 'NOT_FINISHED') return;
  game = act(game, { id: 6, data: { x, y } });
  render();
}

canvas.addEventListener('click', event => {
  const rect = canvas.getBoundingClientRect();
  const x = Math.floor((event.clientX - rect.left) * canvas.width / rect.width);
  const y = Math.floor((event.clientY - rect.top) * canvas.height / rect.height);
  if (x >= 0 && x < canvas.width && y >= 0 && y < canvas.height) press(x, y);
});
for (const button of document.querySelectorAll('[data-key]'))
  button.addEventListener('click', () => press(...keys.get(button.dataset.key)));

document.addEventListener('keydown', event => {
  if (event.altKey || event.metaKey || event.ctrlKey || packet.state !== 'NOT_FINISHED') return;
  if (event.key === ' ' && event.target.closest('button,summary')) return;
  const key = /^Digit[12]$/.test(event.code) ? event.code.slice(-1) : event.key.toLowerCase();
  if (!keys.has(key)) return;
  const button = select('[data-key="' + key + '"]');
  if (button.closest('[hidden]')) return;
  event.preventDefault();
  if (!event.repeat) button.click();
});
select('#restart').addEventListener('click', () => openBoard(current));
select('#next').addEventListener('click', () => {
  const next = packet.state === 'WIN' ? (current + 1) % campaign.length : current;
  openBoard(next);
});
openBoard(current);
