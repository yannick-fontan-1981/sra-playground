# RS-05O · Quand une expérience vaut-elle son coût ?

Le pilote expérimental passe de 26 à **28 crédits** sur les sept parcours, soit 1 431 gestes crédités. [Détail par niveau](niveaux.csv). Deux nouvelles sessions depuis L1 sur la révision `c3d97120e` remplacent les relevés M de SS13 et SS15. Les cinq autres lignes de base viennent de M et portent leur révision. Le nouveau lecteur dépend d’un amorçage absent de ces cinq sessions. Ce relevé composite reste distinct du catalogue des 111 et du site public.

## SS13 · Ce qui fait gagner le troisième niveau

Le pilote M termine L1 et L2 en 68 puis 82 gestes. Au premier geste du L3 il perd la trace d’un acteur superposé à un contrôle. Il atteint le plafond de 240 actions. [Protocole](PROTOCOLE.md).

Le lecteur [observe.mjs](observe.mjs) retrouve les rôles en comparant des paires de vues et leurs actions. Au L1, un acteur en entraîne un autre au geste 29, échange sa place avec une charge au 41 puis avec son partenaire au 55. Une traction de charge apparaît aussi au L2. Le modèle transfère les relations et reconstruit les positions, les passages et leurs commandes dans la nouvelle scène. La première commande différente au geste 151 sélectionne l’acteur. Les empreintes physiques et les tickets des deux niveaux antérieurs demeurent identiques.

| Politique | SS13 L3 | Depuis L1 | Ce que montre la mesure |
|---|---:|---:|---|
| Témoin direct initial | 99 | 249 | La recomposition et la recherche suffisent déjà au crédit. Pondération différente. |
| Éviter le contact incertain | 95 | 245 | Témoin prudent à recherche égale |
| Prix du réemploi | **94** | **244** | Le retour du 90 autorise le 91 |
| Direct informé à recherche égale | 94 prévus | 244 prévus | Même trajet proposé. Exécution physique partagée. |

La [BCA C13](alternatives.mjs) repère une commande qui sépare deux prévisions. L’acteur peut traverser seul ou entraîner son partenaire dans le passage. Le modèle prévoit 94 gestes si les deux avancent et 90 + 6 si le premier reste seul. En supposant les issues équiprobables, l’espérance est de 95 gestes. L’[arbitrage](../../../../src/sic/inner-voice-reuse-cost.ts) accepte l’égalité avec le détour parce qu’un second geste dépend de cette réponse. Le pilote isole le test et attend son retour. Les deux tractions sont vérifiées physiquement. Le gain attribuable au choix face au détour est **un geste**. Le crédit reste accessible à la recherche directe informée. L’avantage propre à Inner Voice concerne ici le contrôle de l’incertitude.

En simulation, le renversement horizontal avec permutation des commandes et couleurs aboutit en 92 gestes. Si seul le premier acteur passe, le pilote change de suite et termine en 96. Avec l’image du retour occultée, les deux modèles restent possibles et le plan est suspendu. Ces contrôles réutilisent le passé depuis L1. Ils n’ont pas les tickets d’une campagne native indépendante.

## SS15 · Transfert et réajustement

Le premier transfert gelé échoue. Après 47 gestes pour L1, la version `b264fe916` reproduit les 240 actions sans crédit du L2. Le mécanisme d’échange manque. L’ajustement apprend séparément le déplacement à distance d’une charge et celui d’un acteur, prouvés au L1 aux gestes 2 et 29. Les deux rôles sont nécessaires pour envisager le mouvement conjoint. Au geste 48 depuis L1, le pilote sélectionne une autre pièce. Les deux déplacements suivants déplacent la charge et le second ouvre le passage. **L2 coûte 34 gestes, soit 81 depuis L1**. Ce résultat a été obtenu après inspection de SS15. Une validation indépendante reste à faire. SS13 conserve sa trajectoire après l’ajustement. SS13 L4 et SS15 L3 atteignent le plafond sans crédit.

## Explication et contrôle

Les [six parcours et trois variantes](receipts.json) relient les ordres, les vues et les réponses. La [lecture du résumé](reading.json) compose les propositions avec le vocabulaire du Resolution Summary. Les 128 commandes des deux nouveaux niveaux ont une prévision et un constat. Six ont une justification composée. La fin du niveau atteste le crédit seul. Ces phrases sont reconstruites hors interface à partir des projections datées. Le texte ne décide pas de l’action.

Depuis la racine, avec Node 24, sans relancer le solveur :

```powershell
$d = 'docs/diagnostics/sic-raisonnement-symbolique/rs05o'
node "$d/receipts.mjs"
node "$d/levels.mjs"
node "$d/reading.mjs"
node "$d/ask.mjs" SS13/L3 "Pourquoi au geste 91 ?"
node "$d/ask.mjs" SS15/L2 "Qu’as-tu observé au geste 3 ?"
```

Le [lecteur](ask.mjs) interroge les faits dans un vocabulaire limité. Il distingue les phases avant et après chaque geste du niveau. Si le retour ou l’observation initiale manque, la justification du geste 91 disparaît. Pour la suite, conserver ces deux niveaux et comparer le maintien d’une charge à une relève temporaire sur [CGWL](../rs05q/PROTOCOLE.md).
