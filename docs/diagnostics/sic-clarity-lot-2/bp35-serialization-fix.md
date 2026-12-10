# BP35 — correction de rétention au passage L4 → L5

Source du défaut : `dcbcd84b121e55a51857781de9980ca40c570c91`. Le rejeu natif atteint 116 actions / 4 niveaux puis s'arrête avant A117 à l'entrée L5 avec `Native retained state requires explicit JSON values`. Les journaux sont dans l'artefact de la série corrigée, dossier BP35. Ce résultat partiel ne remplace pas le reçu complet 874 (397 actions / 9 niveaux).

Cause : le complément de restauration de `reversalWitness` utilisait `??=` même quand la valeur de `reversal.spreadingRef` était absente. Cette affectation crée une propriété propre à valeur `undefined`, que la rétention native refuse. `JSON.stringify` l'aurait supprimée silencieusement ; le test de rétention réelle est donc nécessaire. Le même risque existait pour un témoin d'inversion absent.

Correctif spécifique : n'affecter chaque témoin que si la valeur source est différente de `undefined`. Les témoins présents restent conservés à la frontière immédiatement suivante ; un témoin déjà retenu n'est pas remplacé. Aucun choix, route, phrase ou registre commun modifié.

Blobs : `src/sic/protect-gravity-route.ts` = `c1faf9985f2af137f606f22ce0d2a3d87e4b2c05` ; `tests/sic-gravity-clarity.test.ts` = `eabeeb4a87e885d40e089eeb1f13964f2942d77f`.

Validation : le nouveau test appelle directement `retainNativeJson(family.state())` après restauration de frontières sans témoin, avec inversion seule et avec propagation seule. Il vérifie l'absence effective des propriétés sans preuve, l'aller-retour de restauration et la préservation d'un témoin existant. Avant correction : 17/18, échec reproduisant exactement l'exception native. Après correction : **18/18**. Typecheck ciblé strict des deux producteurs : réussi. Journaux intermédiaires `/tmp/bp35-review-tools/serialization-before.log`, `serialization-after.log`, `serialization-typecheck.log`.

Prochaine action exacte : intégrer ces deux blobs au prochain gel groupé AR25/BP35/CATL puis rejouer BP35 depuis L1 ; confirmer les 9 niveaux / 397 actions et l'égalité de trace F avant de revoir les champs changés. La correction locale et les tests ne sont pas encore un reçu natif complet.
