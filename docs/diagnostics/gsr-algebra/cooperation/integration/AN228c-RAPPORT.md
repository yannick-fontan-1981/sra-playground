# AN228c · Que faut-il accomplir avant de rejoindre la destination ?

**GSA autonome passe de 146 à 147 niveaux gagnés sur 923. CAVA L2 est le seul gain et aucune victoire n’est perdue.**

[Campagne](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/50862014682) · [Pilote](https://github.com/yannick-fontan-1981/sra-playground/commit/a1080830693074ab978088c2a6eb863c71def346) · [Jeux](AN228c-games.csv) · [Niveaux](AN228c-levels.csv) · [Modèles et premières divergences](AN228c-ontology.json) · [Capacités](AN228c-capabilities.csv) · [Cohérences](AN228c-coherences.csv) · [Relectures physiques](AN228c-actions.json)

## L’arbre de sens

Exemple d’une question qui change le plan. Un acteur sait se déplacer et reconnaît la destination. En chemin apparaissent deux marques semblables. Quelle fonction peuvent-elles remplir ?

```text
Atteindre la destination
├─ Ce que le déplacement permet
│  ├─ l’acteur peut rejoindre une position signalée
│  └─ sa prochaine position doit correspondre au déplacement prédit
├─ Ce que les marques pourraient exiger
│  ├─ décor → la destination seule devrait suffire
│  ├─ présence → le départ pourrait rétablir la marque
│  └─ visite mémorisée → elle pourrait rester effacée après le départ
└─ Ce que chaque réponse change
   ├─ marque effacée → conserver la visite dans le plan
   ├─ marque restaurée → suspendre le modèle de collecte
   └─ témoin illisible ou acteur perdu → suspendre sans conclure
```

La question « que reste-t-il quand je repars ? » donne une utilité au détour. La présence de l’acteur peut masquer une marque. Le premier instant de lecture retenu est le geste suivant le contact, une fois la place libérée. Ainsi, l’agent peut quitter une marque et y revenir sans oublier ce qui a été accompli.

Les [scènes déclarées](../../../../../src/gsa/world-stories.json) donnent les questions, relations, conditions de preuve et alternatives. Les [inférences de rôle](../../../../../src/gsa/purpose.mjs), les [indicateurs](../../../../../src/gsa/indicators.mjs) et les [plans de visite](../../../../../src/gsa/visit-model.mjs) interprètent ces conditions. Les liens descriptifs ne sont pas tous interprétés automatiquement. Les règles de transition et le choix des hypothèses sont encore programmés. L’agent rattache ce qu’il voit à ces modèles préexistants.

## Trois mécanismes

1. **Découvrir un témoin.** Pour chaque classe de commandes ou d’objets sollicités, chercher une autre composante qui change après l’intervention. Écarter les contacts directs avec le témoin. Comparer à d’autres commandes. À l’échelle d’une classe, exiger au moins deux sites. À l’échelle locale, ne transférer la relation qu’au site correspondant. Des candidats ex æquo sur des témoins ou délais différents restent ambigus.
2. **Prévoir la portée et le délai.** Pour chaque horizon de un à trois gestes, compter les changements survenus après le geste étudié et sur les autres fenêtres. Avec y changements sur n cas et a sur b témoins, le contraste vaut (y+1)/(n+2) − (a+1)/(b+2). Le seuil expérimental est 0,4 avec au moins deux réponses et deux contrôles. Le résultat est prédit avant observation du retour. Une intervention directe ou une perte de visibilité suspend le verdict. Les gestes intermédiaires et une cause commune peuvent encore expliquer une corrélation. Le suivi de la marque après départ est une hypothèse distincte, avec un délai d’un geste fixé par le scénario.
3. **Choisir une suite d’actions.** Une branche de recherche est rouverte lorsqu’un même circuit de changements ramène deux fois à l’état initial, ou lorsqu’un rôle répété est associé au dernier geste d’un niveau gagné. Les essais sont classés par fréquence de réponse lissée, pondérée par le contraste d’un éventuel témoin, moins le délai divisé par le budget restant. Ce score heuristique ne représente pas une probabilité de victoire. Pour le déplacement, la recherche dans les états « position, marques restant à visiter » doit fournir un trajet complet jusqu’au but dans le budget. Le premier geste est contrôlé par l’observation présente et chaque arrivée est vérifiée avant de recalculer la suite. Le coût du détour est enregistré. Le pilote teste la visite si le trajet reste réalisable, sans estimation générale de son utilité causale.

Les lectures de grille reprennent le détecteur géométrique public déjà utilisé dans [gridRules](../../../../../src/gsa/grids.ts). La recherche réutilise [path](../../../../../src/gsa/autonomous.ts). Les décisions sont prises par GSA. Le détecteur partagé réside dans le répertoire SIC. Aucun plan du solveur SIC, identifiant de jeu, numéro de niveau, couleur absolue ou chemin de référence ne sert à choisir un geste.


## Mesure appariée

137 jeux depuis L1, quatre variantes par jeu, soit 548 parties natives. Même pilote figé, mêmes budgets et conditions de départ. Le témoin reprend AN228b. L’observation passive en conserve les trajectoires. Le classement seul retire le bonus relationnel systématique. La version active ajoute les investigations au classement seul.

| Variante | Niveaux tentés | Gagnés | Gestes |
|---|---:|---:|---:|
| Témoin AN228b | 268 | 146 | 8 746 |
| Observation passive | 268 | 146 | 8 746 |
| Classement hiérarchique seul | 268 | 146 | 8 694 |
| Modèle actif | 269 | 147 | 8 722 |

46 jeux ont au moins une victoire, 15 sont terminés. 122 niveaux en échec, 654 non atteints. CAVA L2 était déjà résolu par SIC. CAVA L3 devient accessible et reste bloqué. Aucun crédit perdu. Les 35 trajectoires différentes sur 267 départs communs face au témoin concernent 34 jeux. Le départ de TICT L3 diffère, il est exclu de la comparaison appariée. Quatre solutions gagnantes changent de trajet, LOGI L2 (+0), REWI L2 (−51), UPST L1 (−1) et TICT L2 (+11). Face au classement seul, seuls CAVA L2 et TICT L2 changent à départ égal. Les 52 gestes économisés viennent déjà du classement. Le nouveau modèle ajoute 11 gestes sur les victoires conservées.

### Épreuve du détour

Au premier niveau, six déplacements confirmés puis un crédit fournissent un modèle de mouvement. Au suivant, le pilote rattache deux sites similaires à une hypothèse de visite. Il choisit dès le premier tour un trajet de 12 gestes dans un budget de 17. Contacts aux gestes 4 et 7, disparition vérifiée aux gestes 5 et 8 après le départ. Crédit au geste 12. Ce modèle suppose une grille compatible, une destination reconnue et un seul groupe répété de huit sites au plus. La réutilisation reste locale à cet épisode.

Le [contrôle indépendant](an228c-ground.mjs) rejoue le préfixe et vérifie le départ. Le tableau donne les gestes envoyés jusqu’au clic sur la même destination. La dernière colonne fixe la longueur pour contrôler l’effet du temps.

| Marques visitées | Trajet court | À 12 gestes |
|---|---|---|
| Aucune | 4, sans crédit | sans crédit |
| Première seule | 12, sans crédit | sans crédit |
| Seconde seule | 8, sans crédit | sans crédit |
| Les deux | 12, crédit | crédit |

Sans les deux visites, la position finale de l’acteur n’est pas confirmée. Le contrôle départage ces trajets précis. Il laisse ouverte l’existence d’une autre solution. Les deux colonnes peuvent réutiliser une même trajectoire. Ces essais sont réalisés après la campagne. L’agent ne réalise pas encore lui-même toute cette comparaison.

### Ce que le pilote apprend réellement

- Sur 79 jeux, 834 prévisions de changement d’un témoin, dont 656 locales et 178 partagées. 313 appuis, 271 contradictions, 206 indéterminées, 44 interrompues. Sur les 584 retours lisibles, le score de Brier descend de 0,2918 avec la fréquence marginale à 0,2406 avec le modèle conditionnel. Plus bas est meilleur. Cette mesure porte sur les cas sélectionnés.
- À un geste, 247 appuis sur 369. Au-delà, seulement 66 sur 215. Les sept essais de remplacement (cinq impasses, deux participations) produisent un changement et aucun crédit immédiat. La valeur de l’information à long terme reste ouverte.
- 56 capacités appelées sur 443, dont 45 avant décision. 28 cohérences déclenchées, 25 avec verdict. C12, C18 et C25 restent sans verdict. Le nouveau gain ne démontre aucune extension de la couverture des capacités.

## Reproduire

Depuis ce répertoire avec Node 24, `node an228-verify.mjs --model` vérifie le reçu compressé et reconstruit huit sorties. Avec les moteurs et l’environnement Python du banc, `node an228-verify.mjs --model --replay` contrôle aussi 20 relectures sur cinq jeux, 1 874 gestes hors essais supplémentaires. Les deux vérifications sont incluses dans la seconde commande. `node --test an228c.test.mjs` exerce les trois mécanismes. Campagne GitHub achevée en 7 min 57 s, 96 groupes de travail et une préparation réussis. [Reçu natif](AN228c-native.br).

**Suite.** Conserver ce pilote comme témoin et élargir les modèles de sens. Les identités ambiguës, la compétition entre explications et l’apprentissage des délais restent partiels. [Feuille de route](CHANTIER-ONTOLOGIE.md).
