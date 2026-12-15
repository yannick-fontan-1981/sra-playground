# RS-08F · Produire les prévisions rivales depuis une disposition visible

[Écart initial](../rs08d/README.md) · [Calcul](../../../../src/sic/visible-motion-experiments.ts) · [Contrôle](verify.mjs) · [Prévisions](resultat.json) · [Tests transformés](../../../../tests/sic-visible-motion-experiments.test.ts)

**Les 30 prévisions initiales sont retrouvées sans les fournir au calcul.** Le nouveau module utilise la scène décodée par SIC et le modèle de transition du [planificateur existant](../../../../src/sic/observed-relay-plan.ts). Il n’est pas encore appelé pour envoyer des commandes dans une partie. Ce résultat ne donne aucun crédit supplémentaire.

## Conditions pour envisager la relation

- Le lecteur doit distinguer plusieurs acteurs, autant de destinations distinctes, un type de charge et une surface différente du sol ou un réflecteur. La présence d’une porte dont le comportement reste inconnu suspend ce calcul. Ce sont les limites de ce lecteur de mouvement. Les règles C14 et C13 restent plus générales.
- Deux critères distincts d’occupation rattachés à un même objectif ouvrent C14. L’occupation simultanée est une possibilité à éprouver. Les destinations visibles ne la prouvent pas.
- Une commande possible et deux modèles qui en prévoient des résultats différents ouvrent C13. Le coût inclut la sélection de l’acteur. La sélection seule ne confirme aucun mouvement. Le sens des touches est une hypothèse d’entrée, révisable après retour.
- En présence de réflecteurs, la projection doit coïncider avec des contours visibles de même teinte et conserver le nombre de charges. Sinon le calcul s’abstient. Sans réflecteur, le planificateur essaie marche, poussée, traction, échange en ligne, mouvement couplé aux charges et aux acteurs, mouvement couplé aux seules charges et couplage court.
- Inner Voice minimise le plus grand groupe de modèles qui resterait compatible, puis le coût. À égalité l’essai reste indécis. Un geste préparatoire doit être suivi d’une nouvelle lecture avant le mouvement.

## Ce que vérifient les scènes

| Scène initiale | Prévisions comparées | Essai proposé | Compatibilité avec le retour archivé |
|---|---:|---|---|
| SS13 | 2 | Projection | Reflet seul, inertie écartée |
| SS15 | 28 | Sélection de l’autre acteur puis déplacement à droite | Champ collectif ou limité aux charges |
| SS11 et SS12 | 0 | Abstention | Porte visible |

SS10 et SS14 commencent avec un autre lecteur. La capture s’est arrêtée avant leur première commande, sans scène exploitable pour ce calcul. Sur SS15, la droite distingue trois issues et laisse au plus quatre modèles sur sept. Chacune des trois autres directions en laisse cinq. Sur SS13, une seule expérience est proposée. À prévisions égales, le calcul direct retrouve les deux choix. L’avantage sur cette règle reste à établir.

Deux dispositions de test changent le pas de grille, la palette, la position, l’axe de la charge et les commandes. Enlever la direction la plus informative laisse trois essais à égalité. Les tests couvrent aussi un budget trop court, une destination dupliquée, une porte et l’inversion de l’ordre des commandes. Le test des retours contradictoires dans une vraie session reste à faire.

## Reproduire sans lancer de parcours

Le [collecteur](scene.mjs) interrompt la session avant la première action. Réutiliser les scènes locales et les reçus de 08D, V et Y quand ils existent. Le contrôle charge les résultats du pilote seulement après avoir établi les prévisions et le choix.

```powershell
$d = "docs/diagnostics/sic-raisonnement-symbolique"
$out = ".sic-iv08/08F"
foreach ($jeu in "SS11","SS12","SS13","SS15") {
  if (!(Test-Path "$out/$jeu.scene")) {
    node --import "./$d/rs08f/scene.mjs" "$d/rs05k3/levels.mjs" $out active $jeu
  }
}
node "$d/rs08f/verify.mjs" .sic-iv08
node --test tests/sic-visible-motion-experiments.test.ts
```
