# Reprendre un sous-but après une transition mesurée

Le moteur expérimental `dda787ee` confirme la première préparation de SS08 N6. Le niveau reste ouvert. SS09 à SS25 sont réservés. Le cycle porte sur la transmission d’une preuve entre la perception, la comparaison du retour et l’autorisation de l’action suivante.

## Où le raisonnement recommençait

Les cinq premières victoires depuis N1 utilisent 241 commandes. En N6, le retour de révision 272 associe deux surfaces à une commande et mesure leur apparence inactive puis active. La première préparation propose quatre mouvements. Son premier ACTION2, depuis la révision 273, atteint la commande. À la révision 274, la pose des acteurs, la porte et les deux signatures actives correspondent aux faits déjà mesurés. Le décodeur classe cependant les deux motifs uniformes comme des aperçus, et son contrôle de projection échoue. Le comparateur général rejette ce retour. La suite préparée disparaît et un trajet vers une destination fait quitter la commande. Le retour physique vient d’être enregistré comme un contre-exemple de mouvement alors que le désaccord porte sur l’interprétation de la surface.

Le correctif attache chaque paire d’apparences au site, au contrôleur et au reçu du changement réellement observé. La vérification qui suit l’action et celle qui précède la prochaine utilisent la même paire. Une apparence inconnue rend la décision au décodeur habituel. Une apparence mesurée dans la phase opposée contredit la prévision. Les preuves de position, de porte et d’occupation sont vérifiées indépendamment.

La préparation confirmée utilise quatre mouvements et deux sélections d’acteur. Les retours de révisions 274, 275, 277 et 279 confirment les quatre mouvements. Le sous-but suivant peut alors être évalué sur sa propre observation.

## Boucle de variation

1. Un échec de développement fournit un cas rejouable et une décision observable à faire varier. Le premier catalogue d’essai permet de varier la vérification avant le geste, la comparaison après le geste et le sens de la transition dont on réutilise la preuve.
2. Le moteur essaie un changement à la fois. Il essaie ensuite leurs combinaisons, y compris lorsque le premier changement seul est neutre. L’ordre d’exploration donne la priorité aux parents qui résolvent davantage de cas.
3. Chaque variante reçoit les mêmes situations et les mêmes budgets. Une victoire antérieure perdue écarte la variante de la succession. À nombre de victoires égal, le coût est comparé sur les cas gagnés par les deux politiques. L’archive conserve les politiques dont la couverture et le coût ne sont pas dominés par une autre.
4. Le cycle suivant commence avec le meilleur candidat. Il rejoue en premier les échecs du cycle précédent, ajoute de nouveaux cas et conserve les anciennes réussites comme contrôles. La boucle s’arrête au plafond de cycles, quand toutes les situations d’apprentissage sont résolues ou quand le catalogue de mutations stagne au cycle suivant.
5. Une fois le choix arrêté, le moteur compare son candidat à la référence sur deux familles de transfert. Il faut un gain dans les deux, aucune perte et aucun geste en violation. Le rejeu des jeux de développement commence ensuite au niveau 1, sur le SHA exact, avec les mêmes budgets pour les deux bras.

Le score généré porte sur l’exécution d’un sous-but déjà formulé. Les mondes déterminent la phase physique, la livraison et l’expiration du budget. L’agent dispose d’un geste d’inspection payant. Le relais entre postes change le site concerné. L’actionneur retardé peut présenter une phase différente de celle attendue immédiatement après la commande. La validation générique porte sur ces familles construites, avec 11 gestes par épisode. Les niveaux natifs ont leur propre score.

## Résultats

Sur la graine 133729, le premier cycle explore 18 politiques, réparties sur un parent initial, cinq mutations simples, huit combinaisons doubles et quatre triples. Le candidat qualifié réutilise les deux états mesurés avant et après un geste, quel que soit le sens de la transition d’acquisition. Il gagne 9 728 épisodes d’apprentissage sur 10 000, contre 6 640 au premier parent. Au cycle suivant, 272 échecs repassent en tête et 10 000 cas neufs s’ajoutent. Le candidat gagne 19 467 des 20 000 épisodes accumulés. Aucune des variantes restantes ne répare les 272 échecs initiaux. L’essai s’arrête à ce plateau. Le premier contre-exemple conservé porte le numéro 8 de la graine 133729. Une pièce de travail y est remplacée, ce qui périme la citation précédente. Les inspections dépensent le budget avant la quatrième livraison.

| Épreuve à budget égal | Référence | Reprise avec preuve | Gestes économisés sur les réussites communes |
|---|---:|---:|---:|
| Deux postes avec changement de site, 11 gestes | 8 624 / 10 000 | 10 000 / 10 000 | 19 135 |
| Actionneur à effet retardé, 11 gestes | 6 477 / 10 000 | 9 667 / 10 000 | 13 410 |
| SS08 depuis N1, cible N6 | 5 / 6 | 5 / 6 | 0 sur les cinq victoires |
| SS07 depuis N1, cible N8 | 8 / 8 | 8 / 8 | 0, 549 commandes dans chaque bras |
| SS06 depuis N1, cible N5 | 5 / 5 | 5 / 5 | 0, 242 commandes dans chaque bras |

Les deux familles générées conservent toutes les victoires de référence et comptent zéro violation physique. Les politiques ont aussi été comparées à coûts différents en les conservant identiques. Avec 16 gestes, les deux atteignent 10 000 / 10 000 sur le relais entre postes, et la reprise économise encore 26 098 gestes. Les résultats de SS06 et SS07 établissent la conservation des parcours à la précision de leurs empreintes ordonnées. Le gain de résolution sur un autre jeu natif reste à établir.

Sur le même moteur, la comparaison séquentielle SS08 compte 93 commandes en N6 avant le plafond mural pour la politique de référence et 160 avant le plafond de gestes pour la politique sélectionnée. Au premier ACTION2, les deux reçoivent l’image d’empreinte `373d4e2577f496e3`. La politique de référence enregistre onze comparaisons négatives du sous-but de préparation sur sa fenêtre. Avec la politique retenue, les six mouvements de préparation observés sur deux plans sont confirmés. Toutes les commandes émises passent par SIC.

| Usage de la paire d’apparences | Verdict sur le même retour de révision 274 | Suite native |
|---|---|---|
| Aucun des deux raccords | Rejeté | Abandon du premier plan |
| Seulement le garde avant le geste | Rejeté | Abandon du premier plan |
| Seulement la comparaison après le geste | Confirmé | Aucun préfixe admissible au tour suivant, arrêt à 273 commandes cumulées |
| Garde et comparaison | Confirmé | Quatre mouvements confirmés, deux sélections d’acteur, retour final de révision 279 |

### Frontière observée après la correction

À la révision 279, le contrôleur est tenu. Le planificateur hydraulique ne propose aucune continuation. Son modèle contient une seule charge mobile pour deux emplacements qu’il tente de garnir simultanément pour pérenniser le passage. Plus tard la mémoire de recherche atteint quatre poses examinées. Une variante exploratoire ne comptabilisant que les recherches sans route et réexaminant les poses nouvelles avec une mémoire de seize échecs a également été jouée. Elle change la stratégie au geste 45 de N6 et atteint les 160 gestes sans passage. Le candidat publié conserve la politique de recherche d’origine.

La prochaine mutation structurelle à éprouver consiste à demander, avant une nouvelle préparation, quel déplacement ou quel transfert devient réellement possible pour l’autre acteur une fois l’appui établi. Le témoin requis est le pas de ce second sous-but avec son retour physique. La composition d’un tel pas sur SS08 N6 reste ouverte.

## Reçus et version

La graine 112826 a fixé le candidat envoyé au jeu natif. Le deuxième essai de formation, sur la graine 133729, retrouve la même politique et fournit les chiffres de transfert du tableau. Le [reçu du cycle](cycle-02-reprise-recu.json) conserve les plafonds, les résultats des deux bras, les empreintes des niveaux et les quatre contrôles de causalité. Les familles générées sont tenues à part de la sélection. Leurs générateurs sont publics.

La campagne de continuité SIC s’est terminée avec 28 tâches réussies sur le moteur `dda787ee`. TypeScript et les 51 tests ciblés du moteur passent. Les quatre tests du banc de variation passent également, avec un témoin de régression et un témoin du passage au cycle suivant. Une seconde exécution de la formation sur la graine 133729 reproduit exactement le reçu SHA-256 `147ba56790db0a4e969d2777d7b41f81ad652f0aa5ce9c7876b46a6336a58e82`. [Campagne de continuité](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/46218275137)

## Reproduction

Utiliser Node 24 à la racine du dépôt et des destinations de sortie neuves. Le premier appel explore les variantes et écrit le portefeuille, les parents, les contre-exemples de développement et les mesures de transfert. Le deuxième exécute les deux politiques du reçu sur le moteur natif. Chaque partie dispose d’un worker, de 160 commandes et de 180 secondes par niveau.

```powershell
node scripts/sic-phase-training.mjs --count 10000 --seed 133729 --cycles 3 --budget 11 --out phase-selection.json
node scripts/sic-phase-native.mjs --training phase-selection.json --games SS08:6,SS07:8,SS06:5 --actions 160 --ms 180000 --out phase-native.json
```

Les fichiers locaux terminés par `.phase` permettent de comparer la même action, le même reçu d’acquisition, le nombre de mouvements restant dans le sous-but et le verdict réel. Un arrêt au plafond mural conserve la borne observée. Le nombre de gestes avant cet arrêt dépend de la charge de la machine.
