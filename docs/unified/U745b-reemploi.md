# U745b · Ce qui se transmet après un redémarrage

[Gel et règles de preuve](U745-protocole.md) · [M0](evidence/U745a-M0.json) · [Épisodes, instantanés et verdict T0–T2](evidence/U745b-first.json.gz) · [Contrôleur hors ligne](../../scripts/unified/continuing-verdict.mjs)

**V2 dans le domaine synthétique testé.** Sur 24 situations distinctes de la famille rencontrée, le nouveau processus passe de 12 à 22 crédits. Les deux échecs restants sont impossibles avec les ressources accordées, tirages libres de pression 5, conventions 0 et 1. Le résultat sur l'autre famille est de 12/24 à froid comme après apprentissage. Ces 24 essais supplémentaires permutent les sources sur les mêmes mondes. Il n'y a ni 48 mondes indépendants ni victoire native.

## Des gestes à la règle

Chaque acquisition commence sans fiche enfant, depuis les pixels, le menu et l'horizon. Le premier programme connaît les fenêtres de débit et la possibilité d'un remplacement. Il ignore la condition dans laquelle cette hypothèse est réalisée. Il propose et exécute tous les gestes, y compris ceux donnant une information défavorable. Sur 64 épisodes d'acquisition, il obtient 25 crédits en 423 gestes contre 22 en 417 en rejouant sans consolidation. La répétition du même épisode ne fournit pas la preuve de réemploi.

Les quatre mémoires M1 sont construites par [séparation minimale](../../src/gsa/knowledge/common/contrast-terms.mjs) de 64 retours non terminaux chacune. Le statut testé exige des expériences positives et négatives dans au moins deux groupes distincts pour chaque signe. L'espace des descriptions, le découpage visuel, l'hypothèse de réduction des postes restants et les opérations de simulation sont fournis. La sélection des relations, leur polarité et la durée sont induites.

| Convention et source | Condition de récupération retenue | Durée | Premier lot testé | Octets M1 |
|---|---|---:|---:|---:|
| 0, pression | Alignement, tailles différentes, axes perpendiculaires | 1 | 8 épisodes | 284 |
| 0, lecture | Alignement, tailles égales, axes perpendiculaires | 2 | 16 épisodes | 285 |
| 1, pression | Matières différentes, tailles égales, axes parallèles | 1 | 8 épisodes | 275 |
| 1, lecture | Matières différentes, tailles différentes, axes parallèles | 2 | 4 épisodes | 281 |

La matière correspond ici à l'égalité de couleur avec le stock et la taille à l'aire d'une unité. La variable de taille change de signe entre les deux sources dans les deux tirages. Aucun des exemples, gestes, classements, coordonnées ou noms de source ne passe dans le processus cible. Une restriction d'incidence est présente dans chaque fiche locale. Le même type de menu et la même économie de paiement sont des aides structurelles communes.

## Première différence

Convention 0, première épreuve de pression. Il y a trois postes à libérer mais une seule unité disponible. Le modèle relie les trois supports aux termes de sa fiche. Deux devraient rendre l'unité et le troisième la consommer. Sa première projection place la dépense en (31,53) et découvre que le second poste n'est plus finançable. La suite conservée commence en (52,11), passe en (52,53) et se termine en (31,53). Les deux restitutions sont mesurées puis le crédit arrive sans image.

Quand on retire le droit d'utiliser cette suite, le calcul préféré et les candidats restent identiques. Le premier paiement se fait en (31,53) et il ne reste plus d'unité. Même coût avant décision, 13 branches, six développements, une recherche et 503 arêtes ou contrôles. La première projection et sa justification figurent dans `records[0].runs.one.rows[0].steps[0].evidence`.

Sur les 12 divergences face au retrait du droit, le banc retrouve les mêmes candidats, la même préférence calculée et la même dépense à la première divergence. Dix gains, deux trajectoires modifiées sans effet et aucune perte. Six des dix gains commencent par une divergence dès le premier geste.

## Attribution et limites

| Bras | Famille déjà rencontrée /24 | Autre famille /24 | Gestes sur les deux conditions |
|---|---:|---:|---:|
| M0, cache exact, répétition ou lecture coupée | 12 | 12 | 164 |
| M1 et direct KD à hypothèses égales | 22 | 12 | 188 |
| Fiches à plat ou permutation | 22 | 12 | 188 |
| Retrait du droit à calcul maintenu | 12 | 12 | 164 |
| Prédicats sans valeurs de rôles | 13 | 12 | 166 |
| Correspondances brouillées | 12 | 12 | 165 |
| Règle fixe d'égalité de couleur | 8 | 8 | 152 |
| Spécialiste d'une autre incidence sollicité malgré sa portée | 22 | 12 | 188 |

Le masquage des valeurs maintient la possibilité de reconnaître une configuration identique déjà observée dans le même épisode. En lecture 1 de la convention 0, le premier règlement fournit exactement ce renseignement pour un autre poste. C'est une dépendance résiduelle de la construction des offres. Neuf gains persistent face à ce contrôle. Le contrôle latéral gagne et perd un cas hors incidence, à solde nul. Ni la profondeur de l'index ni la seule multiplication des fiches n'expliquent le succès. Sur les 49 retours non terminaux portant un pronostic explicite, tous sont corrects. Les 34 crédits sans image ne sont pas comptés parmi ces mesures.

## Coûts et reproduction

Les acquisitions durent 3,77 s au total, dont 0,95 s de lancement des processus. Les 16 consolidations prennent 98 ms de temps écoulé et 91 ms CPU. Sur les 48 évaluations M1, 202 occasions, 91 comparaisons de gestes distincts, 125 interrogations, 70 accès locaux, 55 sans application, 106 offres enrichies et 30 décisions les utilisant. 406 développements, 125 recherches, 36 922 arêtes ou contrôles, 13 branches au pic et aucune coupure. 2,252 s CPU pour les épisodes M1 contre 2,188 à froid. Temps interne médian 3,43 ms, p95 9,63, maximum 29,82, pic processus 128 768 Kio. Le nombre de gestes augmente avec la progression. Aucun amortissement en temps démontré. L'ensemble des contrôles totalise 68 processus, 848 épisodes et 3 435 commandes vérifiées. Aucun recouvrement structurel exact des sources et de T2 selon le critère déclaré dans le vérificateur.

Node 24.22.1. Programme et graine U745a `559c38edfb84d04a8ae9caeabe8dd92e0787c3eb`. Lancement de `first` au gel, assemblage et seconde vérification avec le correctif d'examinateur U745r `bba1e7c094212632f0928993008870fa9a2b7131`. Pour régénérer l'archive, utiliser un fichier de sortie neuf en troisième argument du vérificateur. La dernière commande suffit pour vérifier la version publiée.

```sh
node scripts/unified/continuing-study.mjs ../u-lab/U745 first
node scripts/unified/continuing-verdict.mjs first ../u-lab/U745
node scripts/unified/continuing-verdict.mjs first
```

Ce résultat porte sur des rôles perceptifs et une classe de lois explicites. Aucune acquisition native entre univers, modification du défaut, extension d'accès ou candidature au jury.
