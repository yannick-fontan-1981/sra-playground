# AR25 — correction de persistance après A91

Source en échec : `dcbcd84b121e55a51857781de9980ca40c570c91`, run `48475070372`. AR25 a exécuté A91 au début de L5, puis le stockage natif a refusé l’état ; ce run n’atteste pas un parcours complet de 255 actions. Le message est « Native retained state requires explicit JSON values ».

Le producteur ajoutait `explanationReturn: undefined` aux retours orthogonaux sans événement nouveau. Les trois cas narratifs précédemment testés, A132/A209/A225, avaient tous un événement et ne pouvaient révéler cette absence invalide. A91 est le premier retour orthogonal ordinaire du parcours ; aucune sélection inattendue ni nouvelle cible ne justifie un fait additionnel.

La correction supprime la mémoire explicative précédente dans une copie locale puis ajoute la clé uniquement lorsqu’un nouvel événement existe. Les contrôles, le monde mesuré, les commandes et les prédictions ne changent pas. Le validateur natif n’est pas modifié ni contourné.

La fixture `sic-reflection-returns-874aeb06.json.gz` conserve ses cas874 et ajoute explicitement le contre-exemple A91 du source ci-dessus dans `serializationCases`. Son plateau après est le paquet public du run échoué ; il ne constitue pas un état natif retenu avec succès. Le test reproduit `propose` → `after` → `record` et appelle la vraie frontière `retainNativeJson` sur tout l’état de la famille. Il échoue sur le producteur précédent avec exactement le message du run, puis passe après correction. Les cas narratifs avec événement passent aussi cette frontière.

Validation locale : 22/22 tests ciblés passent (13 AR25,9 R11L). Le contrôle TypeScript ciblé a été lancé avec les options exactes du projet, puis interrompu par le système (code137), sans diagnostic ; il ne constitue pas une validation de types de ce correctif. Journaux avant/après dans les artefacts de travail ; la CI complète reste la validation de branche.

Prochaine action exacte : intégrer le correctif, rejouer la petite série depuis L1, exiger255actions/8niveaux pour AR25 et l’identité des commandes/préfixes avec F, puis relire les deltas A132→133,A209→210,A225→226 et les cadrages modifiés. Aucune note ni admission n’est augmentée au titre du run interrompu.
