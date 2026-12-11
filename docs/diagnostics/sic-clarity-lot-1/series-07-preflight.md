# Série 07 — de la préparation à l’effet attendu

[Inventaire du lot](remainder-inventory.md) et référence F, source `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, [run 48395000648](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48395000648). Les empreintes des trois reçus correspondent à l’inventaire. Les 22 budgets ont été recalculés depuis les références de F. Les [échantillons](../sic-choice-rationale-109/candidate-f-sampled-quality-corpus.json.gz) et [textes hérités](../sic-choice-rationale-109/candidate-f-sampled-quality-legacy.json.gz) portent sur F. La demande `series-07-flow-pull-and-exchange` vise les trois producteurs modifiés qui ne disposent pas encore d’un reçu sur cette version.

| Reçu F | Niveaux | Commandes | Opérations | Note historique |
| --- | ---: | ---: | ---: | ---: |
| [SP80](../sic-choice-rationale-109/candidate-f-native-receipts/SP80.json) | 6 | 110 | 110 | 1,9/5 sur trois échantillons |
| [SS03](../sic-choice-rationale-109/candidate-f-native-receipts/SS03.json) | 8 | 491 | 491 | 2,5/5 sur trois échantillons |
| [SS04](../sic-choice-rationale-109/candidate-f-native-receipts/SS04.json) | 8 | 443 | 444 | 2,4/5 sur quatre échantillons |

## SP80

À A82, le modèle prévoit zéro ouverture atteinte si le flux part juste après Down. L’objectif porte sur la disposition finale. La barre verticale est encore en ligne 6, colonne 14. Le premier pas des douze doit la conduire en ligne 7, colonne 14. Sa position finale en ligne 9, colonne 5 ménage un chemin pour les deux autres pièces. La déviation prévue en ligne 12, colonne 5 alimente les deux directions latérales. À A110, la disposition actuelle permet le lancement. Le Check doit alors viser l’animation de remplissage.

Le [producteur](../../../src/sic/choice-branch-alignment-rationale.ts) reçoit la commande, la position de la pièce, la projection du prochain pas et les témoins du tracé géométrique. Revoir les cas d’apprentissage, de sélection, de déplacement et de lancement séparément.

## SS03

Dans F, le Why d’A343 décrit la préparation d’une traction à droite. Le geste actuel est Up. Il doit tirer la pièce de la ligne 10 à la ligne 9 en colonne 7. Le porteur passe à la ligne 8. La libération de la marque permet l’ouverture du passage inférieur en ligne 10, colonne 9 et la fermeture du supérieur en ligne 6, colonne 12. Le choix d’emprunter le passage ouvert vient ensuite. Le [producteur](../../../src/sic/choice-pull-circuit-rationale.ts) calcule ces positions avec la grille conservée et sépare les changements immédiats du parcours encore projeté. Contrôler aussi l’arrivée à A491.

## SS04

La [preuve du reset](ss04-reset-proof.md) conserve A130, le reset, puis A131 au niveau 4. Vérifier la restauration de l’état d’entrée d’A120, les 23 pixels modifiés et le maintien des trois niveaux acquis. Le reset possède un Why hérité. Les deux autres champs hérités sont absents. Ils ne doivent jamais être empruntés à A130.

Comparer l’approche puis l’essai d’appui à A363–364. À A443, le passage est déjà ouvert et l’acteur rejoint la sortie. Le [producteur](../../../src/sic/choice-bound-exchange-rationale.ts) donne priorité à l’arrivée projetée. Il conserve les appuis déjà tenus, les changements de passage et la portée des chemins incomplets. Les coordonnées des phrases commencent à 1. Les points natifs de la grille sont indexés à partir de 0.

## Limites et rapprochement commun

Les modifications concernent les explications de décisions et les attentes. La grammaire et la composition commune des retours restent inchangées. Un compteur global de pixels ou une annonce de fin ne suffit pas à montrer quelle pièce a bougé, quelle marque a été libérée ou comment le passage s’est ouvert. Comparer les trois champs séparément sur les reçus du nouveau SHA. Le contrôle de continuité complet reste nécessaire avant intégration.
