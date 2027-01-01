# U848b — Du contrôle local à un effet distant

[Gel et protocole](U848-protocole.md) · [Preuve native](evidence/U848b-native.json.gz) · [Fiche de distillation LOGI L1](distillation/LOGI-L1.md) · [Registre](distillation/registre.md)

**G3.** Sur les vingt ouvertures de développement qui ne recevaient aucune commande initialement, cinq rapportent maintenant six niveaux en 200 gestes. Les crédits proviennent de quatre travaux antérieurs, LS19, LS20, MEMO et SKBN, et de LOGI dans ce lot. Sur les 40 départs réunis dans le même pilote expérimental, 24 premiers crédits, **15 jeux et 118 niveaux sur 270 en 4 078 gestes**, soit un premier niveau de plus, quatre gestes supplémentaires et aucune perte face à U846. Les 39 autres parcours sont identiques. Le pilote habituel H termine déjà ces départs. Aucun transfert sur jeu réservé n’a été évalué.

## Origine de la décision

Après deux commandes de LOGI, le moteur identifie trois commandes possibles, dont deux ont été essayées. Il relève trois changements distants, visibles à la fois sur les contours et les centres. Les deux opérations déjà mesurées ne peuvent produire l’accord dans le modèle provisoire. La troisième adresse devient un moyen d’enquête. Elle change le premier indicateur. Le projet suivant utilise une commande déjà connue en sens inverse et obtient un crédit. L’hypothèse d’accord et la réutilisation des modifications binaires viennent du code. Les emplacements, les correspondances, la nécessité d’une mesure et les opérations sont reconstruits.

**M.** Les raccordements permettent une action que le passage unique sur les implications ne fournit pas. Les mêmes possibilités sont retrouvées par fermeture directe, appariement à plat et ordre inversé. La fermeture économise 193 unités de formation. La recherche à horizon un suffit pour le dernier geste. Les dix tentatives de formation donnent huit absences de commande répétable, une absence de lecture distante et une relation utilisée. Le plan complet débite 5 856 opérations avant simulation pour ces rattachements, déjà comprises dans le coût total.

**R.** La comparaison de la nouvelle opération et du précédent arbitrage des rôles donne respectivement 116, 117, 117, 118 niveaux sans les deux, avec l’opération, avec les rôles, puis ensemble. Interaction nulle sur le total et sur chaque départ. Le changement de rôle de MEMO et la relation à distance de LOGI sont deux contributions séparées. L’hypothèse d’accord des valeurs reste dans le code de l’opération. Au dernier geste le projet de tout basculer dans l’autre sens est à égalité. Le choix dépend du départage historique. Le crédit seul ne démontre ni la couleur finale ni une identification univoque du but.

## Comparaisons effectives

Chaque ligne comprend les 40 départs. Les deux colonnes G3 isolent les vingt. La formation compte le travail supplémentaire de regroupement et de rattachement. Les transitions, développements, enquêtes et sondes sont les débits complets.

| Bras | Niveaux | Gestes | Niveaux G3 | Gestes G3 | Relations | Formation | Transitions | Développements | Enquêtes | Sondes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| model | 118 | 4078 | 6 | 200 | 1 | 5856 | 11106729 | 456612 | 203 | 278 |
| prior | 117 | 4074 | 5 | 196 | 0 | 0 | 11080258 | 456607 | 199 | 275 |
| short | 117 | 4074 | 5 | 196 | 0 | 5207 | 11085465 | 456607 | 199 | 275 |
| direct | 118 | 4078 | 6 | 200 | 1 | 5663 | 11106536 | 456612 | 203 | 278 |
| flat | 118 | 4078 | 6 | 200 | 1 | 5912 | 11106785 | 456612 | 203 | 278 |
| permuted | 118 | 4078 | 6 | 200 | 1 | 5856 | 11106729 | 456612 | 203 | 278 |
| passive | 117 | 4074 | 5 | 196 | 1 | 5425 | 11085997 | 456611 | 199 | 275 |
| last | 117 | 4075 | 5 | 197 | 1 | 5425 | 11086288 | 456612 | 200 | 276 |
| known | 117 | 4074 | 5 | 196 | 1 | 5425 | 11085939 | 456611 | 199 | 275 |
| sample | 117 | 4075 | 5 | 197 | 1 | 5425 | 11085850 | 456607 | 200 | 276 |
| greedy | 118 | 4078 | 6 | 200 | 1 | 5856 | 11106549 | 456609 | 203 | 278 |
| alone | 117 | 4055 | 5 | 177 | 1 | 5856 | 11071736 | 456622 | 199 | 265 |
| legacy | 116 | 4051 | 4 | 173 | 0 | 0 | 11046393 | 456617 | 195 | 262 |

Retirer le droit d’agir après la prévision du geste 3 ou seulement du geste 4 annule chaque fois le crédit. Interdire l’essai d’une commande non encore mesurée ou garder seulement les mesures sans appliquer leurs résultats produit les mêmes arrêts. Aucun retrait ne fournit de solution ou d’alternative extérieure. Les mesures de temps restent descriptives avec quatre travailleurs concurrents. P95 du cycle de décision 14,596 ms contre 15,220 ms auparavant. CPU total déclaré 164,421 s contre 165,209 s. Pic de 31 branches sur 32. Différence de calcul de +26 471 transitions, +5 développements, +2 recherches et +58 tests.

## Vérification et suite

Les 520 parcours et 52 942 commandes ont été contrôlés, dont les empreintes de retour des 80 témoins de U846. L’examinateur reconstruit la proposition depuis les effets successifs, vérifie chaque débit de sonde, les lectures ordinaires et l’absence de lecture finale. À partir du gel [187f97b0a](https://github.com/yannick-fontan-1981/sra-playground/tree/187f97b0a6e72f0a8a2b60471c4aaa2721f70186), la [commande du protocole](U848-protocole.md) régénère les séries. Sur la branche du rapport, vérifier l’archive livrée avec la commande suivante.

```sh
node --max-old-space-size=9600 scripts/unified/influence-results.mjs
```

Empreinte du rapport `1b60b0997faea543a9d1ec6b5446ffe991bc1040e73d33fe473c124b44ee6731`. Les temps varient lors d’une nouvelle série. Le prochain contrôle porte sur l’inversion du départage, le démenti d’un effet indépendant du contexte et la reconnaissance d’une relation lorsque les destinataires restent d’abord inchangés.
