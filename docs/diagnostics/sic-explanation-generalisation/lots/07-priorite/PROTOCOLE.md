# Lot 07 · Distinguer l'ordre appris du coût des trajets

Gel du 11 décembre 2026, avant recherche. Branches de départ docs/sic-generalisation-composition-20261209 à 1c577548, experiment/sic-ebg-production-20261211 à 2ad16568, main 1e48ce6c. Les six archives du [run 48787233717](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48787233717) ont les empreintes GitHub attendues. Les commandes et images stabilisées jusqu'à A154 concordent. Les [résultats 06](../06-obligations/BILAN.md) et antérieurs sont conservés. Aucun rejeu officiel.

## Une seule hypothèse

En construction de la première contribution, lorsque le plus court maintien est strictement moins coûteux que toute mesure restante accessible, la priorité « mesurer avant de maintenir » protège l'usage physique des déplacements et du maintien sur le chemin du récepteur. On éprouve le programme partiel figé, sans réapprendre. Cette proposition locale n'implique ni nécessité physique de cet ordre, ni transfert.

| Avant | Mesures, gestes | Maintiens, gestes | Garde observée dans chooseRecording |
|---|---|---|---|
| L3 A60 | 8 | deux routes non trouvées | Une préparation singulière vierge interdit de reprendre une route vide après une marche. Sa mesure épuise les préparations. |
| L5 A155 | 1 et 5 | 7 | Préparations multiples, reprise possible sans nœud engagé. |
| L5 A156 | 6 | 8 | Première mesure constatée, persistance encore à vérifier au départ. |

Un contact avec effet ne suffit pas. La garde d'enregistrement exige toutes les préparations retenues sur cette première route. Un refus peut laisser agir une autre famille.

## Recherche bornée hors score

- Trois racines publiques immédiatement avant A60, A155 et A156, atteintes depuis L1 par les commandes concordantes. À la dernière racine uniquement inclure le retour déjà vécu d'A155. Reconstituer les rôles à partir de la scène et des commandes connues. Supprimer cible, choix de contact, route proposée, texte, commande à venir et retours ultérieurs. Ne jamais prendre une absence de preuve pour un effet réfuté. Les anciennes alternatives ci-dessus servent de contrôle des racines.
- Explorer en largeur les marches cardinales sur sol libre, dans l'ordre des identifiants, au plus **10 pas supplémentaires et 128 préfixes évalués par racine**, racine comprise. Un premier chemin par position et par racine. N'ajouter ni attente, ni enregistrement, ni contact intermédiaire, ni impulsion, ni passage sur un autre site. Exclure les transitions qui ne confirment pas la position ou la continuité du trajet. Consigner garde, contradiction ou inconnu. Les essais hors de cette classe restent disponibles au moteur. Ne pas déduire d'une réduction par position l'équivalence des histoires temporelles.
- Rejouer par l'interface publique depuis L1. N'utiliser que les retours reçus, les vecteurs acquis et les objets du préfixe. Conserver le vrai départ, le nombre de pas, la trace et les événements. Aucune manipulation de l'état du jeu, de la garde de reprise ou du coût. Pour les pas imposés, le dispositif n'émet qu'une commande à la fois. Sa prévision de mouvement est calculée à partir du vecteur, sans objectif injecté. Réconcilier chaque retour. Relâcher entièrement la conduite avant le choix comparé.
- Exiger que les trois sélecteurs s'appliquent à la même histoire, avec au moins une route finie de chaque rôle, minimum du maintien strictement inférieur au minimum de mesure, choix différents entre programme et privé. Une simple égalité ou un échec de recherche ne suffit pas. Recenser les cas. Retenir **un seul témoin**, de préférence après une mesure acquise (A156), puis A155, puis A60, avec la plus courte extension et départage lexicographique. Aucune sélection par la réussite ultérieure. Si aucune inversion ne satisfait ces conditions, borner le constat à la couverture mesurée.

## Intervention et critères

Comparer depuis L1 jusqu'à la sortie du niveau concerné ou l'arrêt du moteur. Six sessions natives hors score, un worker par session. Conserver le candidat 05 et le retrait couplé en Fallback. Dans chaque mode comparer spécialiste 06, programme 06 et privation de sa seule relation de priorité. Les marches imposées sont communes, imputées aux budgets. Les autres pas restent autonomes. Plafonds du lot 06 en gestes et secondes actives par niveau, 33/28, 38/36, 77/83, 38/41, 60/73. Comptabiliser undo et reset. Vérifier l'égalité des commandes et images du préfixe, des observations à la reprise et des capacités restantes en gestes. Même plafond temporel, relever le temps effectif. Une expiration temporelle seule ne tranche pas.

Distinguer le premier écart d'ensemble (y compris l'écart historique antérieur), de cible retenue, de commande puis de retour. Vérifier la famille et l'origine effectives. Contrôler sur images stabilisées la production, la persistance au départ puis jusqu'à l'enregistrement, la restauration et son indicateur, le rejeu à la bonne date, le sol libéré avant l'entrée du corps et le passage pendant le maintien, puis le progrès de niveau. Numéroter séparément les gestes hors score. Distinguer occultation, échec, reprise par un autre producteur et autre voie vers le but.

Protection locale étayée si spécialiste et programme s'accordent, mesurent puis réalisent cette contribution et le progrès, tandis que le privé choisit le maintien moins coûteux, diverge effectivement et ne rétablit pas la contribution sous la même borne. La vérifier séparément dans chaque mode. Une récupération complète réfute une perte durable. Une réussite par une autre voie réfute le besoin de cette contribution pour atteindre le but dans cet essai. Un simple retard ou une divergence de cibles ne prouve pas une perte. Si le programme échoue aussi, si le préfixe n'est pas comparable, si le mécanisme n'agit pas ou si l'usage reste inconnu, ne pas attribuer une protection. Examiner le décalage temporel du rejeu et de la traversée séparément du coût, car un détour modifie le calendrier de G50T.

Aucun autre jeu, nouvelle paire, changement de production, contrôle général, intégration ou publication.
