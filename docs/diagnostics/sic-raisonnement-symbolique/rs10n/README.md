# RS-10N · Prouver une relève après interruption

**HANO, SIC actif depuis L1** · Les trois vues atteignent les quatre crédits de référence en **60 gestes** chacune, répartis en 6, 10, 14 et 30. Le trajet ordinaire a la même empreinte que [10G](../rs10g/README.md). Le progrès est le remplacement d’une recherche spécialisée et la distinction entre deux propositions sur la même place. Le moteur peut expliquer sa réutilisation et réfuter sa permanence. Aucun crédit ni geste gagné sur ce parcours.

La [prévision](PROTOCOLE.md) a été fixée dans `8c6000df8`. Les trois parcours du [registre](parcours.json) utilisent le moteur `667fc2c94f87e035a28f76a653c991cc3d5690d1`. Aucun nouvel essai du catalogue entier. La [référence ordinaire](avant.json) est celle de `c921bd556`, lot 19 de 10G. Ces observations portent sur le moteur natif, sans qualification du site.

## Ce qui déclenche le raisonnement

| Question de la bibliothèque | Observation minimale utilisée ici | Ce que le test permet de conclure |
| --- | --- | --- |
| C04 · Conservation | Une largeur mesurée et une transformation de cette pièce | La sélection et la prévision de dépôt portent sur le même membre exposé. Le retour confirme l’ordre des piles. |
| C06 · Exclusivité | Deux demandes portent sur la même place délimitée | Poser la petite pièce sur celle que l’on veut transférer en empêcherait la prise immédiate. |
| C19 · Substitution | Un occupant en contact et un autre membre compatible | La relève devient prioritaire seulement si un seul candidat peut recevoir toutes les autres demandes, si le stationnement est unique et si les largeurs répondent au but. |
| C27 · Minimalité | Un but partiellement satisfait, avec une contribution présente et une autre manquante | Le plan doit respecter la partie fixée et justifier le rétablissement de ce qui est déplacé. |
| C21 et C28 · Composition et condition requise | La sortie d’un geste peut fournir l’entrée d’un autre. Cette entrée manque encore pour C28. | Une libération possible et une obligation de réparation sont deux motifs distincts. |
| C09 et C24 · Usage et origine | Une place vient de se libérer, le nouveau geste la vise et les deux observations sont retrouvées | Le retour réel après dépôt sert dès la proposition suivante. Le lien est perdu avec un autre emplacement, une source périmée ou une frontière. |
| C05 · Continuité | La sortie du premier membre et l’entrée d’un autre concernent le même contact | La vacance mesurée contredit la continuité. Une lecture absente conserve une incertitude. |

Le [lecteur](../../../../src/sic/support-transfer.ts) n’utilise aucune identité de jeu pour décider. Il conserve le contrôle des points et des surfaces. [P11](../../../../src/sic/inner-voice-viability.ts) assure le parcours commun pour lui et pour l’apprentissage des déplacements d’appui. Le [modèle des transitions](../../../../src/logos-engine/ordered-support-search.ts) fournit les transferts légaux et une préférence à égalité de coût. Un refus ou une sélection déjà engagée ne contraignent que la première couche. L’agenda s’arrête aussi quand il est vide, y compris sous profondeur non bornée. La préférence C06 et C19 existait déjà en 10G. La migration la conserve.

## Ce qui a été mesuré

- Sur la vue ordinaire, C06 et C19 sont toutes deux envisageables à 26 des 30 décisions. Seules deux prévisions remplissent les conditions de priorité et sont suivies des deux dépôts annoncés. P09 relie 30 sélections à 30 dépôts. Seul le dépôt peut certifier la libération.
- Au L3, la pièce de largeur 7 quitte le premier emplacement au geste 22. Au L4, elle quitte l’emplacement supérieur au geste 52. La pièce de largeur 15 est sélectionnée aux gestes 23 et 53 et prend la place aux gestes 24 et 54. L’appui inférieur de largeur 19 reste en place au L4. Les deux prévisions pointent donc vers des emplacements distincts.
- Le [raccordement à P06 et P14](../../../../src/sic/support-replacement.ts) relie cinq observations. Occupation initiale, sélection sans lecture fiable de la place, vacance, nouvelle sélection sans lecture, occupation finale. Six fois sur les trois vues, remplacement et rétablissement sont confirmés et le maintien continu est réfuté. Le remplacement concerne l’occupation du contact. Il ne prouve pas le maintien d’un autre effet à distance.
- Le miroir change le côté visé et les clics. La seconde transformation déplace les pixels, allonge les formes dans la marge et recode la palette. Les clics sont retransmis au jeu par la transformation inverse des points. Chaque essai part de L1 avec un seul worker et les limites du parcours ordinaire. Il s’agit de variantes d’un jeu et de deux contacts, donc de six mesures liées.
- [Verbalisation](../../../../src/sic/choice-ordered-support-rationale.ts) · Le lecteur fournit les deux largeurs et les lieux de la dépose précédente. Le compositeur construit les groupes nominaux et la proposition au passé. Les [retraits](retraits.json) contiennent le rendu. Sans la preuve de l’accès ou sans C24 cette proposition disparaît. Ce contrôle couvre le certificat de choix et sa composition linguistique. Il ne couvre ni le rendu web ni les autres phrases du résumé.

## Effets séparés

Les [720 retraits locaux](retraits.json) masquent une cohérence avant chaque décision sur les trois vues, à état acquis identique. Les lignes se chevauchent. Une suspension concerne la proposition du lecteur. Elle ne prédit pas l’échec du jeu après intervention d’un autre lecteur.

| Retrait | Par vue sur 30 décisions | Effet |
| --- | --- | --- |
| C04 | 30 | Proposition suspendue |
| C27 | 19 | Proposition suspendue |
| C28 | 16 | Proposition suspendue |
| C21 | 4 | Proposition suspendue |
| C09 | 3 | Proposition suspendue |
| C24 | 2 | Même commande, lien causal et phrase antérieure absents |
| C06 ou C19 | 2 chacune | À budget complet, même commande et perte de la justification de priorité. Sur les six cas, cinq recherches coûtent deux états de plus et une reste à égalité. |

Les deux calculs ordinaires examinent 17 et 20 états, contre 19 et 22 sans priorité. Le miroir donne 18 et 21 contre 18 et 23. La géométrie allongée reproduit les coûts ordinaires. Si le budget est resserré après coup au nombre d’états examinés avec priorité, retirer C06 ou C19 fait perdre cinq témoins sur six. Une borne encore plus basse coupe aussi la recherche prioritaire. Le plafond normal de 65 536 états n’a jamais été modifié dans les parcours. Le retrait de C05 au retour suspend le jugement de continuité seul. Celui de C19 au retour suspend également l’identité et l’effet.

## Épreuve indépendante

- [Parité](parite.mjs) · 3 390 situations, 33 900 comparaisons avec un parcours direct réservé au test. Identité des chemins, des états examinés et des deux arrêts sur borne. 15 891 témoins, dont 336 buts déjà atteints. On compare ici les algorithmes avec les mêmes préférences. Une préférence arbitraire peut aussi ralentir la recherche.
- [Conditions d’activation](situations.json) · 6 429 distributions et cibles avec trois ou quatre supports et trois à cinq pièces. Toutes les répartitions de chaque taille sont énumérées. C06 et C19 sont présentes ensemble dans 6 354 cas. La priorité est justifiée dans 114. Les 114 conservent le même premier geste et la même longueur minimale. La recherche examine moins d’états dans 97 cas, autant dans 17, davantage dans aucun. Total de 47 437 états contre 54 995. Sur les 516 autres préférences initiales légales, 513 demandent davantage d’états que la priorité proposée, trois autant. Ces projections vérifient le modèle, sans apporter de nouveaux crédits physiques.
- Le [test de contact](../../../../tests/sic-support-replacement.test.ts) change les largeurs et les positions et couvre l’équivoque, la contradiction, le lien périmé ou absent. [Le contrôle de continuité](../../../../scripts/sic-support-replacement-continuity.mjs) compare les propositions actuelles aux 60 commandes archivées et protège les L3 et L4 en plus du L1 historique. Six corruptions ciblées sont rejetées.
- Contrôles du lot · TypeScript, 1 229 tests dans 213 fichiers, 202 niveaux de la cohorte historique et compléments SMLP et HANO. Les trois parcours documentent 180 tickets, 90 clôtures et six relèves.

## Reproduire sans lancer un jeu

Depuis la racine, exécuter `node docs/diagnostics/sic-raisonnement-symbolique/rs10n/verify.mjs`, puis les scripts voisins `situations.mjs` et `parite.mjs`. Le premier relit les observations, les gardes, les décisions et les retours. Il compare les retraits au registre figé. Le dernier retour de chaque parcours ne fournit pas d’image de décision suivante. Seule sa frontière officielle est utilisée.

Pour une nouvelle capture sur un moteur différent, produire un fichier de points par `rs10g/points.mjs`, l’indiquer à `RS_POINTS`, charger `observer.mjs` et utiliser `RS_VIEW` avec `native`, `mirror` ou `extended`. [L’archivage](archive.mjs) contrôle les traces avant de produire les témoins compacts. L’observateur de 10G conserve ses points d’origine par défaut.
