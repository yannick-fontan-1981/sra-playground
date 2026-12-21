import { readFileSync, writeFileSync } from 'node:fs';
import report from './A11.json' with { type: 'json' };
const [columns, ...lines] = readFileSync(new URL('./A11-divergences.csv', import.meta.url), 'utf8')
  .trim()
  .split(/\r?\n/);
const index = new Map(report.levels.map((l) => [l.code + '-' + l.level, l]));
for (const line of lines) {
  const parts = line.split(',');
  const x = Object.fromEntries(columns.split(',').map((k, i) => [k, parts[i]]));
  index.get(x.game + '-' + x.level).comparison = x;
}
function render() {
  const data = JSON.parse(document.querySelector('#data').textContent);
  const { summary: s, games, levels } = data;
  const $ = (id) => document.getElementById(id);
  const number = (x) => x.toLocaleString('fr-FR');
  const methodNames = {
    'role-test': 'test de commande',
    'role-plan': 'plan par rôles',
    'coupling-probe': 'test de couplage',
    rendezvous: 'rapprochement',
    focus: 'changement de pièce',
    invariant: 'symétrie',
    period: 'périodicité',
    coverage: 'couverture',
    bijection: 'correspondance',
    ports: 'connexions',
    conservation: 'transfert',
    separate: 'discrimination de lois',
    conditional: 'décision conditionnelle',
    permutation: 'permutation',
    'identify-cycle': 'induction de cycle',
    frontier: 'exploration',
    repeat: 'répétition',
    contrast: 'contraste',
    'ordered-select': 'sélection ordonnée',
    'ordered-place': 'placement ordonné',
    'safe-prefix': 'trajet fléché',
  };
  const label = (k) =>
    methodNames[k] ??
    {
      confirmed: 'confirmé',
      credit: 'victoire',
      refuted: 'réfuté',
      still: 'inchangé',
      change: 'changement',
      rays: 'trajet dirigé',
      offset: 'saut',
    }[k] ??
    k;
  const totals = [
    ['Gagnés', s.won],
    ['Arrêts', s.stopped],
    ['Non atteints', s.unreached],
    ['Gains sur le pilote initial', s.added],
    ['Jeux terminés', data.third.active.summary.complete],
  ];
  $('metrics').innerHTML = totals
    .map(([k, v]) => '<div><strong>' + number(v) + '</strong>' + k + '</div>')
    .join('');
  const groups = new Map(games.map((g) => [g.code, levels.filter((l) => l.code === g.code)]));
  function summarize(o) {
    return (
      Object.entries(o ?? {})
        .map(([k, n]) => label(k) + ' × ' + n)
        .join(' · ') || '—'
    );
  }
  const status = { won: 'Gagné', stopped: 'Arrêt du parcours', unreached: 'Non atteint' };
  function compare(x) {
    if (!x) return '—';
    if (x.kind === 'same') return 'Même suite';
    if (x.kind === 'different')
      return (
        'Geste ' +
        (Number(x.commonActions) + 1) +
        ' · ' +
        x.autonomousLength +
        ' gestes contre ' +
        x.mixedLength
      );
    return 'Départs non comparables';
  }
  function draw() {
    const visible = games
      .filter(
        (g) =>
          g.code.includes($('code').value.trim().toUpperCase()) &&
          {
            all: true,
            gains: g.c > g.base,
            blocked: g.c < g.target,
            alt: groups.get(g.code).some((l) => l.status === 'won' && l.comparison?.kind === 'different'),
            teacher: g.teacher > g.c,
            won: g.c === g.target,
          }[$('filter').value],
      )
      .sort((a, b) => b.c - a.c || a.code.localeCompare(b.code));
    $('count').textContent = visible.length + ' jeux';
    $('table').innerHTML = visible
      .map(
        (g) =>
          '<details><summary><strong>' +
          g.code +
          '</strong><span>' +
          groups
            .get(g.code)
            .map(
              (l) => '<i title="L' + l.level + ' · ' + status[l.status] + '" class="' + l.status + '"></i>',
            )
            .join('') +
          '</span><span>' +
          g.base +
          '</span><span>' +
          g.a +
          '</span><span>' +
          g.b +
          '</span><b>' +
          g.c +
          '/' +
          g.target +
          '</b><span>' +
          g.teacher +
          '</span></summary><div class="scroll"><table><thead><tr><th>Niveau</th><th>GSA</th><th>Gestes</th><th>Méthodes utilisées</th><th>Retours</th><th>Écart avec le mixte</th><th>Dernière famille de référence¹</th></tr></thead><tbody>' +
          groups
            .get(g.code)
            .map(
              (l) =>
                '<tr><td>L' +
                l.level +
                '</td><td>' +
                status[l.status] +
                '</td><td>' +
                (l.actions ?? '—') +
                '</td><td>' +
                summarize(l.methods) +
                '</td><td>' +
                summarize(l.outcomes) +
                '</td><td>' +
                compare(l.comparison) +
                '</td><td>' +
                (l.referenceOwner ?? '—') +
                '</td></tr>',
            )
            .join('') +
          '</tbody></table></div></details>',
      )
      .join('');
  }
  $('code').oninput = draw;
  $('filter').onchange = draw;
  draw();
}
const html = `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>GSA autonome · A11</title>
<style>
*{box-sizing:border-box}body{font:15px/1.5 system-ui,sans-serif;color:#122e35;background:#f6f8f7;max-width:1140px;margin:auto;padding:4vw 3vw}h1{font-size:clamp(26px,4vw,46px);letter-spacing:-1.6px;line-height:1.05;margin:12px 0}small,.head{letter-spacing:.09em;text-transform:uppercase;font-weight:700;font-size:12px;color:#49636b}p{max-width:88ch}#metrics,.tools{display:flex;gap:10px;flex-wrap:wrap;margin:24px 0;align-items:center}#metrics div{background:white;padding:14px 18px;border-radius:8px;flex:auto}#metrics strong{display:block;font-size:30px}#metrics div:first-child{background:#0a625a;color:white}i{display:inline-block;width:11px;height:16px;border-radius:2px;margin-right:2px;vertical-align:middle}.won{background:#128073}.stopped{background:#d77929}.unreached{background:#d5dfe1}input,select{font:inherit;padding:9px 12px;border:1px solid #bacccd;border-radius:6px;background:white;color:inherit}summary,.head{display:grid;grid-template-columns:1fr 3fr repeat(5,1fr);align-items:center;gap:6px;padding:12px 14px}summary{cursor:pointer}summary:hover,details[open]{background:#eaf4f2}details{background:white;border-top:1px solid #d9e6e6}summary strong:before{content:'＋ ';color:#128073}details[open] summary strong:before{content:'− '}.scroll{overflow:auto}table{font-size:13px;border-collapse:collapse;width:100%;text-align:left}td,th{padding:8px;border-top:1px solid #cee1dd}td{vertical-align:top}#count{margin-left:auto}.list{min-width:700px}.head{background:#e0ebe8}a{color:#0a625a}
</style><small>ARC 3　/　GSA　/　A11　·　${report.third.source.slice(0, 9)}</small>
<h1>Autonomie sur les 923 niveaux</h1>
<p>Chaque partie commence au niveau 1. Un arrêt bloque l’accès à la suite du jeu. Cliquez sur une ligne pour examiner les méthodes et les gestes niveau par niveau.</p>
<section id="metrics"></section><p><i class="won"></i> Gagné　 <i class="stopped"></i> Arrêt　 <i class="unreached"></i> Non atteint</p>
<div class="tools"><input type="search" placeholder="Code du jeu" aria-label="Code du jeu" id="code"><select aria-label="Filtre" id="filter"><option value="all">Tous les jeux</option><option value="gains">Progrès du pilote autonome</option><option value="blocked">Parcours incomplets</option><option value="alt">Victoires par un autre parcours</option><option value="teacher">Écart avec la référence mixte</option><option value="won">Jeux terminés</option></select><b id="count"></b></div>
<div class="scroll"><div class="list"><div class="head"><span>Jeu</span><span>Niveaux · GSA C</span><span>Initial</span><span>GSA A</span><span>GSA B</span><span>GSA C</span><span>Mixte</span></div><div id="table"></div></div></div>
<p>Initial, A, B et C indiquent les victoires sans plan SIC. A ajoute la géométrie, B les contraintes et les rôles, C les choix conditionnels et les permutations. La référence mixte I16b inclut SIC.</p>
<p>¹ Le dernier décideur est renseigné pour les victoires de la référence absentes du pilote initial. Une méthode présente sur un parcours n’est pas nécessairement la cause de sa réussite.</p>
<script id="data" type="application/json">${JSON.stringify(report).replaceAll('<', '\\u003c')}</script><script>(${render.toString()})()</script></html>`;
writeFileSync(process.argv[2], html);
