# RS-10V · Quand un mécanisme connu cesse de répondre

**Verdict** · Sur HDLE L4, la position de la pièce verte suffit à empêcher ou à rétablir ensemble les deux transformations. Le témoin de départ, la position décalée d’une case, celle décalée de deux cases et le retour à une case produisent respectivement 0, 2, 0 et 2 effets. L’essai direct haut, droite, activation réussit en trois gestes depuis la première image du L4, sans échec préalable. Ce résultat établit un déblocage local. Le niveau n’est pas gagné.

## Où le raisonnement actuel s’interrompt

Dans la [partie de référence](../rs10t/receipts/HDLE.json.gz), GSR accède au L4 depuis le L1 en 82 + 56 + 70 gestes. La première image du L4 a l’empreinte `a35869b485e43741`. La première panne arrive **avant la planification**.

- Le [lecteur](../../../../src/sic/handle-observations.ts) repère quatre corps et trois cibles. Un dessin bleu se superpose à une bordure bleue et il manque aussi des poignées. [Le contrôle d’entrée](../../../../src/sic/handle-study.ts#L80-L95) exige un inventaire complet. Les relations locales encore fiables sont ainsi perdues. La présence d’une cible occultée reste une hypothèse sur image seule.
- Même avec un inventaire complet, [le planificateur](../../../../src/sic/handle-transform.ts#L267-L279) demande une seule pièce sur un support pour essayer une transformation. [Le retour](../../../../src/sic/handle-transform.ts#L36-L89) attend la stabilité des autres pièces. L’observation de plusieurs effets simultanés exige de distinguer leur mesure commune de leur attribution individuelle. Ces gardes sont ultérieures au premier refus.
- Le premier essai est produit par `sic_test_prepared_effects`. GSR soumet la même commande au geste suivant devant une image identique. Les 23 activations des 240 gestes du niveau gardent l’image stable. Ce sont des tentatives de plusieurs stratégies, pas 23 diagnostics de collision.

## Raisonnement à partir des observations

L’[historique](visible-history.json.gz) contient 208 images accompagnées des commandes publiques précédentes et la première image du L4 sans sa commande. [Le lecteur expérimental](visible.mjs) extrait 50 déplacements seuls, 15 couplages en poussée et deux quarts de tour concordants aux gestes 87 et 104 du parcours (L2, gestes 5 et 22). Le dessin commun est visible dans 57 lectures, ce qui ne fait pas 57 rotations. Les quatre autres changements de marques non identifiés comme rotation restent sans attribution. Le motif exact du support de la bleue ne figure dans aucune lecture antérieure reconnue.

La poignée située à gauche devrait se trouver au-dessus de la pièce après un quart de tour. Il suffit de transformer les décalages des poignées par rapport à leur support. Sur la première image une pièce y est déjà visible. Une détection de trajectoire continue ne fait aucune prédiction supplémentaire ici. La [physique du jeu](../../../../src/games/hdle/engine.mjs#L315-L338) a servi séparément à vérifier le mécanisme. Le corps brun reste sur place. La collision concerne une poignée projetée et un corps voisin. Une poignée peut partager la case avec un acteur ou une autre poignée. Même après avoir poussé la verte, son propre point de prise reste sur l’ancienne case.

### Conditions minimales et conséquences

| Relation visible ou déjà établie | Présupposition ouverte | Décision à contrôler |
| --- | --- | --- |
| Même support et même entrée, au moins une transformation comparable | C01, C04 et P08 suggèrent un invariant de rôle | Réappliquer la relation dans le repère actuel. Suspendre la projection si deux rotations restent compatibles. |
| Deux usages d’un même emplacement, sans cohabitation établie pour ces rôles | C06, exclusivité possible | Comparer les types des occupants. Conserver l’alternative d’une superposition licite. |
| Résultats différents annoncés pour une commande disponible | C13 et P26, mise à l’épreuve locale | Un échec réfute « fonctionne toujours ici ». Conserver l’effet établi ailleurs et le cas où l’effet est conditionnel. |
| Deux supports susceptibles de réagir à la même commande | C23 et P18, hypothèse d’admission commune | Tenir séparées les hypothèses d’effets indépendants, d’un seul mécanisme inactif et de refus du groupe. Chercher un effet partiel. |
| Retour stable, obstacle lié à l’emplacement et moyen de le déplacer | C26, C21, C28 et P06 | Produire la condition manquante, vérifier sa présence, puis réessayer la même commande sur les mêmes supports. Distinguer possibilité créée et possibilité utilisée. |
| Une opération déjà prête et une autre gênée | C27 et P11, préservation | Écarter les dégagements qui créent un autre conflit. Choisir le moindre coût parmi les préparations encore viables. |
| Deux états atteignables où une seule condition varie | C11 et P29, contrôle causal | Comparer le vecteur d’effets, restaurer la condition, contredire une hypothèse qui avait fait une prédiction différente. |

Ces liens décrivent la cible. Dans ce diagnostic les ouvertures réellement appelées sont C06, C13, C23, puis C26, C21, C28 et C24 lors de la citation de la préparation. Les principes effectivement employés sont P06, P18, P26 et P29. Les autres lignes sont des pistes de raccordement. En particulier C23 n’énonce pas une loi d’atomicité et C25 ne permet pas de conclure qu’une règle connue s’applique partout.

**EBG** · Conserver la relation entre le support, l’entrée, les emplacements requis, les types d’occupants et le groupe d’effets. Réidentifier chaque rôle visible, y compris le rôle de l’obstacle. La couleur, la position, le niveau et la séquence de gestes ne doivent pas être des conditions de réemploi. Si l’histoire de la transformation est incertaine, préférer une première mesure de faible coût. Une absence de changement visuel peut également être une observation incomplète ou un effet différé.

## Comparaison contrôlée

[Proposition et retraits](contrast.json) · [prédiction inverse fixée avant mesure](CONTRE-EPREUVE.md) · [observations de la contre-épreuve](reversal.json).

Les deux [séries](observations.json.gz) [d’essais](reversal.json.gz) utilisent le moteur local du jeu et ses images publiques, indépendamment de la partie GSR. Leur première image coïncide pixel par pixel avec celle du parcours continu. Les deux séquences portent sur le L4 isolé. La première déplace seulement l’acteur puis la pièce, contrôle le retour et conserve un cas où l’acteur reste sur l’ancienne case. La seconde exécute la proposition en trois gestes, puis le contre-exemple annoncé. Les commandes d’annulation et de repositionnement sont des manipulations expérimentales. Elles ne sont pas imputées à une victoire.

| Position de l’obstacle | Futur contact brun | Nouveau contact bleu | Effets observés à l’activation |
| --- | --- | --- | --- |
| Départ | gêné | libre | aucun |
| Une case à droite | libre | libre | les deux |
| Deux cases à droite | libre | gêné | aucun |
| Retour à une case | libre | libre | les deux, même image finale |

P29 compare les acteurs et la sélection, les supports, les autres corps et tous les pixels à l’extérieur de la pièce déplacée et de ses prises. Le cas de l’acteur resté sur place ne satisfait pas cette comparaison et reste une observation séparée. Le déplacement de la pièce inclut celui de sa prise, ces deux facteurs ne sont pas variés indépendamment. La projection bleue est acquise lors de la première expérience. Elle ne faisait pas partie du savoir disponible à l’arrivée au niveau.

Sans preuve de rotation, avec un exemple contraire, sans couplage en poussée ou sans commande d’approche reconnue, la proposition disparaît. Retirer C23 laisse la première proposition inchangée. Après observation des deux effets, le calcul conjoint limite à une seule des trois positions la compatibilité présumée. Considérer seulement la zone locale ou cacher l’effet distant en conserve deux. Le test inverse réfute les effets indépendants tels que prédits. Il n’exclut pas toutes les autres explications imaginables. Les retraits de règles nécessaires au chemin de calcul mesurent des dépendances du prototype. Ils n’établissent pas un gain causal de niveaux.

Le module [interference.mjs](interference.mjs) n’importe aucun jeu. [Le lecteur](visible.mjs) traite les déplacements élémentaires, les quarts de tour et un contact voisin dont la destination est exposée. Il émet une hypothèse même sur un inventaire incomplet. Les corps sont les occupants examinés pour le conflit. L’apprentissage autonome de la table des compatibilités et la gestion de plusieurs conflits restent à faire. [Le second calcul](reversal.mjs) est une comparaison sur le domaine expérimental de trois positions. Il ne constitue pas un planificateur de jeu complet.

Pour relire les traces avec Node 24, depuis la racine du dépôt, exécuter les deux commandes ci-dessous. Elles n’ouvrent aucun jeu.

```sh
node docs/diagnostics/sic-raisonnement-symbolique/rs10v/contrast.mjs
node docs/diagnostics/sic-raisonnement-symbolique/rs10v/reversal.mjs
```

## Prochaine étape de GSR

Conserver les faits locaux quand l’inventaire est partiel. Avant toute répétition identique, proposer les changements visibles qui permettraient de départager les modèles gardés en mémoire. Le premier critère sur le parcours depuis le L1 est le déblocage effectivement observé dans les tickets, avec conservation des crédits précédents. Le second est la résolution officielle du L4. Mesurer séparément une situation qui tolère le chevauchement et une autre famille où un effet partiel reste possible. Ne donner à une explication verbale que les faits réellement retenus dans la décision.

Cette étape est cantonnée au diagnostic sur la branche `feat/gsr-rs10v`. Aucun changement des règles du jeu, du site ou des décisions publiées. La [PR 357](https://github.com/yannick-fontan-1981/sra-playground/pull/357) concerne la réutilisation des mesures de développement. Sa branche `feat/gsr-livraison-developpement` a été poussée en `e1d02a94d5464ad639d4aff321cf8aaa539cd0f2` et intégrée en `4b3b0432f7d4006a8085b0dcb0615aa1d49ac2a0`, arbre commun `a5edf6e3c884899018ceb00c5f670d6ceba25e48`. Les contrôles stricts et de continuité ont réutilisé les parties sur la PR et sur main. La nouvelle interface comportant HDL2 a eu son contrôle Chromium PRSM. Le site GSR publié initialement en version 413 a entre-temps évolué vers la version 414, source Sites `388f0cd50ad3dc017b70b0fc08c02057296585da`. La PR 357 ne modifie aucun fichier de l’application servie.
