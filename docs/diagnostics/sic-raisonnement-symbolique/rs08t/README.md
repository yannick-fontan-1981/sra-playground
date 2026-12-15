# RS-08T · Vérifier l’usage d’une sélection avant de la tenter

**Aucun niveau supplémentaire.** [Protocole préalable](PROTOCOLE.md) · [Parcours et empreintes](resultat.json). SIC actif, un travailleur par jeu, depuis L1, sans réinitialisation ni annulation. Les 552 commandes couvrent uniquement les six niveaux ci-dessous.

| Parcours | Référence | 08T | Résultat |
| --- | --- | --- | --- |
| SS15 L1 à L3 | 08S · 45, 31, 68 | 45, 31, 68 | Même trace et mêmes décisions |
| SS15 L4 | 08S · 240 | 240 | Plafond dans les deux cas |
| SS09 L1 et L2 | 06M · 133, 35 | 133, 35 | Mêmes commandes et empreintes des retours |

## Quelle explication sert à décider ?

Si le modèle que l’on cherche à apprendre exige deux pièces déjà visibles, le changement du marqueur de contrôle ne peut pas fournir la paire absente de l’image initiale. Le moteur partage désormais le contrôle de cette condition entre la proposition et l’apprentissage. La présence de la paire ne prouve ni le changement d’acteur ni la réussite de la couverture. L’apprentissage attend toujours le retour du jeu.

Inner Voice examine ce que les réponses à C13 permettraient de faire dans le budget disponible. Si une autre mesure reste possible, par exemple essayer une direction avec le nouvel acteur, le changement de contrôle garde de la valeur. Le refus ne vaut que pour cette proposition. Un trajet peut requérir exactement le même clic. P32 sert à comparer les usages, P06 transmet le rôle et P11 reste partiel. La vérification d’une condition nécessaire ne garantit pas la viabilité d’un plan complet.

## Résultats et limites

- Sur les [71 sélections antérieures](historique.json), l’examen de l’image précédant la commande trouve 47 paires de pièces incompatibles, 14 lectures du sol insuffisantes, 5 configurations d’interrupteurs incompatibles et 5 défauts de liaison univoque à la porte. Les deux versions du lecteur donnent 71 fois le même résultat après sélection, aucune acquisition de ce modèle.
- Sur SS15 L4, les sélections exploratoires passent de 71 à 4. Les gestes 47, 49, 51 et 53 permettent les mesures de direction aux gestes suivants. Au geste 55, le clic reste identique pour un autre motif. Au 56, le moteur se déplace au lieu de revenir au contrôle précédent. Les allers-retours immédiats par sélection passent de 33 à 0 et les continuations restent à 41. **Les répétitions du même couple image et commande augmentent de 43 à 88.** Une meilleure sélection locale ne suffit donc pas à mieux exploiter le budget.
- Sur SS09 L2, le premier clic conserve une acquisition positive confirmée par le retour. Le geste suivant mesure le mouvement. [Les comparaisons locales](contrastes.json) couvrent 173 propositions examinées dans la nouvelle partie SS15 et une dans SS09. Retirer C13 ou limiter le budget à un geste ferme les cinq propositions retenues. Une règle directe disposant des mêmes informations fait les mêmes choix sur cet échantillon. Aucun avantage propre ni remplacement complet d’un moteur spécialisé n’est démontré.
- Dans les [deux traces reconstituées](pivot.json), le motif diagonal apparaît sur l’appui isolé après la même commande de direction au geste 158 au lieu de 222. La zone de la porte reste inchangée pendant ces transitions. L’effet arrive 64 gestes plus tôt, sans preuve que le moteur ait anticipé le déplacement ou sache le réutiliser.

## Vérifications

Moteur des parties 5c145501. La correction ultérieure du retour sur grille invalide dans registerCoverage a été contrôlée par typage, tests et réexamen local des acquisitions ci-dessus. Les parties autonomes n’ont pas été relancées après cette correction. 144 tests ciblés puis 8 dans le fichier de couverture dont 3 nouveaux, soit 147 distincts. Deux dispositions transformées, ambiguïté, contradiction et budget court. Continuité sur archives de 182 niveaux dans 28 jeux. Aucune nouvelle campagne des 111 jeux.

Avec les journaux locaux dans .sic-iv08, [frames.mjs](frames.mjs) construit une fois les images historiques. Exécuter ensuite avec Node 24, depuis la racine, les scripts [contrast.mjs](contrast.mjs), [verify.mjs](verify.mjs) et [pivot.mjs](pivot.mjs) de ce dossier avec .sic-iv08 pour argument. La reconstitution des images à commandes fixées vérifie les empreintes sans nouvelle recherche. Les résultats compacts sont versionnés.

## Suite

Distinguer déplacement, échange et simple modification d’aspect. Éprouver sur une autre disposition la relation qui prédit la nouvelle position du motif et ses conséquences sur les appuis. Identifier quel lecteur spécialisé peut céder sa place à ce calcul commun. Comparer les commandes et les répétitions à information égale.
