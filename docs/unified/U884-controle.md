# U884b · Un niveau peut rester constant alors qu'un moyen d’enquête disparaît

[Gel et protocole](U884-protocole.md) · [96 parcours avec retraits](evidence/U884b-cases.json.gz) · [200 parcours appariés](evidence/U884b-general.json.gz) · [270 niveaux](evidence/U884b-levels.json.gz)

Le premier gel `20f57cd68b45a351306accedce9e86c410be0e1b` aboutit à 26 jeux sur 40 et 183 niveaux sur 270, 4 840 commandes, contre 25 et 177 en 4 785 sous U882. L'examen des transitions montre deux parcours modifiés parmi les 40. Le redémarrage reproduit les choix. H absent à l'épreuve. Cette expérience sur des ouvertures de développement ne donne aucune mesure de transfert indépendant.

**DAME.** Les 59 commandes réussissent les six niveaux. Les 53 images de poursuite confirment la population, les positions annoncées et les destinations offertes. Sept lectures excluent une hypothèse de portée. Le retrait de la mise à jour n'altère pas le parcours. Inverser la visite des transitions change la commande 7 et termine aussi en 59. Le premier projet accepté donne 64 commandes. La portée commune arrête après deux niveaux, le retrait du changement d'attribut après trois et celui du changement de destination après quatre. Au geste 38 les deux commandes sont identiques. L’arrivée annoncée au site 10 au lieu du site 6 est contredite. Les sites sont des indices locaux attribués par le lecteur.

**DICO.** Il reste à zéro niveau dans les deux cas. Avec le nouveau calcul il ne tente plus les deux premiers gestes. La construction de partitions géométriques sur des motifs répétés épuise ses 32 branches avant la comparaison de l'ancien moyen d’enquête. L'absence de registre aurait suffi à écarter toute cette recherche. Le résultat agrégé cache donc une interférence. Les 4 840 commandes ne sont pas un objectif d’optimisation.

**Contrôle à suivre.** Vérifier d'abord la prémisse commune la moins coûteuse, puis seulement construire les partitions si elle est satisfaite. Contrôler que DICO retrouve les deux gestes antérieurs et que tous les autres choix sont conservés. La condition est générale, le code ne reçoit aucun identifiant de cas. Conserver les résultats de ce premier passage comme témoin et mesurer le coût du nouvel ordre. Cet ordre est proposé par le développeur. Sa reconstruction par le raisonnement de l’élève reste une question N3.

```sh
node --max-old-space-size=6212 scripts/unified/transmission/cohort-results.mjs
```
