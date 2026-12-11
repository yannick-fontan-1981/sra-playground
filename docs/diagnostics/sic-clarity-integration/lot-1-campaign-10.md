# Lot 1 · Résumé ordinaire et revue C10

La branche `codex/sic-clarity-lot-1` teste la lecture C10 via le paramètre `campaign=10` de la revue. Le gel [2a34ae3d](https://github.com/yannick-fontan-1981/sra-playground/commit/2a34ae3d8807745c662b56210017210ca002c83f) conserve le chemin normal du Playground. La qualification associée est le [run 48788148139](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48788148139).

## Deux mesures du même parcours

| Champ | Revue composée | Résumé composé | Résumé préécrit |
|---|---:|---:|---:|
| Why | 3 887 | 269 | 3 618 |
| Check | 3 887 | 866 | 3 021 |
| Observed | 3 887 | 11 | 3 876 |
| Total | 11 661 | 1 146 | 10 515 |

Le [décompte](../sic-clarity-lot-1/campaign-10/resume-ordinaire.json) inclut trois compositions ordinaires pour le reset autonome de SS04. Les 1 143 autres correspondent aux signatures actives. Les 217 revalidations se répartissent entre un Why de DC22 et 216 Check d’ETAG. Sur 10 515 champs préécrits, la concordance exacte est potentiellement disponible pour 2 774. Il reste 7 741 rapprochements à établir.

La revue conserve les 11 661 admissions antérieures. Les 47 [révisions](../sic-clarity-lot-1/campaign-10/admissions.json) touchent sept jeux. Le terme « admission » dans ce fichier désigne une variante retenue dans la revue. Aucun champ n’a changé de statut. Les [empreintes par catégorie](../sic-clarity-lot-1/campaign-10/concordances.json) sont identiques à celles de C9. Les 80 refus C9 conservent leur statut de signature ou de concordance potentielle et leur texte. Zéro conflit avec un champ signé et zéro migration automatique.

## De la preuve au texte

Le raccord `scripts/sic-lot1-tenth-readers.mjs` instancie trois lecteurs indépendants par parcours. L’historique d’une jauge est relié à la commande et aux références de retours déjà acquis. Pour un essai de contact, le retour doit d’abord être traçable avec le lecteur de trajectoire. Les indices de réserve, d’inventaire, de chemin et de rythme viennent de la décision capturée avant la commande. La comparaison des contours examine le retour constaté. Les sélections par jeu et action se limitent à l’arbitrage éditorial et aux tests.

Les rapprochements doivent porter sur la raison exacte du geste. Dans SS03 A49, le déplacement entraîne une traction vers la case libérée et prépare un chemin de 27 commandes. À A167, la montée aligne la pièce sur la ligne d’approche de l’appui libre. À A169, le geste laisse encore une case à parcourir avant de pouvoir descendre. A170 prépare la colonne 13, puis A171 exerce la pression. Une proposition qui retrouve la prochaine case en omettant l’une de ces obligations reste distincte.

## Expériences sans admission commune

La [première expérience](../sic-clarity-lot-1/campaign-10/rapprochement.json) reproduit SS03 A69 et douze attentes de THER. Les 91 altérations sont rejetées. La [seconde](../sic-clarity-lot-1/campaign-10/rapprochement-plus.json) examine 444 situations et obtient 331 propositions. Les 113 autres restent hors des conditions du lecteur. Sur les 331, il existe 92 identités antérieures, une correspondance déjà étudiée, 29 nouvelles lors de C8 et 209 différences. Les 2 979 altérations sont rejetées. Les 30 reproductions de SS03 comprennent A69. Avec les douze Check de THER, le total reste de **42 textes distincts**, inclus dans les 7 741 rapprochements en attente.

Le [bilan des 21 jeux](../sic-clarity-lot-1/campaign-10/BILAN-21.md) fournit les exemples anglais et le détail des axes. Le [contrôle final](../sic-clarity-lot-1/campaign-10/CONTROLES.md) sépare les résultats du viewer, les tickets natifs et le rapprochement des branches. L’intégration commune et la publication restent des opérations distinctes.
