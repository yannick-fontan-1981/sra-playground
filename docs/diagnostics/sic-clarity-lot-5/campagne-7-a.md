# Série A · L’appui visible avant le pas, puis recouvert

## Le premier contrôle non satisfait

Les [reçus C6](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48710417075) et les [mesures des masques](campagne-6-a.md) situaient le recouvrement. La reprise locale des commandes et observations publiques avec les propositions archivées, puis l’enregistrement différé de chaque préfixe, permettent de retrouver l’écart qui manquait au reçu. Les coordonnées ci-dessous sont données en ligne, colonne à partir de 1.

| Jeu et niveau | Geste qui révèle le motif | Geste qui le recouvre | Appuis reconnus à la première comparaison, puis après enregistrement | Décision suivante |
|---|---|---|---|---|
| SS06 L4 | A187 | A188, rouge en (10,15) | 3 sur 4, puis 4 sur 4 | A189 descend en (11,15). La cible (9,8) reste à neuf mouvements après ce pas. |
| SS06 L7 | A314 | A315, orange en (11,13) | 2 sur 3, puis 3 sur 3 | A316 descend en (12,13) pour préparer l’alignement en (7,11). |
| SS08 L4 | A159 | A160, orange en (8,7) | 0 sur 1, puis 1 sur 1 | A161 va en (8,8) avant l’essai en (8,9). |

1. À chacun des trois gestes précédents, la case encore libre passe de neuf pixels uniformes à un motif alterné de neuf pixels. Le retour est positif. La prévision du préfixe ajoute cet appui. L’image finale de ce geste est exactement l’image de départ du pas suivant.
2. Le mouvement recouvre cinq pixels de la case. La première différence de pixels survient à l’image 1. L’image 3 confirme les deux positions et les quatre coins inchangés. La position du partenaire, les charges, les réflecteurs et les autres appuis concordent.
3. Dans `after`, le premier test de `relayAgreement` compare la pose lue à la pose prévue. Seul l’appui occupé manque dans la lecture. Son motif est masqué, et la mémoire des appuis ne contient pas encore la case. Ce test suffit à interrompre la séquence. Les contrôles ultérieurs de passages ne sont pas exécutés.
4. La clôture enregistre les gestes antérieurs dans leur ordre. Au début de `record` pour le geste examiné, la mémoire contient le motif exact vu avant le pas. Sur la même image finale, la nouvelle lecture retrouve la pose complète. Ce constat explique le refus du contrôle initial. Il ne démontre ni disparition ni réapparition physique du sol. La séquence reste close et le calcul repart des positions observées. Le geste suivant illustre ce nouveau calcul sans servir de preuve au geste précédent.

## Décisions par champ

**Why.** Les trois reprises reviennent au premier pas d’une proposition. Les objectifs conservés figurent dans le tableau. Toute nouvelle formulation de trajet relève de la série B. Aucun fait tiré du prochain pas n’est injecté dans le motif du précédent.

**Check.** Conserver la comparaison des deux positions. Le contrôle ne promet pas de voir à travers la pièce.

**Observed.** Trois améliorations candidates de textes déjà blancs, aucune nouvelle admission dans cette série. L’héritage décrivait seulement les deux positions. La C6 situait le mouvement, laissait le contrôle global indéterminé et gardait la nécessité de réviser la route. Dans les trois textes, les coordonnées, le partenaire immobile, l’image 3 et le calcul suivant restent explicites. Voici la partie modifiée pour SS08 A160.

> Both positions matched the prediction, but SIC did not confirm the predicted board. The orange piece covers the pattern of the expected foothold at row 8, column 7.

> Both positions matched the prediction. The orange piece covers the pattern of the expected foothold at row 8, column 7. The first check did not confirm the foothold, but SIC identified it from the recorded pattern.

La même comparaison s’applique à SS06 A188 avec la rouge en (10,15) et à A315 avec l’orange en (11,13). Les deux versions finissent par « SIC must revise the route from the observed positions. »

## Vérifications

Le moteur conserve la première différence à part de la mémoire apprise. Le reçu `recheckedSupport` exige un seul appui manquant sous la pièce, une lecture ultérieure conforme et le motif antérieur exact. Le rendu vérifie les deux listes contre la prévision, les deux positions, le masque et les pixels. Aucun choix de commande, plafond ou verdict natif ne change.

Les deux tests de `tests/sic-relay-mismatch.test.ts` réussissent localement. Ils écartent notamment une autre case, une liste incohérente, un motif altéré, une preuve concurrente ou un pas initial sans préfixe. Le contrôle [verify-c7-a.py](verify-c7-a.py) réutilise les vérifications C6 et contrôle aussi le changement d’appuis prévu au geste précédent. Exécuter `python verify-c7-a.py --rendered verified-links-1.zip verified-gates-1.zip verified-relay-1.zip --out series-a.json` sur les archives Chromium. L’option `--baseline` sélectionne le rendu C6. Le bilan de campagne précise les validations finales.
