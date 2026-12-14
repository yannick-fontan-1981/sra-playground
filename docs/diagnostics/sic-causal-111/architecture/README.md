# Du principe à la décision dans SIC

[26 fiches détaillées](fiches.md) · [Carte interactive à ouvrir localement](carte.html) · [Dépendances](dependances.csv) · [111 jeux](jeux.csv) · [Lectures BCA](lectures.csv) · [Raccordement et expériences](raccordement.md)

**Recommandation.** Réunir les chantiers autour d’une même question vérifiable. Si je fais ce geste dans ces conditions, qu’est-ce qui doit rester vrai, que dois-je observer, et quelle décision changerait si je me trompais ?

La bibliothèque de cohérences attendues (BCA) donne des raisons d’ouvrir la question. Les opérations P produisent une expérience, une contrainte ou une conséquence vérifiable. Le moteur décide et émet le ticket. Les fonctions communes d’Inner Voice permettent de juger les prémisses et les retours. Le lecteur du dialogue suit le ticket réellement exécuté. Les cinq étapes doivent partager l’identité de la preuve. Un même résultat peut ainsi corriger le prochain choix sans transformer le texte affiché en mémoire du moteur.

## 1. Ce que les 26 opérations ont en commun

L’[audit initial](https://github.com/yannick-fontan-1981/sra-playground/tree/89cd7bcf63ae9db177a5befc5be862e5e4d8e644/docs/diagnostics/sic-causal-111/cartographie) distingue la présence d’un calcul et sa portée. La présente décomposition est une hypothèse d’architecture. **Onze opérations de base et quinze dérivations** suffisent à décrire les 26 fiches dans le modèle proposé. Le caractère minimal de cet ensemble reste ouvert. Une opération de base apporte une information qu’aucune autre opération du modèle ne produit déjà à elle seule.

| Famille et question | Opérations de base proposées | Dérivations possibles | Donnée à transmettre |
|---|---|---|---|
| A · À quoi cette preuve se rapporte-t-elle ? | P03 attribution, P05 origine commune, P24 histoires compatibles | P07 rétention, P08 transfert de rôle | Sujet, portée, parents, validité et ambiguïté |
| B · Que permet de conclure une intervention ? | P04 restauration, P26 réfutation ciblée | P10 obligation créée, P20 effets et information, P29 essais appariés | Facteur modifié, conditions conservées, issues rivales et témoins |
| C · Que pourra-t-on encore faire ensuite ? | P11 viabilité, P18 contraintes conjointes | P06 préparation transmise, P12 rôle intermédiaire, P13 réserve, P14 relève, P16 correction | Suite témoin, contraintes, ressources et état de la recherche |
| D · Quand et pour qui l’effet se produit-il ? | P09 étapes, P19 réception, P22 fenêtres temporelles | P21 attente par détour, P23 réaction, P25 attribution différée | Événement, fenêtre, destinataire, condition de clôture |
| E · Quel choix ce résultat justifie-t-il ? | P31 progrès distinct de la conformité | P02 geste commun, P27 valeur du retour | Obligations couvertes, modèles restants, coût et risque |

Les lettres ne servent qu’au classement des fiches. Les identifiants C01 à C28 restent ceux de la BCA. La distinction entre un socle et une dérivation est indépendante du statut dans le moteur. P05 manque comme opération commune. P10 et P20, également non retrouvés dans leur forme complète, pourraient être construits en combinant d’autres opérations.

### Les six calculs communs à conserver

| Calcul déjà vérifié sur RS‑05I | Responsabilité proposée |
|---|---|
| P01 · Départager des prédictions | Identifier le contraste pour P20 et P29 |
| P15 · Calculer une position accessible | Fournir une approche lorsque P04, P11, P18, P21 ou P22 dépendent de la géométrie |
| P17 · Composer sous conditions | Alimenter les transitions dont dépendent viabilité, échéances, correction et réaction |
| P28 · Interrompre un plan | Appliquer la règle d’arrêt du moteur. Une objection de P26 ne vaut pas à elle seule ordre d’arrêt |
| P30 · Qualifier un retour | Distinguer prémisse manquante, absence d’essai, mesure inconnue, confirmation et réfutation |
| P32 · Évaluer la valeur de l’information | Valoriser les issues prévues à horizon comparable, y compris après retour |

## 2. Pourquoi certaines règles pourraient découler des autres

**Retenir une preuve, puis en borner l’usage.** P03 lie une propriété à un objet. P08 peut alors essayer d’associer un autre objet au même rôle et faire vérifier une prédiction par P30. P07 demande surtout une preuve de comparabilité P04. Une lecture peut rester vraie pendant qu’un changement de commande rend sa réutilisation dangereuse. P05 ajoute la filiation nécessaire pour repérer qu’un seul fait a été recopié dans deux raisonnements.

**Calculer une suite viable une seule fois par contexte pertinent.** Pour un état, un modèle, un but et un horizon, P11 cherche des suites réalisables. P02 intersecte leurs premiers gestes entre modèles. P06 détecte les possibilités gagnées après une préparation. P12 qualifie l’état intermédiaire par la suite qu’il rend possible. P13 projette les besoins en ressources de ces suites. L’absence de solution après épuisement du budget de recherche garde un statut inconnu. La preuve d’absence exige une exploration complète sous les hypothèses annoncées.

**Traiter une attente comme une substitution sous contraintes.** P21 combine la restauration des propriétés hors temps de P04 et la fenêtre de P22. Deux trajets de même durée cessent d’être substituables si l’un consomme une ressource indispensable. P14 applique une contrainte analogue au maintien pendant une relève. La présence d’un destinataire vérifié P19 ne prouve pas que la couverture a été continue.

**Séparer deux équivalences.** Pour P20, deux actions peuvent offrir les mêmes suites pertinentes tout en produisant des observations qui séparent différemment les modèles de P01. Il faut comparer les suites dans le même budget et la même représentation du but. Une simple différence d’animation ne démontre aucun apprentissage. P32 intervient si cette connaissance peut améliorer une décision. P31 vérifie ensuite ce qui a réellement progressé.

**Reconnaître un besoin que le plan a produit lui-même.** P10 croise l’étape P09, la composition P17 et deux interventions appariées P29. Le retrait conjoint de deux blocs qui préserve le succès ouvre la question. Les quatre configurations et le témoin intermédiaire doivent encore montrer que le premier bloc crée la difficulté du second. Une restauration de la position visible ne suffit pas.

### Lire le graphe

Les [42 entrées proposées et 53 appuis facultatifs](dependances.csv) vont du producteur vers l’utilisateur. Les premières désignent les résultats que cette conception demande en entrée. Un autre calcul peut les produire. Les appuis facultatifs interviennent selon le domaine ou la qualité des données. Seules les entrées participent au contrôle de cycle. Les mises à jour du geste suivant ne sont pas des prérequis du geste courant.

| Niveau de calcul, si les entrées communes sont disponibles | Principes |
|---|---|
| 1 | P03, P04, P05, P09, P11, P18, P19, P22, P23, P24, P26, P31 |
| 2 | P02, P06, P07, P08, P12, P13, P14, P16, P20, P21, P25, P27, P29 |
| 3 | P10 |

P30 alimente directement 13 opérations et en atteint 18 avec les dépendances indirectes. P17 en atteint 14, P11 en atteint 6 et P04 en atteint 5. Ces ensembles se recouvrent. Ces nombres décrivent notre proposition. Ils ne mesurent ni les victoires ni la fréquence réelle dans le moteur. P05 est une exigence de traçabilité transversale même quand une décision locale peut fonctionner sans elle.

## 3. Revenir aux jeux et aux preuves

| Matériau | Résultat vérifié | Ce qu’il permet de conclure |
|---|---|---|
| Cartographie de RS‑05I | 111 jeux, 720 niveaux. 102 jeux ont au moins un lien proposé vers les 26 | Localiser les tests. Les neuf autres restent rattachés uniquement à des calculs communs dans cette cartographie |
| [Campagne F](../../sic-bca-experiment/inventaire/README.md) et [extraction](../../sic-bca-experiment/extraction-109/README.md) | 113 lectures et 138 témoins sélectionnés, 109 jeux. RLAI et RSRV sont hors F | 48 lignes sur 32 jeux partagent le jeu et au moins un code C avec une fiche incomplète. Le critère est volontairement faible |
| [Décisions de RS‑05I](../../sic-raisonnement-symbolique/rs05i/RESULTATS.md) | 22 décisions changent après retrait dans six jeux. Onze retraits de l’option Undo conservent le geste | Effet local documenté sur une décision. L’intérêt causal de P27 sur ces onze cas reste à établir |
| [Matrice de RS‑05K](https://github.com/yannick-fontan-1981/sra-playground/blob/d58d99b258eae40699a07098cdefe6d73e3eafa8/docs/diagnostics/sic-raisonnement-symbolique/rs05k/RESULTATS.md) | 54 jeux avec détection C01, 84 applications communes à sept colonnes sur COMB et TEQU, 78 confirmations locales | Séparer détection, proposition, emploi et confirmation. Les 21 colonnes vides sont hors mesure. Aucune attribution rétroactive des décisions de I à K |

Les neuf jeux sans fiche incomplète associée sont CD82, CGWL, COMB, PIPE, PRTL, SELE, SS02, TRIA et WA30. COMB illustre une limite utile. K a effectivement employé une expérience sur ce jeu. Cela invite à étudier P26 et P11 sur COMB. Il serait prématuré de les ajouter comme explications établies de sa réussite. P29 reste sans jeu attribué.

**Quelques vérifications qui changent l’interprétation**

- **ONDE**. Les lectures F A39 et L6 A44 ne partagent aucun code C avec les fiches P07 et P08. Le retrait de C08, C13 ou C25 affecte pourtant le geste 4 du L2 de I. Un rapprochement textuel manquerait cette décision.
- **GABA**. Le témoin L1 A1 recoupe P18 via C07 et comprend une attente enregistrée. Il faut établir si l’attente a contraint le choix. Parmi les 138 témoins, cinq seulement renseignent une attente distincte et seul GABA L1 A1 cumule cette mention avec notre recoupement.
- **LP85**. Les retraits indépendants aux gestes 36, 38 et 39 du L8 rendent observable l’usage d’une information d’une autre stratégie. Les 35 essais écartés à chaque geste représentent trois décisions documentées.
- **SIGN**. L6 A271 recoupe P21 via C12. La vérification à faire porte sur l’échange de boucles en conservant la phase, les ressources et la suite. Une périodicité seule ne qualifie pas cette substitution.

Les rapprochements utilisent les affectations P–jeu et P–C de la cartographie précédente. Les instants de F ne sont jamais joints à I ou K par numéro de geste. Les 44 autres occurrences des extraits restent hors des 138 témoins. Les associations sont des pistes rétrospectives. La présente passe n’a pas lancé de nouvelle campagne autonome des 111 jeux.

## 4. Préparer la réunion des chantiers

Le [contrat de raccordement](raccordement.md) décrit l’ordre d’échange, les responsabilités, les essais réalisés et les critères d’entrée dans le moteur. La priorité est de partager les preuves et les objections, puis de généraliser le jugement de viabilité. La branche de remise ne contient que l’audit. Les travaux expérimentaux antérieurs sur les jonctions restent séparés.

Le point décisif pour la suite est de savoir **si retirer un fait à monde inchangé change la prochaine décision**. FITE offre un cas où la préparation physique peut suffire. LP85 fournit un cas où le partage de la preuve a déjà modifié un choix. COMB et TEQU permettent de vérifier la traçabilité de l’expérience commune de K. Les réponses peuvent différer et restent à mesurer pour chaque nouveau mécanisme.
