// Native receipts only. Each panel separates observations from possible functions.
export function rolesView({ roles, pairs }, esc) {
  const a = roles.totals.active;
  const labels = {
    local: 'Changement du masque touché',
    remote: 'Changement ailleurs',
    linked: 'Partenaire modifié, témoin stable',
    quiet: 'Geste sans effet immédiat',
    unknown: 'Retour indéterminé',
    indicator: 'Indicateur possible',
    occupation: 'Occupation possible',
    condition: 'Réponse différente selon le contexte',
  };
  const interpretations = {
    local:
      'Une manipulation directe est plausible. Une animation de sélection pourrait aussi expliquer ce changement.',
    remote:
      'Une commande à distance est possible. Le lien causal reste à tester en répétant le geste et en comparant une autre action.',
    linked:
      'Le geste prédit une région précise. Un second membre de même forme et de même couleur sert de témoin.',
    quiet:
      'Un indicateur et une décoration peuvent tous deux rester inertes. Une action différente peut les départager.',
    indicator:
      'Après un clic inerte, une autre commande a été suivie d’un changement à ce même emplacement. Un effet retardé reste possible.',
    occupation:
      'Une forme disparue réapparaît sur le site attendu. Cette observation laisse la fonction de destination à vérifier.',
    condition:
      'Un clic auparavant inerte a produit une réaction au même emplacement après une modification de la scène.',
  };
  const state = (v) => esc(labels[v] ?? 'Sans test comparable');
  return `<div id="mind216"><style>
#mind216{margin:1.5rem 0;padding:1.25rem;background:#fff;border-left:5px solid #116352}
#mind216 h2{margin:0 0 .7rem}#mind216 details{padding:.45rem 0;border-top:1px solid #dfebe7}
#mind216 summary{cursor:pointer;font-weight:600}#mind216 details div{max-height:220px;overflow:auto;font-size:14px}
#mind216 details p{margin:.2em 0}#mind216 em{color:#7d4815}
</style><h2>Quel rôle peut jouer cet élément ?</h2>
<p>Sur <b>${a.tests}</b> tests de composantes, <b>${a.interventions}</b> remplacements de gestes exploratoires ont été décidés par le nouveau mécanisme. Les autres gestes proviennent des procédures déjà en place.</p>
<p><b>Prévision des quatre réponses</b> · score de Brier sur ${a.scored} retours exploitables, plus bas = meilleur. Historique global ${(a.uninformedLoss / a.scored).toFixed(3)} · classe visuelle ${(a.unconditionalLoss / a.scored).toFixed(3)} · classe et contexte ${(a.contextLoss / a.scored).toFixed(3)}. Estimation hiérarchique hors pilote ${(a.pooledLoss / a.scored).toFixed(3)}. Chaque prévision utilise uniquement les retours passés du même jeu.</p>
<details open><summary>Premières divergences · ${pairs.length} niveaux</summary>
<div>${pairs.map((x) => '<p><b>' + esc(x.k) + '</b> · ' + x.step + 'ᵉ geste · ' + esc(x.local) + ' → ' + esc(x.projected) + ' · ' + state(x.previous) + ' → ' + state(x.response) + ' · ' + x.won.map((w) => (w ? 'gagné' : 'arrêt')).join(' → ') + '</p>').join('')}</div></details>
${Object.entries(interpretations)
  .map(([id, text]) => {
    const examples = Object.entries(roles.examples[id] ?? {}),
      n = { indicator: a.indicators, occupation: a.occupied, condition: a.condition }[id] ?? a[id];
    return (
      '<details><summary>' +
      state(id) +
      ' · ' +
      n +
      '</summary><p>' +
      text +
      '</p><div>' +
      examples
        .map(
          ([code, x]) =>
            '<p><b>' +
            esc(code) +
            ' L' +
            x.level +
            '</b> · ' +
            esc(x.ticket) +
            ' · ' +
            esc(x.cmd) +
            (x.subject ? ' · ' + esc(x.subject) : '') +
            (x.probe ? ' · premier geste ' + esc(x.probe) + ' · délai ' + x.delay : '') +
            (x.from ? ' · ' + esc(x.from) + ' → ' + esc(x.to) : '') +
            '</p>',
        )
        .join('') +
      '</div></details>'
    );
  })
  .join('')}
<small>Premier exemple par jeu et par résultat. Les ${a.unknown} retours indéterminés restent ouverts. Les rôles sont des hypothèses situées. Une réaction ne suffit pas à expliquer la fonction de l’objet.</small></div>`;
}
