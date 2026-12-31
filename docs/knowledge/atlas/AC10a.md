# AC10a · Comment un manque naît d’un modèle du monde

**Sur dix départs de développement, le modèle termine 32 niveaux sur 80, contre 30 pour AC9c et 29 pour le lecteur habituel.** Sur SS07, il forme une enquête, découvre un effet et termine deux niveaux. Une recherche directe sur toutes les lois de mouvement ensemble s’arrête après deux gestes. Un calcul direct qui dispose déjà de la décomposition en deux fonctions retrouve les 1 535 décisions du modèle. Le résultat distingue l’intérêt de la décomposition de celui du mécanisme d’interrogation.

[Code gelé](https://github.com/yannick-fontan-1981/sra-playground/tree/8bc7fca891036269b5e704c7ae567967e74e12fe) · [Protocole](AC10a-protocole.md) · [Plan de travail](AC9-plan.md) · [Hiérarchie](hierarchie.md) · [Examen des fichiers](../../../scripts/knowledge/atlas/verify-composition.mjs)

## Ce qu’a construit le modèle

Le lecteur reçoit l’image, les commandes publiques disponibles et le budget. L’hôte ne demande pas de tester une marque. Il ne désigne ni l’acteur, ni le but, ni une condition à résoudre. La tendance à rechercher des configurations récompensées et les hypothèses générales de déplacement sont inscrites dans le programme. En particulier, la règle qui rend une enquête pertinente quand les appuis visibles ne suffisent pas a été écrite pendant le développement. Le modèle l’instancie, la contrôle et en révise les prémisses en jeu.

| Type | Modèles liés à la scène | Principes appliqués | Expériences | Métacognitions |
|---|---|---|---|---|
| Monde | Grille et contacts, deux participants, deux destinations, matériaux, caisses et une marque sans récepteur connu | Combiner les lieux secs et distinguer chaque support manquant. Raisonner sur la consommation dans une hypothèse de marche. | Rendre momentanément les lieux sans appui traversables dans la projection. Refaire le calcul avec les ressources réellement visibles. | Limiter la conclusion à cette manière de franchir. Une autre loi ou la découverte d’un lien peut la rendre sans objet. |
| Raisonnement | Graphe pondéré, mécanismes possibles par participant, contacts réalisables, hypothèses de but | Calculer un coût minimal. Joindre effets et porteurs par la même loi. Affecter des participants distincts. | Isoler un contact avec une caisse coincée et un contact devant la coupure. Vérifier l’affectation sur la scène complète. | Distinguer une possibilité locale d’un plan exécutable. Ne retirer une loi du monde qu’après une observation discriminante. |
| Mobilisation | Marque inexpliquée, effets connus, conditions encore utiles, coût de l’expérience et suite | Choisir une observation pertinente pour une limite du modèle. Préserver les ressources de la poursuite. | Essayer l’approche, observer la réponse à chaque geste et préparer la fin quand une voie devient plausible. | Reprendre la meilleure hypothèse encore compatible. Une enquête déclenchée n’est utile que si le résultat change quelque chose. |

### Chronologie de SS07

Les numéros commencent à un dans le rapport. Les noms de jeux et les numéros globaux restent chez l’examinateur.

1. **Avant le premier geste**, la grille proposée ne permet pas de marcher jusqu’à une destination présumée. Même en ignorant les corps gênants, il faudrait équiper au moins trois cases. Deux caisses sont présentes. Il existe aussi une marque dont le rôle est inconnu. Pour la rejoindre, un seul appui suffirait dans cette projection. Le modèle imagine une façon de l’établir.
2. **Avant de sélectionner un participant**, le modèle consacre 18 projections à deux contacts. Un mécanisme peut déposer un corps dans la coupure. Trois permettent d’abord de le sortir d’une position sans poussée directe possible. La première affectation propose un échange, puis une poussée. La recherche physique de cette expérience de onze gestes prend 844 développements et 7 062 transitions. Les cinq lois de chacun restent candidates dans les prévisions.
3. **Au deuxième geste**, la position attendue après échange n’est pas observée. Trois des cinq lois restent plausibles pour cet acteur. Une fois les fonctions réattribuées, le dégagement par traction reste possible. Le nouveau projet de douze gestes prend 561 développements et 3 360 transitions. Le geste 3 confirme la traction parmi les lois considérées. Le geste 8 réduit les hypothèses du partenaire à la poussée.
4. **Au geste 14**, l’état des caisses et des appuis dément la projection physique. La variation de la marque révèle un récepteur jusque-là recouvert. Le modèle garde les deux lois de mouvement et révise le terrain. Il propose alors une fin en 27 gestes. Le crédit est observé au geste 41.
5. La mémoire locale est vidée. Le niveau suivant se termine en 59 gestes. Le troisième s’interrompt après un geste. Le premier résultat ouvre l’accès au deuxième. Seul le premier permet de comparer directement le mécanisme nouveau à son retrait.

La [preuve ciblée](AC10a-access.json.gz) conserve les gestes, pronostics et retours sur les 41 premières décisions, ainsi que les prémisses des projets. La [sortie facultative de la suite d’opérations](trajectoire.md) a été ajoutée après le gel pour les comparaisons de HID. Elle ne participe pas à cette mesure.

## Quel raisonnement manque au calcul direct ?

| Variante sur SS07 | Niveaux | Gestes | Première différence de geste avec AC10a |
|---|---:|---:|---:|
| Lecteur habituel ou AC9c | 0 | 0 | 1 |
| Autoriser l’enquête devant toute coupure | 0 | 2 | 3 |
| Calculer le déficit sans construire les fonctions | 0 | 2 | 3 |
| Rechercher conjointement sur tous les mécanismes après les mêmes projections | 0 | 2 | 3 |
| Garder tous les mécanismes ayant produit un contact utile | 0 | 2 | 3 |
| Inverser la priorité de proximité des acteurs | 0 | 2 | 3 |
| Retirer le quotient, le trajet pondéré ou le calcul de stock, séparément | 0 | 0 | 1 |
| Retirer la jointure entre les mécanismes et les participants | 0 | 2 | 3 |
| Retirer la détection de la marque sans effet connu ou l’attention qui la choisit | 0 | 0 | 1 |
| Retirer la réfutation des lois ou figer toute la dynamique | 0 | 9 | 10 |
| AC10a et calcul direct avec attribution équivalente | 2 | 101 | aucun |
| Calcul direct avec la première loi provisoire de chaque fonction | 2 | 100 | 1 |

Avec la recherche conjointe, les deux premiers gestes sont identiques mais la justification du projet diffère dès le premier. La différence devient une décision après le rejet de l’échange. Le lecteur attribuant les fonctions prévoit la traction. Le témoin épuise ses occasions de recherche. **Une liaison logique entre les contacts et leurs porteurs rend ce raisonnement accessible dans le budget.** L’équivalence avec le calcul local déjà équipé et le résultat de la variante à une seule loi interdisent d’en attribuer l’avantage à l’index de l’atlas ou au maintien de plusieurs projets.

### Deux réserves vérifiées dans les mêmes conditions

**SS09.** L’hypothèse de marche manque aussi d’une unité de support. Un trajet complet mobilisant un autre moyen est trouvé. Aucune expérience dédiée n’est engagée pour cette lacune. Les 60 gestes d’AC9c sont conservés.

**SS10.** Cinq supports seraient nécessaires pour trois caisses. Une enquête est tentée. Deux prévisions de déplacement échouent. Le modèle s’arrête après huit gestes au lieu de trois et reste à zéro. Les cinq gestes supplémentaires sont un coût sans gain. Une simple marque pourrait avoir été prise pour une commande. Cela reste à vérifier.

## Ensemble et coûts

| Départ | AC10a, niveaux / gestes | AC9c | Habituel |
|---|---:|---:|---:|
| SS04 | 8 / 401 | 8 / 401 | 8 / 397 |
| SS05 | 8 / 379 | 8 / 379 | 8 / 379 |
| DIM6 | 0 / 0 | 0 / 0 | 0 / 0 |
| SS03 | 7 / 350 | 7 / 350 | 7 / 346 |
| SS06 | 1 / 35 | 1 / 35 | 1 / 33 |
| SS07 | 2 / 101 | 0 / 0 | 0 / 0 |
| SS08 | 4 / 159 | 4 / 159 | 4 / 155 |
| SS09 | 1 / 60 | 1 / 60 | 0 / 1 |
| SS10 | 0 / 8 | 0 / 3 | 0 / 0 |
| SS18 | 1 / 42 | 1 / 42 | 1 / 41 |
| **Total** | **32 / 1 535** | **30 / 1 429** | **29 / 1 352** |

La dynamique figée obtient 17 niveaux en 832 gestes. Le proposant habituel sans mémoire entre crédits en obtient 16 en 704. Recréer le lecteur à chaque crédit reproduit les 1 535 décisions. La présence du lecteur en observation seule conserve les 1 352 décisions du proposant habituel. Il s’agit des mêmes dix ouvertures déjà examinées, avec deux jeux entièrement terminés dans chacune des trois colonnes.

**20 des 900 formes** produisent au moins une réponse dans les preuves des gestes ou des révisions. Il y en a six du monde, dix de raisonnement et quatre de mobilisation. Le décompte inclut une méthode intermédiaire réussie même si une prémisse ultérieure manque. Il ne mesure pas le nombre de formes indispensables à une réussite. Les retours réduisent 56 fois les domaines des lois et écartent 165 hypothèses. Douze nouveaux liens sont lus. Il y a 1 488 retours non terminaux dans les états envisagés et 15 hors prévision. Les 32 crédits sont prévus dans ces parcours.

| Temps au 95ᵉ percentile sur la série alternée | AC10a | Calcul local équivalent |
|---|---:|---:|
| Consultation ou calcul local | 0,33 ms | 0,15 ms |
| Hors capteurs et recherche de chemin | 1,35 ms | 1,12 ms |
| Hors capteurs, recherche comprise | 1,61 ms | 1,44 ms |
| Total du lecteur | 12,08 ms | 12,84 ms |

Il y a 3 086 occasions par méthode, abstentions comprises. Le modèle dépasse 2 ms hors capteurs 134 fois. Le maximum hors capteurs vaut 1 023 ms, principalement pendant la recherche. Les premières séries non alternées donnent 2,20 ms sur les deux diagnostics et 9,44 ms sur les huit autres au même percentile. La cible n’est donc pas garantie. Le plus grand écart de tas JavaScript retenu avec la trace complète après collecte est d’environ 6,1 Mio pour le modèle. Cette mesure inclut l’hôte. Le maximum observé de consultations est 18 branches sur 32. Sur l’ensemble des niveaux, 143 recherches, 455 260 développements et 3 016 115 transitions débitées sont relevés. Les plafonds sont vérifiés par niveau.

**22 492 commandes vérifiées** se répartissent entre [les deux départs initiaux](AC10a-pilot.json.gz), [les huit autres](AC10a-transfer.json.gz), [les retraits ciblés](AC10a-access.json.gz) et [le chronométrage alterné](AC10a-temps.json). Les répétitions ne constituent pas de nouveaux niveaux réussis.

```sh
node --expose-gc scripts/knowledge/atlas/overhead.mjs temps.json AC10a
node scripts/knowledge/atlas/verify-composition.mjs
```

Les résultats justifient de conserver la décomposition comme expérience de développement. Ils ne démontrent aucun gain indépendant ni aucun effet du lecteur sur le pilote partagé. L’intégration et les mesures fermées restent du ressort de HID.
