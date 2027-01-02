# U916b · Une place libre n'est pas toujours utilisable

[Protocole et statut HK](U916-protocole.md) · [Source figée f4dfc797a](https://github.com/yannick-fontan-1981/sra-playground/tree/f4dfc797ac81eab096ce7d75a0f999638651ac7d) · [Résultats et manifeste](evidence/U916b-relation.json.gz)

**Conclusion sur C.** La liaison d'identité évite 141 acceptations injustifiées et la durée évite 147 refus injustifiés dans deux retraits séparés. Le moteur ne reçoit pas les réponses du vérificateur. La capacité à distribuer des rôles dans le temps est mesurée indépendamment de la possibilité de réaliser le trajet correspondant. Aucune promotion ni nouvelle victoire native.

## Calcul et contrôle

Une question de couverture part de rôles nommés, de fenêtres, d'un stock et de faits signés. Le lecteur interroge les profils par service sur l'index commun. Il retrouve dans l'atlas la pénurie minimale de plusieurs domaines et sollicite `reasoning.constraints.hall`. Cette signature correspond à un seul calcul. Le maintien d'une identité entre fenêtres relève d'une vérification complémentaire fournie. Le retrait du calcul de pénurie donne 1 536 abstentions motivées. Les dénominateurs ci-dessous portent sur des cas, parfois repris par plusieurs retraits.

| Fenêtre de service | Compatibles sur 512 | Pénuries | Faux positifs sans identité | Faux refus si simultanéité imposée |
|---|---:|---:|---:|---:|
| Toutes les demandes ensemble | 247 | 265 | 96 | 0 |
| Usages successifs | 343 | 169 | 0 | 96 |
| Chevauchement | 298 | 214 | 45 | 51 |
| Ensemble | 888 | 648 | 141 | 147 |

Les 1 536 réponses concordent avec l'énumération indépendante des 27 distributions. Les comptages de présence seuls, forcés en décisions par l'examinateur, acceptent à tort les 648 cas impossibles. Le calcul direct, les permutations et l'inversion de présentation des fiches préservent les 1 536 verdicts. Dans six cas de chevauchement, une affectation par fenêtre est possible alors que la continuité du porteur rend l'ensemble impossible.

Exemple de ces six cas. A utilise X avant la troisième période. B, en service à la deuxième et à la troisième, peut utiliser X ou Y. C a besoin de Y à la troisième. B devrait changer de porteur en cours de service. Un refus est justifié si B doit conserver son porteur. Autoriser une relève sans en vérifier les conditions donnerait une autre réponse à une autre question.

## Incertitude et usages croisés

Avec une seule des neuf liaisons rendue invisible, 6 912 contrôles. Les deux états possibles du lien sont calculés par l'examinateur. Dans 3 267 cas le service reste possible pour les deux états. Dans 2 187 il demeure insuffisant. Dans 1 458 la décision dépend de la liaison absente. L'élève garde ces 1 458 cas incomplets. Aucune erreur dans ce domaine fini.

La perte d'un témoin, le délai, la vue partielle, l'expiration, le mauvais bénéficiaire, la projection isolée, l'indice, le conflit et la restauration sont distingués sur dix contrôles dont un changement de contexte. Le retrait du bénéficiaire produit une acceptation injustifiée. Les preuves dites indépendantes donnent cinq pénuries et sept compatibilités sur douze. Effacer la communauté d'origine entre citations accepte les cinq pénuries. Cette application réflexive a reçu des rôles déjà typés. Elle ne prouve ni reconnaissance autonome dans une tâche ultérieure ni acquisition durable.

## Coût et limites

Deux passages en salles C indépendantes, 15 bras et 26 168 questions par passage, avec réutilisation des mêmes cas de base. Manifeste de 74 fichiers et empreinte des réponses et frais identiques. Aucune mémoire entre séries. La source des cas et le vérificateur restent hors des lecteurs.

| Bras | Vérifications | Arêtes | Pic de branches | CPU du premier passage |
|---|---:|---:|---:|---:|
| 1 536 complets | 9 293 | 502 787 | 9 | 281 ms |
| Mêmes obligations renommées et permutées | 9 293 | 504 835 | 9 | 345 ms |
| Direct sur les cas complets | 9 293 | 502 787 | 9 | 203 ms |
| 6 912 cas de visibilité partielle | 60 120 | 2 472 810 | 15 | 813 ms |
| Direct en visibilité partielle | 60 120 | 2 472 810 | 15 | 563 ms |

Les permutations modifient la dépense de 653 cas, notamment par l'ordre d'examen et d'arrêt, sans modifier le verdict dans le budget disponible. Le compteur facture la même enveloppe aux calculs de pénurie. CPU de processus, granularité et machine partagée limitent les conclusions de vitesse. Aucun geste, aucune recherche physique, aucun niveau. Le diagnostic S1–S3 doit désormais servir à choisir entre raisonnements avant de payer un projet entier.

## Registre de fécondité

- Ascendance et redescente. Une ressource par rôle se spécialise en simultanéité stricte, réutilisation, continuité à travers les dates et consommation.
- Horizontalement, comparer une pénurie d'identité à une pénurie de durée sur les mêmes incidences. Le simple stock les confond.
- Transversal et réflexif. Deux objets et deux citations peuvent chacun dépendre d'un unique moyen. Le raisonnement par provenance change cinq verdicts de contrôle. Transfert enseigné, sans preuve de réemploi durable.
- Audit inverse. Les essais n'établissent pas encore comment retrouver dans les pixels les obligations typées, quand demander un témoin ou quel repli reste réalisable après le geste. Ce sont des besoins ouverts de G, M, R et HK.

~~~sh
node scripts/unified/relational/situation-study.mjs --review
node scripts/unified/relational/situation-study.mjs
node --test tests/unified/situated-supply.test.mjs tests/unified/situation-evidence.test.mjs
~~~
