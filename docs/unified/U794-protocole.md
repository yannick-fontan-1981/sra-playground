# U794a · Réserver les porteurs et réviser leur attribution

[Limite de U793](U793-resultats.md) · [Dossier](distillation/SS02.md) · [Construction](../../src/gsa/knowledge/common/joint-approach.mjs)

### Question

Après un essai de construction des supports, le placement de chaque objet pouvait encore exiger de passer par une autre marque occupée, ou d’employer comme ressource un occupant indispensable. Chercher une affectation provisoire des porteurs, réserver les marques et vérifier ce que le stock restant permet encore de réaliser. Une attribution qui demande une unité de trop devrait être abandonnée au profit d’une autre, si elle existe.

Le modèle produit ses correspondances de marques, les accès à construire, les nouvelles conditions de livraison et le trajet à simuler. Chaque candidat examiné débite une branche, le calcul des chemins et des affectations consomme le budget des transitions. Retenir au plus douze combinaisons classées sur le nombre de conversions distinctes et la distance de livraison, en réservant de la place pour la reprise. Cette limitation et le chemin unique retenu par position peuvent masquer une solution. Les occupations et les conversions sont des hypothèses. L’attribution peut changer en cours de recherche. La relecture du projet entier après chaque observation reste obligatoire.

Sur terrain déjà praticable, la conversion n’est pas nécessaire. La distance entre la position de l’opérateur après un contact et son prochain emplacement d’intervention entre dans le coût. La recherche peut traverser une marque avant qu’elle ne soit occupée.

### Premier constat et contrôles

Essai préparatoire du modèle commun K sur SS02, 8/8 en 502 gestes contre 444 pour H. Les trois derniers parcours demandent 68, 40 et 92 gestes. Prédictions à vérifier dans une comparaison appariée depuis les 40 seules ouvertures de développement.

| Bras | Modification |
|---|---|
| model, prior | Construction conjointe ou U793 |
| pass | Réutiliser les sites réservés aux occupations dans les chemins inverses |
| free | Omettre l’accès initial à la position de contact de chaque porteur |
| both | Deux retraits précédents |
| borrow | Autoriser à emprunter les porteurs déjà engagés |
| initial | Conserver seulement la première affectation |
| dry | Omettre l’affectation sans transformation |
| straight | Omettre la distance pour changer de côté dans cette affectation |
| direct, first, permuted | Calcul direct avec même affectation, première offre et ordre permuté |

Le retrait du changement d’attribution devrait au moins faire échouer le dernier placement. Distinguer les effets sur la suite accessible d’un effet au même état. Publier aussi les fermetures prématurées, les chemins identiques, les coûts et le verdict de distillation. Aucune ouverture réservée et aucune modification du pilote intact.

```sh
node --test tests/unified/common-joint-approach.test.mjs
node scripts/unified/joint-approach-projects.mjs ../u-lab/U794-matrix model,prior,pass,free,both,borrow,initial,dry,straight,direct,first,permuted 4
```
