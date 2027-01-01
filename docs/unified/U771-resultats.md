# U771b · Reconstruction isolée et attribution des six crédits de FT09

[Protocole](U771-protocole.md) · [Résultats détaillés](evidence/U771b-native.json.gz) · [Fiche de distillation](distillation/FT09.md) · [Journal contrôlé](distillation/FT09-gestes.md) · [Registre](distillation/registre.md)

**K isolé passe de 7 à 8 jeux terminés sur 40 et de 46 à 52 niveaux sur 270.** Seul FT09 change. Les 39 autres parcours sont identiques. Les six nouveaux crédits concernent un jeu de développement déjà terminé par le pilote historique. Aucun changement du jury, du pilote par défaut, de U447z ou du site.

## Comparaison complète

Les trois premières colonnes de chiffres sont les jeux et niveaux terminés. A comprend 10 jeux et 80 niveaux, B 30 jeux et 190 niveaux avec recouvrement au groupe 42. La colonne FT09 indique niveaux puis gestes. L’écart donne la première commande différente ou le premier arrêt face à K sur FT09. Le CPU du pilote est en millisecondes, la latence au 95ᵉ centile en millisecondes par décision avec capteurs, contrôle et retour. Les arêtes désignent les débits de transitions et vérifications.

| Traitement | A | B | A+B | Gestes | FT09 | Écart | CPU | p95 | Arêtes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| model | 1 / 8 | 7 / 44 | 8 / 52 | 852 | 6 / 75 | — | 17217 | 10,765 | 2093502 |
| prior | 1 / 8 | 6 / 38 | 7 / 46 | 777 | 0 / 0 | 1 | 15672 | 10,42 | 1729401 |
| permuted | 1 / 8 | 7 / 44 | 8 / 52 | 852 | 6 / 75 | — | 16873 | 11,06 | 2093502 |
| direct | 1 / 8 | 7 / 44 | 8 / 52 | 852 | 6 / 75 | — | 16299 | 11,162 | 2093502 |
| first | 1 / 8 | 4 / 32 | 5 / 40 | 671 | 5 / 64 | 63 | 13405 | 11,085 | 1847167 |
| unlinked | 1 / 8 | 4 / 32 | 5 / 40 | 671 | 5 / 64 | 63 | 12737 | 10,633 | 1860143 |
| cold | 1 / 8 | 6 / 39 | 7 / 47 | 781 | 1 / 4 | 5 | 14501 | 10,766 | 1860329 |
| read | 1 / 8 | 6 / 39 | 7 / 47 | 781 | 1 / 4 | 5 | 14517 | 10,089 | 1860425 |
| choice | 1 / 8 | 6 / 38 | 7 / 46 | 777 | 0 / 0 | 1 | 14547 | 9,961 | 1846349 |
| absolute | 1 / 8 | 6 / 39 | 7 / 47 | 781 | 1 / 4 | 5 | 14394 | 9,706 | 1829833 |
| relative | 1 / 8 | 7 / 44 | 8 / 52 | 852 | 6 / 75 | — | 15922 | 10,428 | 1997566 |
| reverse | 1 / 8 | 6 / 39 | 7 / 47 | 787 | 1 / 10 | 5 | 15422 | 11,457 | 1863341 |
| local | 1 / 8 | 6 / 42 | 7 / 50 | 821 | 4 / 44 | 42 | 15982 | 10,519 | 2023239 |
| scale | 1 / 8 | 6 / 41 | 7 / 49 | 802 | 3 / 25 | 26 | 14703 | 9,709 | 1931021 |
| symbol | 1 / 8 | 6 / 38 | 7 / 46 | 777 | 0 / 0 | 1 | 14626 | 10,135 | 1837547 |
| pooled | 1 / 8 | 6 / 38 | 7 / 46 | 777 | 0 / 0 | 1 | 14191 | 9,751 | 1844715 |
| descent | 1 / 8 | 6 / 41 | 7 / 49 | 802 | 3 / 25 | 26 | 14752 | 9,683 | 1936595 |
| rebuild | 1 / 8 | 6 / 40 | 7 / 48 | 796 | 2 / 19 | 20 | 14329 | 9,707 | 1917033 |
| unreserved | 1 / 8 | 6 / 43 | 7 / 51 | 839 | 5 / 62 | 63 | 15172 | 9,916 | 2080414 |
| together | 1 / 8 | 6 / 40 | 7 / 48 | 796 | 2 / 19 | 20 | 14938 | 10,746 | 1917033 |

Les vingt configurations ont été exécutées sur les quarante départs depuis le premier écran, soit 800 expériences et 15 844 commandes vérifiées. Le chargement sans plans historiques et le contrôle avec les imports ordinaires retrouvent les mêmes dossiers. Le calcul direct reproduit les décisions et les factures après retrait de la seule trace de consultation. Les entrées permutées et dupliquées conservent les parcours. Le contrôle prior retrouve les gestes et les dossiers U764b.

## Attribution

1. **Quel but ?** Quatre exemples indépendants à la première ouverture. L’attribut à comparer, la direction et la convention sont induits parmi des candidats fournis. Le premier projet corrige quatre écarts en quatre clics. Au geste 5, une règle héritée est applicable. Payer la lecture et lui retirer le droit de déterminer la classe attendue produit le même arrêt que l’oubli.
2. **Quelle action ?** Le retrait de l’émission au premier geste conserve exactement le calcul, les propositions, la décision contrefactuelle, les prévisions et leur coût. La commande est bloquée et le lecteur isolé s’arrête. C’est un contrôle de l’autorité. La nécessité du classement se teste à part, avec des choix valides encore disponibles.
3. **Quel ordre ?** Au geste 63, deux projets de treize gestes. Le modèle anticipe trois résultats possibles en (6, 16) et un seul en (54, 40). La recherche et la comparaison consomment le même budget entre les deux bras. Prévoir le retour de la première commande choisie coûte 132 unités de plus dans le bras complet, soit deux scénarios supplémentaires sur 22 sites à trois unités. Le classement favorise le premier test informatif. Le bras privé de son influence choisit l’autre commande et échoue au geste suivant. Le contrôle du premier projet court reproduit cet échec. La [fiche](distillation/FT09.md) explique le défaut de révision qui pourrait suffire à produire l’écart.
4. **Quel coût de maintien ?** Sur FT09, sept recherches de répétitions, six programmes depuis les ouvertures et 69 suffixes revérifiés. Les 601 commandes comprises dans les projets retenus, répétitions de contrôle incluses, correspondent aux six suites effectivement jouées. Le nombre de gestes reste 75. Les 69 retours visuels mesurables concordent. Les six crédits restent séparés.

| Vérifier le suffixe | Réserver le coût minimal | Niveaux FT09 | Premier arrêt |
|---|---|---:|---|
| Non | Non | 2 | Geste 20 |
| Oui | Non | 5 | Geste 63 |
| Non | Oui | 2 | Geste 20 |
| Oui | Oui | 6 | Aucun |

Interaction sur ce départ égale à 6 − 5 − 2 + 2 = **+1 niveau**. La première capacité donne accès à la situation où la seconde importe. Sans réemploi, le plafond de huit recherches est atteint au troisième niveau. Sans réservation, une autre lecture dépense quatre branches avant de constater qu’elle ne peut former son projet. Le calcul des répétitions trouve encore une combinaison de treize gestes mais ne finance plus son émission. Avec réservation, le modèle refuse cette dépense et le budget atteint 29 branches sur 32. Cette complémentarité est liée aux limites de calcul, elle ne démontre pas un transfert indépendant.

## Limites et suite

Sur l’ensemble de K, 884 décisions ou abstentions, 852 gestes et 32 départs sans geste. 2 100 projets admissibles, 326 occasions avec plusieurs premières commandes différentes. Douze formes différentes figurent dans les lectures de l’atlas. On ne peut leur attribuer globalement les gains. Dix coupes de largeur et une comparaison non financée sont signalées par les opérations, même si le compteur de dépassements physiques reste à zéro. Les douze formes, mesures, refus et causes par bras sont détaillés dans l’archive.

K consomme 25 795 développements, 101 recherches, 99 enquêtes, 47 sondes et 79 937 tests. Durées médiane, 95ᵉ centile et maximale de 4,828 / 10,765 / 161,293 ms. CPU du pilote 17,217 s, des travailleurs incluant contrôles 50,168 s. Pic cumulé par processus de 824,5 Mio. Le rapport seul et le calcul direct égalent les résultats. Le rapport seul économise 95 936 unités de vérification sur cette campagne. Les cinq travailleurs sont concurrents, ces temps ne justifient aucune conclusion de vitesse générale.

Le premier test de correction portera sur une intervention sans témoin. Un effet conjoint et un effet local peuvent alors être indiscernables. Prévoir que conserver leur distinction suffise à rétablir le choix court. Le relais F est évalué indépendamment dans deux conditions, avant et après la modification, sans transfert de mémoire au secours. Pas de promotion.

## Reproduction

Source de calcul `e1f548224d5244bb6f44a14dcce21bfdb9e50c21`, Node 24.22.1. Les 260 tests du moteur commun ont réussi au gel, puis 26 contrôles ciblés avec les preuves. La génération est décrite dans le [protocole](U771-protocole.md). Relecture des originaux vers un fichier neuf et contrôles des archives disponibles ci-dessous.

```sh
node scripts/unified/constraint-verdict.mjs ../u-lab/U771-check.json.gz ../u-lab/U771-matrix
node scripts/unified/constraint-verdict.mjs
node scripts/unified/constraint-receipts.mjs
node --test tests/unified/common-constraint-verdict.test.mjs
node scripts/unified/constraint-relay.mjs ../u-lab/U771-relay model,prior 4
```
