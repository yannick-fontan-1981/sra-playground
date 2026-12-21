import { version } from './an96-versions.mjs';
const phase = process.argv[3] ?? 'AN96c';
version(phase);
const r = (await import('./' + phase + '.json', { with: { type: 'json' } })).default;
const matched = version(phase).matched,
  label = version(phase).baseline ?? 'AN56',
  investigating = !!r.agenda?.investigations,
  meaning = r.agenda?.meaning,
  other = ['AN216', 'AN216b'].includes(phase)
    ? 'Rôles sans arbitrage'
    : phase === 'AN204'
      ? 'Graphe sans arbitrage'
      : phase === 'AN192'
        ? 'Perception seule'
        : meaning
          ? 'Investigations locales'
          : investigating
            ? 'Trajet court'
            : r.agenda
              ? 'Priorité neutre'
              : matched
                ? 'Sans classement'
                : 'Simple';
import { writeFileSync } from 'node:fs';
const { summary: s, active, base, observe, capabilities } = r;
const esc = (v) =>
  String(v ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
const delta = (n) => (n > 0 ? '+' + n : '' + n);
const row = (xs, kind = '') =>
  '<tr class="' + kind + '">' + xs.map((x) => '<td>' + esc(x) + '</td>').join('') + '</tr>';
const table = (titles, items) =>
  '<table><thead><tr>' +
  titles
    .split('|')
    .map((t) => '<th>' + t + '</th>')
    .join('') +
  '</tr></thead><tbody>' +
  items.join('') +
  '</tbody></table>';
const pairs = ['AN192', 'AN204', 'AN216', 'AN216b'].includes(phase)
  ? (await import('./' + phase + '-pairs.json', { with: { type: 'json' } })).default
  : null;
const paths = pairs?.tree.paths
  .toSorted((a, b) => a.name.localeCompare(b.name))
  .map((p) => {
    const [family, id, shared, mode, context] = p.name.split('/');
    return row(
      [
        { compare: 'Comparer', compose: 'Composer', transform: 'Transformer', expect: 'Anticiper' }[family],
        id,
        shared === 'alone' ? 'Isolé' : shared,
        mode ? (mode === 'point' ? 'Clic' : 'Touche') : 'Tous',
        { start: 'Début', still: 'Inerte', change: 'Changement' }[context] ?? 'Tous',
        p.games,
        p.aligned,
        p.wrong,
        p.abstain,
        p.positive,
      ],
      p.aligned > p.positive ? 'marked' : '',
    );
  });
const world = pairs?.semantic
  ? (await import('./an204-view.mjs')).worldView(
      pairs.semantic,
      esc,
      (await import('./' + phase + '-replay.json', { with: { type: 'json' } })).default,
    )
  : '';
const roles = pairs?.roles ? (await import('./an216-view.mjs')).rolesView(pairs, esc) : '';
const games = r.games
  .toSorted((a, b) => b.delta - a.delta || a.code.localeCompare(b.code))
  .map((g) =>
    row(
      [
        g.code,
        g.target,
        g.base,
        g.local,
        g.won,
        delta(g.delta),
        g.firstDifference
          ? 'L' + g.firstDifference.level + ' · n° ' + g.firstDifference.step + ' · ' + g.firstDifference.to
          : '',
        g.operations.length,
        ...(roles
          ? ((x) => [x.tests, x.interventions, x.informative, x.indicators, x.occupied, x.condition])(
              pairs.roles.games['active/' + g.code],
            )
          : []),
        ...(meaning
          ? ((g) => [g.open, g.direct, g.proposals, g.swaps, g.complex])(
              meaning.panel.find((x) => x.arm === 'active' && x.code === g.code),
            )
          : []),
      ],
      g.delta ? 'marked' : '',
    ),
  );
const caps = capabilities
  .toSorted((a, b) => b.before + b.feedback - (a.before + a.feedback))
  .map((x) =>
    row(
      [x.id, x.name, x.routed, x.forecastOrReview, x.feedback, x.games, x.divergences, x.victoriousLevels],
      x.games ? 'marked' : '',
    ),
  );
const routeSummary = (x) => {
  const chain = r.agenda.investigations.trajectories['active/' + x.code + '/' + x.level] ?? [];
  if (!chain.length) return '';
  const [first] = chain;
  const contacts = chain
    .filter((t) => t.admitted && t.phase !== 'approach')
    .map(
      (t) =>
        'n° ' +
        t.step +
        ' ' +
        ({
          credit: 'crédit',
          arrival: 'arrivée',
          'remote-change': 'changement distant',
          blocked: 'bloqué',
          unknown: 'incertain',
          relocated: 'déplacement inattendu',
        }[t.response] ?? t.response),
    );
  return (
    'n° ' +
    first.step +
    ' · ' +
    first.legs +
    ' étape(s) en ' +
    first.cost +
    ' gestes prévus · ' +
    (contacts.join(', ') || 'aucun contact tenté')
  );
};
const levels = r.levels.map((x) =>
  row(
    [
      x.code,
      x.level,
      x.base ? 'Gagné' : x.baseActions == null ? '—' : 'Arrêt',
      x.localWon ? 'Gagné' : x.localActions == null ? '—' : 'Arrêt',
      { won: 'Gagné', stopped: 'Arrêt', unreached: '—' }[x.status],
      x.actions,
      ...(investigating ? [routeSummary(x)] : []),
      x.localDifference?.to,
      x.programs.join(' · '),
      x.operations.join(' '),
    ],
    x.base !== (x.status === 'won') ? 'marked' : '',
  ),
);
writeFileSync(
  process.argv[2],
  `<!doctype html><html lang=fr><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>${phase} · GSA autonome</title>
<style>*{box-sizing:border-box}body{background:#f6f6f1;color:#102f38;font:16px/1.5 system-ui;margin:0 auto;padding:3vw;max-width:1350px}h1{font-size:clamp(28px,4vw,56px);margin:6px 0;letter-spacing:-.045em}header{border-top:5px solid #128374;padding-top:16px}b{color:#116352}small,label{font-size:14px}nav,article{display:flex;flex-wrap:wrap;gap:12px;align-items:center}article>div{background:#123d46;color:white;padding:14px 22px;flex:1;min-width:170px}strong{font-size:32px;display:block}button,input{font:inherit;padding:7px 12px;border:1px solid #c2ccc5;border-radius:4px;background:white}button{cursor:pointer}button[aria-pressed=true]{background:#116352;color:white}section{overflow:auto;max-height:57vh;background:white}table{border-collapse:collapse;width:100%;font-size:14px;font-variant-numeric:tabular-nums}td,th{padding:10px;text-align:left;border-bottom:1px solid #e1e6e5}th{background:#dce9e6;position:sticky;top:0}tr.marked{background:#eaf7ee}tr:hover{background:#f4edcb}p{max-width:94ch}a{color:#116352}footer{margin-top:22px}</style>
<header>GSA &nbsp; / &nbsp; ${['AN216', 'AN216b'].includes(phase) ? 'AN205' : phase === 'AN204' ? 'AN193' : phase === 'AN192' ? 'AN169' : meaning ? 'AN145' : investigating ? 'AN121' : r.agenda ? 'AN97' : 'AN57'}–${phase.slice(2)} &nbsp; / &nbsp; 137 jeux · sans décision de SIC</header>
<h1>${s.won} niveaux gagnés sur 923</h1>
<article><div>${label} rejoué<strong>${base.summary.won}</strong></div><div>${other}<strong>${observe.summary.won}</strong></div><div>${phase} actif<strong>${active.summary.won}</strong></div><div>Capacités appelées<strong>${s.executed} / 443</strong></div></article>
<p><b>${s.added} gains et ${s.lost} pertes face à ${label}.</b> Les parties commencent au premier niveau. ${s.stopped} arrêts et ${s.unreached} niveaux non atteints. ${['AN216', 'AN216b'].includes(phase) ? 'Les trois variantes conservent la sémantique AN204. Seule la dernière peut remplacer un clic exploratoire pour départager des rôles.' : phase === 'AN204' ? 'Le graphe sans arbitrage produit les mêmes commandes qu’AN192. La version active classe les sondes avec les attentes sémantiques.' : phase === 'AN192' ? 'Les deux variantes conservent le transfert AN168b et la perception élargie. Seule la variante active utilise les votes de l’arbre pour choisir les sondes et les détours.' : meaning ? 'Les deux variantes examinent les composantes inexpliquées et les trajets complexes. Seule la version active tient compte des résultats des autres familles pour choisir les sondes de rôle.' : investigating ? 'Les deux variantes examinent les mêmes types de relations. La variante active privilégie en début de niveau un contact intermédiaire accessible avant la cible.' : r.agenda ? 'Le témoin neutre conserve la procédure fondée sur un exemple. La variante active donne priorité aux questions déclenchées parmi les gestes admissibles.' : matched ? 'Le témoin sans classement prend le premier plan admissible. Il dispose des mêmes générateurs et des mêmes critères de faisabilité.' : 'La variante simple combine les mêmes lecteurs et des choix simplifiés.'}</p>
${r.agenda ? '<p><b>' + r.agenda.total.withTrigger + ' décisions avec une attente sur ' + r.agenda.total.examined + '</b> · ' + r.agenda.total.withBinding + ' avec une commande associée · ' + r.agenda.total.withChoice + ' avec une commande choisie compatible.</p>' : ''}
${r.agenda ? '<p>La marque partagée C01 est très fréquente. En l’excluant du décompte, <b>' + r.agenda.total.beyondMark + ' décisions</b> ont encore au moins une autre attente. ' + (investigating ? 'Premières divergences de commandes sur préfixes identiques · ' : 'Le classement modifie ') + r.agenda.total.priorityChanges + (investigating ? ' niveaux.</p>' : ' choix face à la préférence neutre sur les mêmes observations.</p>') : ''}
${investigating ? '<p>Une règle peut avoir plusieurs témoins dans la même décision. Un appui porte sur le test observable associé, parfois indirect. Une victoire exige le crédit du niveau.</p>' : ''}
${meaning ? '<p><b>' + meaning.totals.active.proposals + ' choix de sondes de rôle</b> · ' + meaning.totals.active.swaps + ' écarts de classement avec le transfert AN168b, avant arbitrage final. Les premières divergences sont mesurées séparément. Les observations à expliquer comptent les composantes à chaque tour, avec répétitions.</p>' : ''}
${pairs ? '<details><summary>Effet propre ' + (pairs.roles ? 'des essais de rôles' : pairs.semantic ? 'du graphe sémantique' : 'de l’arbre') + ' · ' + pairs.stats.changed + ' premières divergences sur ' + pairs.stats.paired + ' niveaux comparables</summary>' + pairs.pairs.map((x) => '<p><b>' + esc(x.k) + '</b> · geste ' + x.step + ' · ' + esc(x.local) + ' → ' + esc(x.projected) + (x.kind === 'detour' ? ' · détour proposé au geste ' + x.proposal + ' · intervalle maximal prévu ' + x.vote.span.join(' → ') : ' · sonde de rôle') + ' · ' + x.won.map((v) => (v ? 'gagné' : 'arrêt')).join(' → ') + '</p>').join('') + '</details>' : ''}
${roles}
${world}
<nav><button>137 jeux</button><button>923 niveaux</button><button>443 capacités</button>${r.agenda ? '<button>28 cohérences</button>' : ''}${paths ? '<button>Analogies de méthodes</button>' : ''}<input placeholder="Rechercher" aria-label="Filtrer"><label><input type=checkbox> <span></span></label></nav>
<p id=hint></p>
<section>${table('Jeu|Total|' + label + '|' + other + '|Actif|Écart|Première divergence avec ' + label + '|Capacités' + (roles ? '|Tests de rôles|Remplacements|Avec réaction classée|Indicateurs possibles|Occupations possibles|Réponses conditionnelles' : '') + (meaning ? '|Observations à expliquer|Sondes compatibles|Choix de rôle|Écarts avant arbitrage|Gestes sur trajets complexes' : ''), games)}</section>
<section hidden>${table('Jeu|Niveau|' + label + '|' + other + '|Actif|Actions|' + (investigating ? 'Trajet envisagé et retours|' : '') + 'Première divergence avec le témoin|Procédures|Appels distincts', levels)}</section>
<section hidden>${table('ID|Capacité|Calcul et arbitrage|Prévision et examen|Après action|Jeux|Divergences associées|Niveaux gagnés associés', caps)}</section>
${
  r.agenda
    ? '<section hidden>' +
      table(
        'Règle|Attente|Essai|Jeux|Déclenchée|Commande disponible|Commande compatible choisie|Principale|Remplacements' +
          (investigating
            ? '|Instances|Examinées|Appuis|Objections|Indéterminées|Suivis|Sans commande|Passives avec verdict'
            : ''),
        r.agenda.coverage.map((x) =>
          row(
            [
              x.id,
              x.attente,
              x.essai,
              x.games,
              x.trigger,
              x.available,
              x.compatibleChoice,
              x.primary,
              x.changed,
              ...(investigating
                ? [x.grounded, x.sampled, x.support, x.against, x.unknown, x.follow, x.missing, x.passive]
                : []),
            ],
            x.trigger ? 'marked' : '',
          ),
        ),
      ) +
      '</section>'
    : ''
}
${paths ? '<section hidden>' + table('Relation|Règle|Même objet|Geste|Après|Jeux|Accords|Erreurs|Indéterminés|Accords si appui systématique', paths) + '</section>' : ''}
<footer><small>Version <a href="https://github.com/yannick-fontan-1981/sra-playground/commit/${r.source}">${r.source.slice(0, 10)}</a> · <a href="https://github.com/yannick-fontan-1981/sra-playground/actions/runs/${version(phase).run}">Campagne GitHub</a></small></footer>
<script>
const picker=document.getElementById('branch');
if(picker)picker.onchange=()=>{for(const a of document.querySelectorAll('[data-schema]'))a.hidden=a.dataset.schema!==picker.value};
const tabs=[...document.querySelectorAll('button')],sections=[...document.querySelectorAll('section')],[q,check]=document.querySelectorAll('input');let index=0;
function filter(){for(const tr of sections[index].querySelectorAll('tbody tr'))tr.hidden=check.checked&&!tr.className||!tr.textContent.toLowerCase().includes(q.value.toLowerCase())}
function show(i){index=i;tabs.forEach((t,j)=>{sections[j].hidden=i!==j;t.setAttribute('aria-pressed',i===j)});q.value='';check.checked=false;document.querySelector('span').textContent=i===4?'Mieux que l’appui systématique':i===3?'Déclenchées':i===2?'Appelées en partie':'Résultat différent';document.querySelector('#hint').textContent=['Les écarts sont calculés face à ${label}. Le vert signale un changement du nombre de victoires.','Le tiret indique un niveau non atteint. Les programmes sont ceux consignés avant action.','Chaque appel est compté à sa phase. Une capacité présente au moment d’une divergence ou sur un niveau gagné peut être sans influence sur son résultat.','Les règles C01 à C28 et les capacités du catalogue ont des identifiants distincts. Une commande compatible ne prouve pas que son effet attendu se réalise.','Chaque ligne représente une branche utilisée après exclusion de la famille courante. Les accords prédisent le verdict du test associé à la règle.'][i];filter()}
tabs.forEach((b,i)=>b.onclick=()=>show(i));q.oninput=check.onchange=filter;show(0)</script></html>`,
);
