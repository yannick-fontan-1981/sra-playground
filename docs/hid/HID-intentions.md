# HID · Choisir une intention et simuler les interactions

**Deux niveaux supplémentaires et aucun niveau perdu.** Le gain vient de la planification conjointe de plusieurs appuis et du déplacement des mobiles jusqu’à leurs destinations dans SS09 et SS12. La reprise après confirmation isolée du contrôle a modifié trois autres parties sans y gagner de niveau.

| Mesure | Avant | Après |
|---|---:|---:|
| Niveaux franchis sur les 923 du catalogue | 152 | 154 |
| Niveaux effectivement abordés depuis le premier | 273 | 275 |
| Jeux terminés sur 137 | 16 | 16 |
| Niveaux franchis sur les 25 SS | 8 | 10 |
| Jeux SS terminés | 0 | 0 |
| Gestes sur le catalogue | 8 840 | 8 913 |
| Gestes laissant la grille identique | 3 222 | 3 234 |

Les 137 références reproduisent le [bilan précédent](HID-mobile.md). Sur 132 jeux les commandes et observations restent identiques, dont les 112 hors SS. Les préfixes gagnants communs sont tous conservés. CAVA reste à 6/6 en 83 gestes. Les nouveaux plans se déclenchent dans dix jeux SS, aucun hors SS. Le transfert à une autre famille reste à démontrer.

## Les cinq trajectoires modifiées

| Jeu | Niveaux | Gestes | Grille identique | Premier geste différent |
|---|---:|---:|---:|---:|
| SS09 | 1 → 2 | 94 → 137 | 27 → 41 | 53 |
| SS10 | 1 → 1 | 234 → 234 | 86 → 89 | 120 |
| SS12 | 1 → 2 | 130 → 160 | 40 → 25 | 51 |
| SS13 | 0 → 0 | 80 → 80 | 22 → 36 | 31 |
| SS18 | 0 → 0 | 80 → 80 | 49 → 45 | 21 |

SS09 et SS12 accèdent à un niveau de plus, ce qui allonge leurs parties. Sur les trois autres jeux, les reprises après test du contrôle représentent 25 commandes, dont 18 sur SS10, 3 sur SS13 et 4 sur SS18. À budget égal, les grilles identiques augmentent sur SS10 et SS13. Une image inchangée ne suffit pas à prouver une absence d’effet interne.

## Qualité des prévisions

Sur **37 plans de victoire**, 10 atteignent la victoire prévue sans correction et 27 rencontrent une contradiction. Le décompte inclut les fins de parcours que l’ancien pilote savait déjà résoudre. Sur 337 gestes accompagnés d’un plan complet, on observe 300 confirmations intermédiaires, 27 réfutations et 10 crédits. La prédiction de victoire immédiate est juste 10 fois sur 11. Dans SS14 L1, le geste 32 n’a pas donné la victoire annoncée. Après révision, le niveau est passé au geste 34.

Le prochain test utile consiste à mémoriser la première interaction contredite dans SS10, SS13 et SS18, puis à comparer les effets d’une poussée, d’un déplacement solidaire et d’un blocage avant de reprendre une route. Le critère de progrès est un niveau supplémentaire ou moins de gestes à grille identique pour le même résultat.

## Ce que le pilote simule

Le pilote reçoit la grille publique et les actions disponibles. Il distingue le marqueur de sélection du contrôle mesuré. Après une direction qui déplace seulement le mobile sélectionné comme prévu, il peut recalculer une route depuis cette observation. Il reprend la poursuite si le premier geste utilise ce mobile et si la simulation atteint toutes les destinations dans le budget. À défaut, il conserve son exploration courte.

Sur un plateau à plusieurs mobiles, le planificateur peut aussi commencer par une hypothèse de sélection. Si plusieurs plaques portent la marque d’une même porte fermée, il cherche à poser et maintenir des charges sur ces plaques puis à remplir les destinations distinctes. Il réutilise une portée de déplacement groupé mesurée pour un rôle de même apparence dans la partie. L’extension de cette portée aux autres mobiles et la force nécessaire pour pousser une file restent des hypothèses. Les changements de mobile coûtent chacun un geste. Les recherches sont bornées et le premier placement trouvé peut ne pas admettre de suite.

Le pilote compare les positions attendues et réalisées après chaque geste, y compris les charges et les réflecteurs. Pendant le plan à plusieurs appuis, il vérifie aussi la porte visible. Il reconnaît une charge dont les coins ont changé à partir du motif central déjà vu. Sur la première plaque, l’ouverture peut servir d’indice indirect si le dessin de la charge est masqué. Une contradiction annule la suite. Seule une augmentation du compteur natif crédite le niveau.

## Deux plans exécutés depuis le départ du niveau

| Niveau | Gestes prévus et exécutés | Sélections incluses | Budget | Verdict |
|---|---:|---:|---:|---|
| SS09 L2 | 26 | 2 | 42 | 25 confirmations, puis passage au niveau 3 |
| SS12 L2 | 30 | 2 | 80 | 29 confirmations, puis passage au niveau 3 |

Sur **SS09**, deux objets se déplacent à distance. L’un atteint sa plaque avant l’autre. Le deuxième mobile achève le placement, puis pousse le premier dans le passage en conservant les deux appuis. Sur **SS12**, le pilote prévoit en plus une poussée en chaîne pour franchir une zone bleue. À la fin, un seul mobile pousse l’autre sur une destination puis rejoint la seconde. Dans les deux cas, le niveau 3 épuise son budget.

## Reproduction

La [campagne native](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/51400060837) exécute d’abord les 25 SS, puis deux passages sur les 137 jeux. Chaque partie repart du niveau 1 dans un processus neuf, en mode `gsa-only` avec un seul pilote, une identité anonyme et une autorité externe nulle. Aucune commande de Codex, d’un oracle ou du solveur SIC. Le lecteur visuel et les primitives de transition partagées sont réutilisés. Les historiques servent à répartir les lots et à fixer les budgets côté banc d’essai. Le pilote n’en reçoit aucune trajectoire. Les jeux de développement SS font partie du catalogue.

La [référence](https://github.com/yannick-fontan-1981/sra-playground/commit/621098d34093a5dcd9d8df68b8ee4262119c23cc) et le [pilote testé](https://github.com/yannick-fontan-1981/sra-playground/commit/926ab7a64aaca1ea54077154fdc5ef6a2a29dec9) utilisent le même banc. Le [rapport par jeu](HID-intentions.json) se régénère hors ligne depuis les [299 reçus et métadonnées](HID-intentions-receipts.tar.gz) avec Node 24.

```sh
mkdir hid-receipts
tar -xzf docs/hid/HID-intentions-receipts.tar.gz -C hid-receipts
node scripts/hid/intentions-report.mjs hid-receipts report.json
node --test tests/gsa-*.test.mjs
```

Le contrôle compare les empreintes, versions, budgets, ouvertures, graines, séquences et crédits. Les deux passages du pilote sur les SS reproduisent les mêmes observations, commandes et prévisions. Pour chaque plan, le rapport compare les couples mobile et commande annoncés avant l’action avec chaque suite annoncée, les actions jouées et les retours du moteur. Les coordonnées d’un clic de sélection sont calculées sur la grille courante. Un plan abouti exige tous les retours intermédiaires conformes et une victoire à l’horizon annoncé.
