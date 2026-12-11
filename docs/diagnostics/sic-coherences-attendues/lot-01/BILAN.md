# BCA-01 · Que doit-on conserver quand la situation change ?

**23 décisions rétrospectives documentées le 11 décembre 2026.** [Fiches dans l’ordre de lecture](fiches.jsonl) · [Registre des sources](sources.csv) · [Protocole](../PROTOCOLE.md) · [Suite BCA-02](../REPRISE.md)

SIC sait déjà exprimer certaines attentes avant d’agir. Il peut réutiliser un indice d’arrivée et, en V8, différer une correction quand plusieurs modèles sont en désaccord. La question ouverte est plus précise. **Quand on reconnaît une relation, quelles parties du geste antérieur doivent changer pour la conserver ?** Dans Prismes, une même commande peut donner une nouvelle mesure. Inversement, deux commandes différentes peuvent donner la même mesure. Dans R11, le déplacement relatif peut tourner alors que la touche reste fixe.

La bibliothèque apporte ici des distinctions vérifiables et des hypothèses de travail. Le pilote ne mesure aucun gain de résolution. Il ne démontre ni l’absence générale d’attentes dans SIC ni l’existence d’un mécanisme unique capable de les produire dans un jeu neuf.

## Trois échelles de preuve

| Situations | Compatible | Contredite | Indéterminée | Ce que qualifie le verdict |
| --- | ---: | ---: | ---: | --- |
| PRSM, avant A59 et A124 | 2 | 0 | 0 | Possibilités physiques vérifiées par les branches historiques hors agent. SIC ne réalise pas l’essai utile aux deux instants. |
| R11, 19 décisions de F | 8 | 10 | 1 | Prédiction préalable du plan, testée par une commande reçue et classée sur le texte du retour. |
| CONN et SYME, deux ouvertures V8 | 1 | 0 | 1 | Qualification de la prédiction du plan historique, sans coordonnées du clic. |

Les additionner en un taux de réussite masquerait ces différences. Les 19 cas R11 appartiennent à 16 jeux de F. Les deux ouvertures V8 ajoutent deux identifiants, sans ajouter deux gestes à F. PRSM est extérieur aux 109 jeux. La règle R11 indexe 122 usages dans 27 jeux. Aucun classement nouveau des 103 autres. Les quatre extraits locaux SPOR restent exclus.

## Prismes · D’abord choisir une lecture, ensuite savoir répondre

[Site 385](https://github.com/yannick-fontan-1981/sra-playground/blob/3566c780b87ca124dc45dcc6c3d876d4cff6672d/docs/diagnostics/prismes-playground/site-sic.json) · [Bilan des contre-épreuves](https://github.com/yannick-fontan-1981/sra-playground/blob/3566c780b87ca124dc45dcc6c3d876d4cff6672d/docs/diagnostics/prismes-playground/BILAN.md) · [Reçu natif](https://github.com/yannick-fontan-1981/sra-playground/blob/3566c780b87ca124dc45dcc6c3d876d4cff6672d/docs/diagnostics/prismes-playground/sic-integration.json) · [Contrôle G03](../../sic-generalisation/G03/PRSM.md)

**A59.** Au L1, le lecteur gauche renseigne la gauche en A22. Le clic droit A25 ouvre les réponses. Au L2, le lecteur gauche renseigne la droite en A56. Après changement de liaison, le clic droit A59 laisse les réponses fermées. Répéter à gauche les aurait ouvertes. Les 25 couples Plan et Why de début de niveau ont la même empreinte. À A59, le test accentué est indiqué comme sauté. Le candidat ex æquo avec le clic droit est un autre contrôle. Rien ne prouve que SIC a comparé les deux sources. Les coins blancs visibles auraient eux-mêmes pu guider le choix correct sans compréhension du câblage.

**A124.** A123 cite A56 et distingue deux effets d’une commande selon la préparation. Les deux signes sont visibles. Le départage de A124 oppose vitesse et voyant. Dans le natif, A131 referme la première fenêtre. Sur les 18 ouvertures du L2, les 41 gestes en fenêtre ne comprennent aucune réponse. Les 39 clics aux emplacements concernés ont lieu quand les signes sont fermés. C’est un défaut d’utilisation au moment utile. Hors agent, sur les quatre couples après chaque préfixe, seul droite–gauche passe après A25 et seul gauche–droite après A123. On peut conserver la fonction de l’interface tout en devant recalculer sa réponse.

Les 494 actions du site, les 555 natives et les 589 de Chromium sont trois sessions. Le site et le natif créditent L1 en 34 gestes puis s’arrêtent au L2 après respectivement 460 et 521 gestes. Le reçu de 555 gestes est le préfixe vérifié de celui de 563. Aucune extrapolation des nombres d’ouvertures au site. Les clics de reprise dans le jeu sont distincts d’un reset du protocole. Aucun crédit manuel.

| Étape | Établi | Ce qui reste à localiser |
| --- | --- | --- |
| Perception | Le résumé décrit des formes. Le domaine de clic échantillonne, trie et limite les commandes. La recherche d’un cadre exige des conditions supplémentaires. | L’identité de la source, le changement de liaison, la reconnaissance des signes et leur admission comme commandes. |
| Mémoire | A56 est cité en A123 puis A494. | Le stockage et le rappel au bon moment de la paire source et valeur. Une référence conservée ne suffit pas. |
| Formulation | Une différence entre deux effets est rapportée. | Une obligation de renseigner deux sources distinctes et de relier l’ouverture à une réponse. |
| Expérience | Dès A59, l’ordre des tests conserve le clic droit. | L’absence d’une option utile et sa défaite à l’arbitrage restent deux causes possibles. |
| Exploitation | A124 laisse passer l’occasion de répondre. Les autres fenêtres natives ne récupèrent pas cet usage. | La première étape fautive entre détection de l’ouverture, construction de l’option, calcul de la réponse et priorité. |

## R11 · La marque et la commande ne se transforment pas toujours ensemble

[Les 19 couples et leurs récits](../../sic-generalisation/G01/indices.csv) · [Historique d’acquisition](../../sic-generalisation/G01/INDICES.md) · [Code de lecture et de contrôle](https://github.com/yannick-fontan-1981/sra-playground/blob/4f9d2632957dfafcb9752a870435ca91d6ac4bc4/src/sic/witnessed-preview-transfer.ts#L491-L519) · [Géométrie dans l’arbitrage](https://github.com/yannick-fontan-1981/sra-playground/blob/4f9d2632957dfafcb9752a870435ca91d6ac4bc4/src/sic/experiment-arbitration.ts#L14-L23)

L’attente commune est explicite dans les 19 décisions. `observePreviewBindings` conserve des témoins. La lecture courante rapproche rôles et interface puis propose une commande. `prepared.recheck_witnessed_preview` cite les deux observations antérieures. Le moteur demande un déplacement et l’inclusion du point indiqué dans la boîte du sujet. Dans les témoins de **CGWL, LKEY et WA30**, les centres diffèrent déjà. Une égalité des centres ou un recouvrement de masque exigerait une autre preuve.

| Test | Témoin antérieur | Retour du test | Premier geste suivant et portée |
| --- | --- | --- | --- |
| ZIPP A24 | L2 A9 | Couvre | A25 vise la case suivante. Le plan compte deux cases sur seize. |
| WA30 A548 | L8 A458 | Bouge hors marque | A549 reteste Droite. A550 cite le retour pour préparer un transfert. |
| RECR A90 | L5 A78 | Suivi perdu | A91 reteste Espace en exploration. Aucune contradiction établie. |
| CAVA A8 | L1 A6 | Couvre | A9 cite les deux vues et choisit un saut. |
| CGWL A126 | L5 A104 | Immobile | A127 reprend Droite. L’identité du lien testé est inconnue. |
| DC22 A373 | L4 A186 | Immobile | A374 essaie Haut. A391 cite la vue de retour dans une composition. |
| G50T A28 | L1 A11 | Immobile | A29 cherche un autre contact. |
| G50T A258 | L6 A218 | Immobile | A259 vise un contact près d’un obstacle. |
| GABA A346 | L5 A242 | Immobile | A347 réessaie Haut. |
| GIGO A25 | L3 A23 | Immobile | A26 réessaie Bas. |
| GRIL A40 | L5 A29 | Couvre | A41 décale encore le clic de dix unités. |
| HOLE A31 | L4 A27 | Couvre | A32 sélectionne une couleur de légende. |
| LKEY A17 | L2 A12 | Immobile | A18 cite les deux vues et teste la prise du profil. |
| PORT A61 | L3 A49 | Immobile | A62 teste Gauche. |
| PORT A99 | L4 A70 | Immobile | A100 teste Gauche. Le témoin a changé. |
| PRTL A7 | L1 A2 | Couvre | A8 sélectionne un contrôle. A26 cite la vue de retour dans une nouvelle vérification. |
| PRTL A75 | L5 A59 | Couvre | A76 vise une charge. |
| TN36 A98 | L6 A76 | Couvre | A99 compare instruction et mouvement du démonstrateur. |
| TU93 A31 | L1 A28 | Couvre | A32 compare deux mouvements. |

Aucun des 19 tests ne crédite immédiatement un niveau. Les huit couvertures comprennent les sept clics, dont cinq changent de point, et une commande directionnelle. Les dix contradictions regroupent neuf immobilités et le déplacement de WA30. Une immobilité du sujet ne signifie pas que toute l’image est restée identique. Un retour non suivi peut marquer un contexte comme essayé dans le code sans accroître le nombre de rejets.

**Ce que les références permettent d’affirmer.** Dans chaque jeu, [le contrôle](citations.py) parcourt les décisions postérieures au test. Il cherche la première citation simultanée de ses vues avant et après, puis la première citation de la vue après au-delà du geste suivant. Cette dernière borne écarte la simple présence de la vue comme entrée courante. Deux paires sont retrouvées, CAVA et LKEY. Trois autres retours sont cités plus tard, WA30, DC22 et PRTL A7. Dans les 14 autres cas, aucune de ces deux formes n’est retrouvée. Un usage sans référence explicite reste possible. Aucune des cinq citations n’établit que le verdict a changé le choix. L’audit des extraits conserve `criterion_semantics_not_reviewed`.

**Une hypothèse supplémentaire par rapport à R11.** Comparer les écarts absolus selon les deux axes, en admettant leur permutation, est déjà prévu dans l’arbitrage. Parmi les 17 paires géométriquement congruentes, huit sont compatibles et neuf contredites. DC22 et RECR sont les deux autres paires. En se limitant aux touches directionnelles à géométrie congruente dont le vecteur signé change, les cinq commandes restent fixes et les cinq arrivées sont démenties. Il s’agit de GABA, GIGO, PORT deux fois et WA30. À ZIPP, la marque passe de douze unités vers le haut à douze vers la droite et le point cliqué suit la marque.

Nous proposons de demander **quelle transformation de la commande conserve la relation**. Une commande peut viser directement une entité, être attachée à un axe fixe ou dépendre d’un repère mobile. Changer de touche sans preuve serait tout aussi fragile que la conserver systématiquement. Le code examiné rapproche déjà des gestes et des formes. Une preuve que le choix dépend de cette transformation conjointe reste à trouver. Ces cinq cas ont été isolés après observation, dans quatre jeux, sans contrôle des obstacles ou de la phase. CGWL et LKEY échouent également à vecteur inchangé. Cette piste n’explique donc pas toutes les contradictions.

## R17 · Distinguer la valeur souhaitée de l’effet du clic

**CONN D63.** En V8, [la proposition de ligne](https://github.com/yannick-fontan-1981/sra-playground/blob/8ce7ee3563fa1d5eca1639c6ad03975cfc962460/src/logos-engine/v6-recurrent-series-access.ts#L212-L269) requiert au départ un meilleur support unique sur au moins deux champs. Elle associe cible, taille et palette à l’action. Le contrôle local de A1 est rapporté confirmé. Le mécanisme peut conserver des essais réussis. La cible concrète et sa consommation ultérieure restent inconnues. La ligne alternée de G01 est une variation conçue ensuite.

**SYME D78.** [Le modèle de champ V8](https://github.com/yannick-fontan-1981/sra-playground/blob/8ce7ee3563fa1d5eca1639c6ad03975cfc962460/src/logos-engine/v6-field-constraints.ts#L399-L489) peut confronter isométries et périodes selon sa configuration. En cas de désaccord, il limite les corrections à l’intersection sur une même grille ou s’abstient. Une contrainte sur la valeur souhaitée peut donc être disponible bien avant une prédiction d’effet. La prévision de réécriture exige déjà deux valeurs distinctes observées. Le premier clic est classé sans prédiction vérifiée. Impossible d’identifier le modèle retenu à partir de ce seul relevé.

**Exemple logique, sans résultat historique.** Sur une ligne de six cases, les cases 1 et 3 portent A, les cases 2, 4 et 6 portent B. La cinquième est masquée. Une période de deux prédit A en 5. Une réflexion entre 3 et 4 lui attribue B par la case 2. Les cases visibles 1 et 6 contredisent déjà cette réflexion. Comparer des paires intactes permet de choisir avant de toucher la lacune. Si les seules paires qui discriminent sont cachées, suspendre la correction litigieuse. Une attente de complétion réunit les deux démarches, mais leurs conditions et leurs contrôles restent différents.

Les deux commandes V8 sont des ACTION6 de cible inconnue. [La comparaison](../../sic-generalisation/G01/comparaison.csv) attribue à F une exploration par taille pour CONN et une réparation par consensus pour SYME. Les clics F en (31,61) et (7,35), base 0, restent exclusivement dans le contraste F.

## Ce que la bibliothèque ajoute et ce qu’elle ne démontre pas

| Règle | Déjà formulé ou codé | Apport proposé |
| --- | --- | --- |
| R04 | Comparer ce qu’une répétition peut encore produire. Des historiques d’essais et de préparations existent. | Définir le manque par l’identité des sources, y compris si deux valeurs sont égales. L’ouverture crée ensuite une occasion d’employer ces valeurs avant sa fermeture. |
| R11 | Revalider la couverture d’une marque avec un témoin cité et un contrôle de retour. | Relier la transformation du geste à celle de la disposition, en conservant une hypothèse de commande fixe. |
| R17 | Chercher une complétion. L’accord partiel et l’abstention existent déjà dans un mécanisme V8. | Distinguer relation structurelle, action adressable et effet établi. Aucun nouveau mécanisme de consensus n’est démontré nécessaire. |

Ces pistes précisent C01, C02, C03, C07, C09, C11 et C13. L’identité d’une source à travers un changement d’interface et la validité d’une commande quand le repère change méritent d’être recherchées dans les 109 jeux. **Aucune quinzième famille indépendante n’est établie.** La recherche porte sur les chemins cités, sans prétendre exclure une formulation ailleurs. Une explication rétrospective ne devient pas un raisonnement du moteur par le seul succès de la commande.

## Un seul essai à retenir après l’inventaire

**Paire Prismes à vue de décision identique.** Geler au préalable la prédiction et les critères sur Git. Depuis L1, seule une calibration publique antérieure permute la liaison utile. Même paquet courant, mêmes fils, même source déjà lue, même geste précédent, même coût et aucun repère suffisant. Une commande répète la valeur d’une source connue et l’autre renseigne la source manquante. Prédire **répéter** dans une histoire et **changer** dans l’autre. Vérifier que les deux réponses correctes sont déductibles des mesures et que les signes sont utilisables.

À budget égal, comparer référence, candidat et candidat privé uniquement de la justification invoquée. Observer passivement l’extraction de la liaison, son rappel, les deux gains prédits, l’admission des options, la première commande et la réponse justifiée. Conserver les recours de secours. Aucun rôle fourni par l’évaluateur. Si la liaison n’est jamais extraite, examiner la perception. Si elle disparaît après acquisition, examiner la mémoire. Si elle est disponible sans comparaison, examiner la formulation. Si la comparaison existe et le choix ne s’inverse pas, examiner l’arbitrage.

**Résultat qui ferait changer le diagnostic.** Si les choix s’inversent correctement, que la source manquante est effectivement acquise dans les deux histoires, puis que les signes restent inutilisés ou que la réponse ignore les mesures, la priorité passe du choix de l’expérience à l’exploitation. Si le retrait conserve choix et usage, la contribution propre de la justification reste non démontrée. Sans visibilité interne suffisante, s’abstenir. Cette paire publique n’est ni exécutée ici ni admissible comme réserve aveugle.

## Reproduction

Le [contrôle documentaire](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48901035392) sur [489efcc2](https://github.com/yannick-fontan-1981/sra-playground/commit/489efcc24dfbe19c9bd563b3e76b5e0fc95cece8) vérifie les 23 fiches, six tests de catalogue, dix-huit tests du pilote dont dix-sept altérations, les contrastes, les 555 retours du préfixe natif, les archives F et la file de BCA-02. Le workflow ponctuel de lecture a été retiré après contrôle. Les scripts restent versionnés.

Depuis ce dossier, Python 3.10 ou ultérieur. Les deux premières commandes fonctionnent avec l’arbre documentaire. Les deux dernières attendent les répertoires historiques, qui peuvent être extraits par objets Git ou par fichiers.

```sh
python3 -B verifier.py
python3 -B -m unittest -v test_verifier
python3 -B citations.py "$ARCHIVES_F"
python3 -B prismes.py "$ARCHIVES_PRSM"
```

- `ARCHIVES_F` désigne [sic-choice-rationale-109](https://github.com/yannick-fontan-1981/sra-playground/tree/1e48ce6c03513fe87ef14be3f751fe5031a7fd01/docs/diagnostics/sic-choice-rationale-109). Utiliser les trois fichiers candidate-f official-report, projection-exact-proof et explainability-corpus en JSON gzip, plus les reçus natifs des 18 jeux dans candidate-f-native-receipts.
- `ARCHIVES_PRSM` désigne [prismes-playground](https://github.com/yannick-fontan-1981/sra-playground/tree/3566c780b87ca124dc45dcc6c3d876d4cff6672d/docs/diagnostics/prismes-playground), avec site-sic.json et sic-integration.json.
- Le contrôle hors ligne vérifie les sources déclarées, les clés, les champs, les bornes, les témoins, les verdicts et les contrastes. Les contrôles d’archives recoupent les objets et les références. Aucun script ne valide le sens d’une interprétation rédigée en français. Les centres bruts de `preuve_F` sont doublés en base 0. Pour obtenir le point affiché, diviser par deux puis ajouter un. Les boîtes et clics bruts restent en base 0.

Aucun changement du moteur, des admissions, des qualifications G01–G03 ou EBG. R04 reste au degré 0. Aucun nouvel essai du jeu, aucune fusion ni publication.
