# RS-06F · Départager deux hypothèses sur un retour visible

Le [même calcul de C13](../../../../src/sic/coherence-probe.ts) retient une commande disponible, deux modèles et la première composante observable qu’ils prédisent différemment. Il refuse les lectures incomplètes et les modèles dupliqués. Les groupes fournissent les prédictions locale et globale sous l’hypothèse du membre unique. Les commandes à effets conditionnels fournissent les quantités prévues sur les cibles. La géométrie et la loi des effets restent propres à chaque lecteur.

## Quatre parcours natifs depuis L1

[Aucune différence physique](active.json) sur 26 crédits en 240 gestes face aux références E et P. Les plafonds, séries et empreintes de chaque niveau sont identiques. Le calcul remplace deux critères locaux. [Tests de prédiction](../../../../tests/sic-prediction-contrast.test.ts).

| Jeu | Gestes | Gestes des deux familles | Avec une distinction possible | Distinction choisie | Retour exploitable | Autre choix local sans distinction ou avec plan fixe |
|---|---:|---:|---:|---:|---:|---:|
| DICO | 52 | 52 | 27 | 24 | 23 | 23 |
| LP85 | 154 | 35 | 23 | 23 | 0 | 0 |
| RLAI | 16 | 16 | 5 | 5 | 5 | 0 |
| RSRV | 18 | 18 | 6 | 5 | 5 | 0 |

L’[observateur](native.mjs) compte une seule occasion par geste, même si plusieurs commandes divisent les modèles. Une division possible peut concerner une commande encore inconnue ou utilisée pour naviguer. Sur DICO, les 22 tests choisis sur un contrôle connu changent au retrait, ainsi qu’un essai exploratoire. Sur LP85, les 23 essais changent de justification et gardent les mêmes coordonnées. Les 23 essais et les 12 confirmations individuelles suivantes n’ont produit aucun changement de pixel au L8. C13 suppose ici un effet de groupe encore sans preuve.

Dans les deux jeux de commandes conditionnelles, le témoin projette un plan fixe sur les hypothèses restantes. Il choisit le même geste sur chaque vue effectivement rencontrée. RSRV L5 contient un test au milieu d’une série. Le seul nom de la stratégie en tête de série omet ce cas. [Vérification des parcours](audit.mjs) sur les reçus P, E puis F, obtenus comme dans E avec l’observateur F.

## Deux conventions opposées sur 320 plateaux

[Protocole figé](PAIRES.md) au commit `29b73d5d4`. [Résultats par essai](pairs.json). Dans chaque jeu, 160 vues initiales distinctes jouent chacune sous les deux conventions. Les plateaux et le premier geste de chaque politique sont identiques dans les deux sens. Les 640 essais sont des salles de laboratoire avec retour physique, sans annulation.

| Politique | RLAI sur 320 | RSRV sur 320 | Ensemble sur 640 |
|---|---:|---:|---:|
| Suites conditionnelles et mémoire | 320 | 320 | 640 |
| Plan fixe recalculé et mémoire | 301 | 304 | 605 |
| Suites conditionnelles et oubli | 286 | 261 | 547 |
| Plan fixe recalculé et oubli | 264 | 236 | 500 |
| Progrès immédiat et mémoire | 267 | 254 | 521 |

Retirer l’anticipation tout en gardant la mémoire coûte 35 réussites. Retirer la mémoire tout en gardant l’anticipation en coûte 93. Le double retrait en coûte 140. Leurs effets interagissent. L’oubli maintient les conséquences visibles du geste mais rétablit les deux modèles avant la décision suivante. Il conserve le premier geste dans les 640 essais puis modifie la suite dans 342 cas.

L’ancien raisonnement spécialisé de E égale les 1 920 décisions conditionnelles de F, avec les mêmes prédictions et coûts. L’avantage face au progrès immédiat ne prouve donc aucune supériorité sur un décideur disposant du calcul complet. Les deux jeux partagent une famille. Les résultats ne permettent pas d’extrapoler aux 111 jeux.

Le [banc](pairs.mjs) partage les préfixes. Il a servi 9 798 demandes avec 3 540 transitions distinctes dans les essais et 697 gestes de restauration. Pour reproduire, utiliser Node 24 à la racine au même état source, avec le script de ce dossier. Le premier argument facultatif est le journal de reprise, le second le nouveau fichier de sortie.
