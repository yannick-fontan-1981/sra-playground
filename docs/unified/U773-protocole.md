# U773 · Même image, lois ou buts différents

[Consigne de distillation](GSA-distillation-bidirectionnelle.md) · [Question ouverte par FT09](distillation/FT09.md) · [Révision U772](U772-revision.md) · [Filiation](GSA-filiation-specialisation-apprentissage-continu.md)

## Ce que l’on met à l’épreuve

Le calcul d’une règle entre deux échelles, la composition des effets et la révision quand deux causes prévoient le même retour sont déjà codés. Il s’agit de savoir s’ils fonctionnent sur de nouvelles structures du même langage perceptif, y compris quand une seule des deux conventions est valide. La création de la méthode et sa récupération après redémarrage ne sont pas mesurées par cette première épreuve. Les exemples d’essai et le diagnostic FT09 sont exposés.

Tirage unique depuis le SHA complet de U773a, après publication et contrôle de la tête. [Générateur](../../scripts/unified/referential-draw.mjs), [rendu et transitions](../../scripts/unified/referential-world.mjs), [bornes indépendantes](../../scripts/unified/referential-limits.mjs), [lecture des seules entrées publiques](../../scripts/unified/referential-session.mjs), [conditions](../../scripts/unified/referential-policies.mjs), [exécution et rejeu](../../scripts/unified/referential-study.mjs). Le SHA alimente le générateur. Aucun score ni critère de résolution n’intervient dans la sélection. Les 112 bases, leurs deux lois et leurs deux rendus sont conservés. Après lecture des résultats, tout le lot devient du développement. Aucune donnée native ou du jury n’est admise dans l’apprentissage.

## Avant le premier tirage

Une image de 64 × 64 pixels porte plusieurs petites figures de référence avec une valeur centrale et huit signes. Tout autour, huit sites binaires répondent au clic. La valeur correcte peut dépendre du signe seul ou de sa relation à la valeur centrale. Le motif peut changer d’orientation et de polarité. Un site sans marque bascule sur place. Une marque peut agir sur place, sur le destinataire indiqué, ou les deux. Une cible absente ne subit aucun effet. Un clic hors support n’agit pas et coûte un geste. Ces règles décrivent le générateur. Le pilote reçoit exclusivement l’image, le menu public et le nombre de gestes restants, puis l’image suivante ou un crédit sans image. L’orientation, le type d’épreuve, les attributions, le nombre de fautes, les colonnes d’effet et le but restent chez l’examinateur.

| Famille | Bases | Deux mondes de même apparence | Risque cherché |
|---|---:|---|---|
| relative | 16 | Même but relatif, contact ou effet conjoint | Confondre valeur et relation au centre |
| absolute | 16 | Même but absolu, contact ou effet conjoint | Étendre à tort la règle relative |
| chain | 16 | Même but, contact ou effet conjoint en chaîne | Détruire ce qui est déjà correct sans prévoir sa restauration |
| distant | 16 | Même but, effet uniquement distant ou conjoint | Interpréter un silence comme un échec de la mesure |
| boundary | 16 | Même but, tous les destinataires marqués sont absents | Déduire une cause que rien ne permet de départager |
| meaning | 16 | Même action, convention relative ou fixe | Choisir un seul but alors que les deux sont possibles |
| rare | 16 | Même action, valeur constante ou dépendante du signe présent dans une seule origine | Traiter des répétitions issues d’une seule origine comme des preuves indépendantes |

Quatre panneaux de signes par scène, sauf deux pour rare. Chaque base est rendue avec deux grossissements, couleurs, espacements et translations. Les lois jumelles gardent le même rendu et la même limite. Les apparences corrélées ne comptent pas comme des bases supplémentaires. Les actions sont bornées selon la famille par le générateur, avec deux à quatorze gestes. Fin à la première abstention, au crédit ou à l’épuisement de ce plafond. Les coûts de K sont ceux du pilote gelé, 32 branches par décision, 60 000 développements, huit recherches, 300 000 transitions, quatre enquêtes, douze sondes et 12 288 tests par épisode.

## Témoins, critères et limites logiques

Le graphe détaché des 149 modules doit avoir l’empreinte `5f69622f2d7cd6e7dcce9bb7052c14ef4e277ff3b6c9570182e628fa83745fec` de U772a. Chaque bras a son processus. Chaque monde et chaque apparence démarrent avec un modèle vide distinct. Aucune mémoire de partie, aucun spécialiste décideur ni commande favorite. M0 reste inchangé.

- Critère principal, nombre de couples base et loi réussis sous les deux apparences, sur 224. Publier aussi les 112 bases entièrement réussies ou partiellement réussies, les gains et pertes par rapport aux témoins, les gestes, les abstentions et les coûts. Les mesures de durée sont descriptives.
- Comparer model au classement avec révision tronquée ranked et au précédent prior. Comparer first à drop et unlinked à neutral. Mesurer l’interaction par couple sur drop, ranked, first et model. La conservation devrait mieux protéger le choix court quand une marque sans destinataire précède la lecture distinctive. Elle peut ne pas aider le modèle complet. Signaler les pertes et les changements de décision sans gain.
- Comparer la prise en compte d’un effet vide avec silent, silentfirst et silentdrop. Contrôler le direct et la permutation des preuves. Comparer la lecture relative seule, absolue seule, locale seule, le regroupement sans retrait d’une origine, la suppression du signe, l’interdiction d’une dégradation temporaire, la désactivation du calcul et la reconstruction à chaque pas.
- Une règle fixe devrait suffire sur les bases absolues. Une règle relative devrait mieux réussir sur les relatives. Dans les cas rares ou à deux buts, l’abstention peut être rationnelle. Chercher les cas où une révision permettrait tout de même de réussir les deux. Rapporter une attribution erronée même sans effet sur le score.
- Pour les deux mondes, vérifier l’identité de chaque décision tant que le préfixe public coïncide. Rejouer les gestes. Distinguer le résultat sous connaissance parfaite de chaque loi et la meilleure stratégie permise par les observations. Les deux plafonds donnent à l’examinateur la paire de mondes, jamais au pilote.

Pour chaque panneau, les 256 configurations binaires donnent les distances exactes à chaque but. Des panneaux disjoints ont des coûts additifs. À but commun, une stratégie qui sépare les mondes peut placer le premier test distinctif en tête, car les basculements commutent et aucun choix antérieur ne dépendait de la loi. Il reste à vérifier les suites séparément. L’autre possibilité est un trajet commun sans séparation. À effets identiques, atteindre l’un des buts puis l’autre suffit dans les deux mondes. Le crédit ou son absence est le premier renseignement distinctif. Le meilleur ordre donne la limite. Comparaison indépendante à l’arbre exhaustif sur 25 petits cas, dont des mondes individuellement atteignables et conjointement inaccessibles.

Les [tests de développement](../../tests/unified/common-referential.test.mjs) emploient des motifs fixes exposés. Les 23 contrôles préparatoires sont passés sans tirer les cas réservés de C.

```sh
node --test tests/unified/common-referential.test.mjs
node scripts/unified/referential-study.mjs --draw ../u-lab/U773-twins.json.gz
node scripts/unified/referential-study.mjs ../u-lab/U773-twins.json.gz
```
