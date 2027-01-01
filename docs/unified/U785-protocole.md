# U785a · Décider quand la reconstruction et le recours au spécialiste se suivent

[Référence de relais](U771-relais.md) · [Modèle seul](U784-resultats.md) · [Mandat de filiation](GSA-filiation-specialisation-apprentissage-continu.md) · [Registre](distillation/registre.md)

## Pourquoi refaire le relais

Sur le dernier relais mesuré, K terminait les huit jeux sur lesquels il faisait un geste. H prenait les autres dès l'ouverture. K agit maintenant sur davantage de départs et peut rencontrer un obstacle après avoir modifié le monde, avancé d'un niveau ou dépensé une partie du budget. Un niveau gagné par K n'est donc pas une garantie de compatibilité. L'hypothèse exposée au risque est la conservation des 40 parties et des 270 niveaux.

## Comparaison engagée

Quarante ouvertures de développement A+B, jeu natif depuis le premier écran. Deux essais autonomes par ouverture. Le premier utilise K de U784 et le second la politique précédente intégrée dans le même gel. Aucun changement de méthode à la vue du code du jeu, du niveau ou du résultat antérieur. Les seules références de résultat sont lues après action et rejeu. L'accord du préfixe de K avec l'isolement est exigé pour les actions, les preuves avant le choix et les retours, indépendamment des crédits.

À la première abstention, H prend le contrôle jusqu'à la fin selon [la procédure antérieure](../../scripts/unified/rescue.mjs). Il reçoit le monde courant et le temps disponible, sans connaissance acquise par K ni répétition de son préfixe. Les exemples historiques de H restent soumis aux exclusions habituelles. Le lecteur de K observe les gestes suivants sans autorité. Ce travail est compté. Les événements de restauration débitent le même budget et restent distingués. Échec par épuisement ou arrêt définitif reste dans le dénominateur. Aucun retour en arrière vers un état caché.

Distinguer l'auteur du premier geste, les crédits de chacun, la première divergence d'action réelle avec H et avec le relais antérieur, le coût du chemin et les régressions. Si un départ régresse, contrôler la première perte de condition, la remise du compteur, la mémoire manquante, le moment de la cession et le droit de décider avant toute extension. Ne jamais combiner après coup deux parcours. Les gains sur A+B restent des résultats de développement. Pas de promotion.

```sh
node scripts/unified/realization-relay.mjs ../u-lab/U785-live model,prior 4
```

## Correction du reçu public

Au premier passage, la vérification se bloque quand un préfixe existe et qu'il n'a encore donné aucun crédit. Dans le cas d'une reprise expérimentale, chaque commande et son retour sont vérifiés par le rejeu, mais le reçu temporaire du délégué omettait l'empreinte comparée au retour de l'hôte. La comparaison exigeait cette empreinte uniquement avant le premier crédit. L'assertion empêchait la validation de l'archive. Les résultats partiels, dont 3/8 sur SS02 et 6/8 sur SS04 dans les deux bras, ne sont pas cumulés avec la nouvelle série.

U785r conserve cette égalité stricte et étend la comparaison aux reprises tardives. Le compteur relatif du délégué est ramené au compteur public pour former cette empreinte, hors pilote et après le retour. Les mêmes commandes, droits et plafonds restent imposés. Seules les deux conditions comparées du gel de référence restent en mémoire de l'examinateur après le premier rejeu, pour limiter son coût. Une nouvelle série complète est lancée dans un autre répertoire. Quatre contrôles ciblés passent.

```sh
node --test tests/unified/common-receiving-seal.test.mjs tests/unified/common-constraint-relay.test.mjs
node scripts/unified/realization-relay.mjs ../u-lab/U785-repeat model,prior 4
```