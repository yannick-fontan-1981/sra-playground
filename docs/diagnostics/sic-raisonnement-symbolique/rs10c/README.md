# RS-10C · Conserver la conclusion d’une expérience après annulation

[Protocole](PROTOCOLE.md) · [Reprises invalides avant la correction](avant.json) · [Parties ordinaires](parcours.json) · [Comparaisons](controle.json) · [Tickets et preuves conservés](observations.json.gz) · [Vérification](verify.mjs)

**P07** relie le jugement d’Inner Voice à la provenance **C24**. La [reprise commune](../../../../src/sic/inner-voice-return.ts) exige une relation confirmée dans la portée retrouvée, une observation antérieure, la réponse de l’essai et un état de reprise distinct. Le [calcul de filiation P05](../../../../src/sic/inner-voice-lineage.ts) relie chaque prémisse à ses lectures. Deux lectures étayant la même prémisse sont des alternatives. Une lecture utilisée à plusieurs endroits garde une seule origine. Le nouveau plan est recalculé.

Pour les [compteurs](../../../../src/sic/conditional-experiment.ts), la séparation des modèles par C13 et l’accord du retour avec la prédiction doivent encore être attestés. Pour le [circuit](../../../../src/sic/pressure-return.ts), le relâchement C25 est suivi d’une comparaison des deux omissions avec la configuration complète. Seules les observations qui justifient ces comparaisons figurent dans la reprise. L’état du circuit, les charges et les positions proviennent de la situation restaurée.

## Parcours natifs ordinaires depuis L1

Les commandes du moteur `b0bf657f5aa762f1eb77e765cddb79774f51a7d8` sont identiques aux références [10A](../rs10a/README.md) et [09U](../rs09u/README.md). RLAI garde ses six niveaux en 16 gestes, RSRV ses six en 18 et SS10 les deux niveaux visés en 73 puis 61 gestes. Aucun ne demande d’annulation. Ces parties protègent les acquis. La mesure causale vient des expériences ci-dessous.

## Se souvenir ou oublier à retour physique identique

On reprend les 19 configurations connues de [05F](../rs05f/README.md) où une annulation était utile. Chaque variante de salle commence au premier niveau du laboratoire. Le plafond commun vaut le coût antérieur avec retour plus deux gestes. Un contrôle retire uniquement la réponse comme origine dans P07. Le plateau est restauré dans les deux cas. Dans chaque paire, les mêmes deux premiers gestes amènent à la même image. La première commande suivante diffère dans les 19 paires.

| Salles sélectionnées | Preuve conservée | Réponse retirée | Câblage opposé sans annulation |
| --- | --- | --- | --- |
| RLAI | 9 sur 9, 37 gestes | 1 sur 9, 55 gestes | 9 sur 9, 19 gestes |
| RSRV | 10 sur 10, 43 gestes | 1 sur 10, 63 gestes | 10 sur 10, 23 gestes |

Les cumuls incluent les échecs. Sur les deux réussites communes, RLAI graine 9 et RSRV graine 28, l’oubli entraîne une deuxième exploration suivie d’une deuxième annulation. Quand il ne reste que deux gestes, l’agent poursuit sans essayer d’annuler et trouve la sortie. Le savoir conservé fait gagner deux gestes dans chaque cas. Le choix des salles permet d’étudier un mécanisme connu. Il ne permet pas d’estimer un taux de succès sur un échantillon inédit.

## SS10 L2, un autre type de relation

Le [laboratoire](laboratoire.mjs) rend de nouveau accessible le test facultatif de la première plaque. Ce choix expérimental coûte 24 gestes par rapport à la sortie ordinaire. Les deux essais ont les mêmes 73 gestes au premier niveau et le même préfixe jusqu’au geste 62 du deuxième.

| L2 | Ce qui est acquis |
| --- | --- |
| 12 | Une plaque occupée, porte fermée. |
| 46 | Deux plaques occupées, porte ouverte. |
| 61 | L’autre plaque seule ne suffit pas non plus. L’annulation coûte un geste, le rétablissement par trajet en coûte 23. |
| 62 | Le contrôle d’annulation retrouve la grille avant le retrait. |
| 63 | Avec la preuve, le ticket cite les gestes 12, 46, 61 et la reprise. Le pousseur est sélectionné pour la sortie. Sans la réponse du geste 61, le moteur retire encore la caisse. |

Avec le savoir, les commandes retrouvent les 85 gestes du [parcours 05G](../rs05g/README.md). Dans le contrôle avec oubli, chaque retour efface l’effet du relâchement dans la nouvelle décision. Le moteur répète 45 fois le couple retrait et annulation et atteint le plafond de 150 gestes. Cette boucle concerne l’expérience forcée. Elle motive P27, chiffrer explicitement le risque d’un retour dont le savoir ne serait pas utilisable.

## Vérifier

Dans ce dossier, `node verify.mjs` contrôle les six défauts initiaux et les 20 reprises utiles sans rejouer les sessions. Les 41 retraits locaux de sources suspendent les conclusions qui en dépendent. Masquer C24 dans le calcul de filiation suspend également les 20 reprises. Ce dernier contrôle porte sur le calcul seul. Les comparaisons physiques retirent la réponse dans P07. Les [tests](../../../../tests/sic-inner-voice-detour.test.ts) vérifient aussi le maintien d’une prémisse disposant d’une autre preuve. Le typage, 968 tests ciblés et la continuité des 202 niveaux protégés passent.

Les [essais sur compteurs](compteurs.mjs) et le circuit utilisent le service natif. Pour les reconstruire dans un dossier vide, donner le fichier de sortie JSONL à `compteurs.mjs` sous le nom `cards.jsonl`. Lancer `laboratoire.mjs` avec la variable RS_CIRCUIT successivement à `ordinary`, `probe` et `forget`, et les arguments `SS10-<mode>.json full 2 SS10`. [L’archivage](archive.mjs) attend le SHA du moteur dans un fichier accolé à chaque sortie avec le suffixe .sha et prend le dossier comme argument. L’identité de la règle sous-jacente après une annulation reste une hypothèse de ces environnements. Les épreuves ne démontrent pas la détection d’un changement invisible au retour. Aucune phrase nouvelle n’est comptée.
