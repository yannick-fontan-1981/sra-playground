# Quand remettre en jeu un centre sans effet ?

[Comparaison](suspension.mjs) · [Reçu](suspension.json) · [Calcul](acces.mjs) · [Témoin antérieur](https://github.com/yannick-fontan-1981/sra-playground/commit/58131d36622df8c5f8a5a5bfab7eae889ab8e07d)

Après une première visite, la tuile a changé. Son essai est inerte. Une autre visite ramène aux mêmes pixels. Le propos initial « cette commande ne fonctionne pas sur cette image » est trop large. L’échec attesté se rapporte au point, à l’image **et aux sujets déjà visités lors de l’essai**.

Le calcul garde la suspension originale. Un nouveau sujet attesté depuis l’échec rend un essai de nouveau admissible pour ce cadre d’ouverture. Sans autre changement, un second échec referme l’essai. Le journal conserve le refus antérieur et la différence de sujets. La mémoire de provenance reste indépendante. Le test retire l’usage de cette différence sur une copie du même plan. Le premier geste divergent est la seconde tentative d’ouverture après la visite complémentaire. Le contrôle vérifie le point et le fait que le plan initial n’a pas changé.

| Règle imposée, 16 cas par ligne | Après l’échec | Propositions d’ouverture avec / sans le nouvel indice | Effet si le banc essaie |
| --- | --- | --- | --- |
| Verrou par sujet | Nouveau sujet | 16 / 0 | 16 accès et réponses possibles |
| Panneau passif | Nouveau sujet | 16 / 0 | 16 gestes sans effet, aucune boucle |
| Verrou par sujet | Même sujet | 0 / 0 | 0 accès |
| Verrou au nombre de visites | Même sujet | 0 / 0 | 16 occasions manquées |

Chaque paire de lignes partage les prévisions avant le même envoi. Quatre dispositions, deux demandes, deux ordres de choix. Les lignes ne sont ni des échantillons indépendants ni une estimation du coût moyen. Le premier échec est imposé pour pouvoir comparer les traitements.

## Accès sans valeur

Enlever le motif de la seconde lecture, en conservant l’apparition du sujet, laisse deux visites pour une seule valeur. L’accès physique est possible sur les 16 copies stables et les 16 à demande remplacée. La proposition prudente reste une lecture. Retirer uniquement le risque de bascule propose l’ouverture dans les deux groupes. Après l’ouverture, le témoin antérieur suffit 16 fois si la demande tient, jamais si elle change. La recherche d’une nouvelle valeur après des lectures constamment illisibles reste à borner.

Le reçu de la série 4 a été recalculé. Seules les empreintes associées à la prédiction de reprise ont changé. Les 32 reprises tardives sur trajectoires imposées trouvent désormais aussi le point proposé. Aucune modification des témoins historiques de 02 à 02c. Dans ce dossier, `node suspension.mjs | cmp - suspension.json` et `node cout.mjs | cmp - cout.json`.
