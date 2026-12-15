# RS-09F · Jusqu’où une permutation reste-t-elle possible ?

[Protocole et rectification avant codage](PROTOCOLE.md) · [Entrée et mémoire](entree.json) · [Essai interrompu](incident.json) · [Intervention](INTERVENTION.md) · [Actif](linked.json) · [Direct](direct.json) · [Variations](variantes.json)

**SS11 depuis L1 au banc natif.** Le moteur actif et le témoin direct obtiennent les huit crédits. La branche d’essai est `feat/rs-05k-chantier-commun` à la révision `a00b6012a65a50f8f9dd916472b967b740b56862`. Plafond de 240 commandes par niveau, un travailleur. Les deux sessions sont indépendantes. Les 258 premiers tickets sont identiques à [09D](../rs09d/README.md). Les sept premiers niveaux ont demandé 63, 29, 17, 31, 40, 34 et 44 gestes. Aucun retour arrière ni redémarrage. Essais internes, sans publication du site.

| Sessions depuis L1 | Premier résultat qui élimine des modèles au L8 | Un modèle restant | L8 | Total des niveaux crédités |
|---|---:|---:|---:|---:|
| Avant raccordement, 09D | — | — | 240, plafond | 258 sur sept niveaux |
| Avant correction, `5fdd0eaf6` | 4 | — | 240, plafond | 258 sur sept niveaux |
| Priorité au coût de succès, `a00b6012a` | 9 | 28 | **65** | **323** |
| Priorité au coût jusqu’au premier refus ou au succès, même révision | **4** | 30 | 67 | 325 |

## De l’observation à la question

Le [lecteur](../../../../src/sic/observed-exchange-range.ts) vérifie la direction et la permutation des deux extrémités. Les gestes 36 et 41 distinguent contact et distance. Le geste 74 franchit trois cases d’eau avec une charge et le 100 une avec un acteur. Le geste 102 parcourt six cases avec une charge. Le geste 233 passe au-dessus de deux appuis. Le 244 fait intervenir une réflexion. Le transfert porte sur la classe de cible, la distance, le milieu et les preuves d’observation, sans chemin mémorisé.

Le premier plan au L8 cite les références des six observations conservées, de leurs commandes, des acteurs et de l’appui. Les plus grandes distances observées sont sept pour un acteur et six pour une charge. Les coupures correspondantes les plus grandes sont une et trois cases. Ces deux maxima ne sont pas nécessairement observés au même geste. La [relecture de 143](comparaisons.mjs) trouve une coupure de quatre en lisant les motifs seuls. En restituant la lecture d’accès, une cellule intermédiaire est signalée comme projection et la mesure est suspendue. La mémoire effective ne cite pas cette observation. Le contrôle des deux sessions utilise bien la borne de trois.

[Inner Voice](../../../../src/sic/inner-voice-span.ts) compare une limite à la distance déjà observée, une limite au nombre de cases sans appui et une portée sans ces plafonds. Par classe, les deux premières conventions sont des suppositions volontairement conservatrices. Les neuf couples sont complétés par deux hypothèses de seuil commun. C20 demande si les deux formes permutées par cette même interface ont des effets équivalents. Le retour peut éliminer une hypothèse. Il ne permet pas de conclure qu’aucune limite n’existe dans le jeu.

## Quand le raisonnement modifie le choix

Le [calcul de l’accès](../../../../src/sic/relay-exchange-access.ts) examine les régions reliées par les marches ou les alignements avec une charge. C28 propose de créer une position d’appui qui manque pour viser une nouvelle région, puis d’ouvrir un passage. Six emplacements sont proposés. [La recherche](../../../../src/sic/relay-exchange-delivery.ts) utilise les mouvements, les affectations et les sélections du modèle commun. Elle exige une suite complète. La construction en deux appuis et la réserve d’un objet pour le retour restent des choix explicites de ce lecteur. L’extension à toute topologie n’est pas démontrée.

Les deux bras examinent les mêmes 13 possibilités dans la même observation. C13 ouvre la comparaison des prévisions incompatibles. Le [seul changement](direct.mjs) est le classement final. Le coût total jusqu’au premier refus prévu ou au succès sur les onze modèles vaut 159 contre 193. Il ne tient pas compte des réparations éventuelles et le poids égal des hypothèses reste conventionnel.

Sur le plateau réel, la quatrième commande permute les acteurs sur onze cases dont six sans appui. Huit modèles sont éliminés. La cinquième inverse cette permutation et retrouve l’image. Les 62 commandes et empreintes d’entrée restantes sont identiques à celles du trajet direct après ses trois premières commandes. Le geste 30 permute une charge à distance 17 dont 14 cases d’eau. Un seul modèle reste, deux gestes plus tard que sur le trajet direct. Les dix permutations du plan sont vérifiées. Le surcoût de deux gestes avance la première mesure, sans gain de crédit, de temps d’identification complet ou d’information finale sur cette partie.

Le premier raccordement s’interrompait juste après la première confirmation. L’ancien lecteur apprenait l’échange comme un rôle local nouveau et effaçait le plan qui l’avait prévu. Le correctif délègue alors le verdict aux contrôles complets de position et de portée. Une commande étrangère invalide encore le plan. Une image illisible laisse les modèles ouverts. Un refus interprétable retire les modèles incompatibles et arrête la suite.

## Contrôles et portée

- [Variantes](variantes.mjs) sur l’entrée et deux transformations de position, couleur et commandes. Sans C13 la projection privilégie 65 gestes. Sans C20 il reste neuf modèles et le même chemin en 67 gestes. Sans C28 ce lecteur ne produit plus de suite. Retirer l’une des mesures par classe, la preuve du milieu ou une direction suspend le calcul. Le même constat vaut pour une attribution ambiguë. Il s’agit de projections sur un niveau de développement connu.
- [Lecteur des mesures](../../../../tests/sic-observed-exchange-range.test.ts) avec motifs et tailles modifiés. [Modèles et retours](../../../../tests/sic-inner-voice-span.test.ts) avec refus, preuve manquante, retour illisible et image réutilisée. Typage vérifié. 172 tests sur 33 fichiers. Les 27 dossiers de continuité existants ont été relus, soit 182 niveaux sur 28 jeux. Aucun contrat de continuité supplémentaire revendiqué.
- `node verifier.mjs` contrôle les fichiers déposés. Ajouter le chemin de `.sic-iv08` pour comparer les tickets complets aux journaux initiaux. `node comparaisons.mjs` contrôle le premier apprentissage et l’effet du contexte. `node variantes.mjs` régénère les comparaisons. [Extraction](recueillir.mjs) depuis les [observations](observe.mjs) de la session initiale, du correctif et du témoin. Aucune commande d’un pilote n’est injectée.
- Ce crédit était connu du [pilote](../rs05m/README.md). Il est retrouvé par le moteur actif. Cette expérience ne prouve ni que C13 soit nécessaire au crédit, ni que les mécanismes d’accès spécifiques puissent tous être retirés. Le Resolution Summary n’a pas gagné de phrase composée dans cette étape.

**Priorité · RS-09G** · Figer cette révision et mesurer ensemble les sept parcours de développement. Réutiliser SS11. Distinguer les crédits des pilotes retrouvés, les niveaux supplémentaires, les gestes et les expériences. Isoler les premières décisions encore manquantes et vérifier la portée de la relève P14 sur HANO, en dehors de Sinking Star.
