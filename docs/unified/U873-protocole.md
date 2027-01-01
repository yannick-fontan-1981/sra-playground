# U873a · Décider de reprendre ou de conserver sa propre preuve

[Les deux filiations](U871-continuite.md) · [État relu après redémarrage](U872-resultats.md) · [LS19](distillation/LS19.md) · [LS20](distillation/LS20.md) · [Contrat N3](GSA-trois-niveaux-enrichissement-intellectuel.md)

## Difficulté intellectuelle et propriété recherchée

Une affectation de tâches sur des ressources a déjà été calculée. Après réorganisation, la preuve est-elle encore utilisable ? Son retrait oblige-t-il à changer la conclusion ? Un réexamen doit consommer un calcul réel. Reprendre toutes les recherches peut épuiser le budget de l’épisode. Garder une justification périmée peut laisser une réponse exacte appuyée par une preuve fausse.

La première origine est le suivi d’un ensemble après fusion ou scission. La deuxième est le maintien d’un refus tant que les conditions de celui-ci restent réunies. Le rapprochement avec une preuve vient du développeur. L’élève ne voit aucune partie native et n’a jamais à deviner une identité de jeu.

### Liens fournis et objets construits

- Le [calculateur partagé](../../src/gsa/knowledge/common/finite-allocations.mjs) de MIND et THER travaille en C sur des affectations construites. Trois ou quatre demandes ont une ou deux solutions locales chacune. Les capacités portent sur quatre rôles. Les exemples sont des tableaux structurés. L’analogie et la convention sur les trois axes ont été proposées lors de la conception.
- Le [producteur de preuves](../../src/gsa/knowledge/common/allocation-certificate.mjs) énumère réellement les affectations. Si elles existent, il émet un témoin précis, puis en déduit les exigences minimales. Sinon, il cherche un sous-ensemble de rôles qui doit satisfaire davantage de demandes que sa capacité. Les exclusions de places attestent les plafonds. La construction des bornes, le passage des plafonds aux exclusions et la distinction entre témoin et pénurie sont fournis. Le calcul des tâches concernées, du sous-ensemble en pénurie et des quantités nécessaires est exécuté de nouveau à chaque problème.
- Les unités exigées par cette preuve sont regroupées ou scindées dans une nouvelle représentation. Les repères sont translatés, redimensionnés et éventuellement inversés. Une note accessoire varie. Le choix des deux axes fonctionnels de la nouvelle représentation reste à établir. Le dossier transmis avant le choix donne les deux relevés courants, places disponibles et places exclues, ainsi que les droits de chaque demande. Aucun verdict de validité ou de faisabilité future ne circule.
- Le [réviseur](../../src/gsa/knowledge/common/certificate-review.mjs) dispose de la fiche induite en C par U872, sans ses sources. Il choisit le relevé pertinent, consulte les comparaisons candidates et peut désigner jusqu’à deux questions déjà à traiter pour les rouvrir en premier. Chaque ouverture débite une recherche complète sur le problème actualisé et produit une décision, un témoin, puis une lecture de l’ancienne condition. Une conservation des mêmes bornes suffit. Une variation de borne peut laisser une pénurie sous une autre forme. Seule la vérification locale plus forte avec les rôles explicitement disponibles admet directement un déplacement de marge dans la coupe.
- Le réviseur corrige les hypothèses de liaison à partir de ces contrôles. Il fixe les décisions des questions restantes **avant** de recevoir les tableaux complets dont il a demandé le recalcul. À titre principal il exige l’accord des projections encore recevables, et rouvre si une autorisation a changé. Les cas de majorité et d’oubli du contrôle de portée sont gardés pour mesurer les erreurs masquées par le seul résultat final.

### Effet sur l’apprentissage suivant

Une seconde difficulté indépendante apparaît après ces décisions. Parmi quatre ressources, l’une rend un service possible lorsqu’elle peut servir la première demande dans une affectation complète. Laquelle ? L’élève propose un exemple, calcule les possibilités réelles et obtient seulement la réponse du service pour sa proposition. Un autre travail peut absorber une ressource apparemment permise. Jusqu’à quatre consultations, partagées avec la révision, sont autorisées. L’élève prédit enfin les réponses de douze nouveaux dossiers, dont quatre singletons, à partir des ressources justifiées. Le bit attendu, le rôle caché et l’identité de la famille restent chez l’évaluateur. Le vocabulaire de quatre hypothèses et les offres sont fournis. Cette acquisition locale disparaît à la fin de la tâche.

## Registre des épreuves avant le gel

Quatre cohortes issues de l’empreinte gelée, douze épisodes par régime, dix régimes. Les variantes de régime se partagent des problèmes, et ne sont pas des répétitions indépendantes. Les essais de mise au point sur d’autres graines sont exclus. Une forte charge comporte quatre preuves initiales, les deux charges plus faibles en comportent deux et trois.

1. Réorganisation seule, ajout ou retrait d’un appui, imitation de propriétés, modification d’un droit, perte d’un repère essentiel ou accessoire, changement de correspondance sur une partie des questions, lot mixte, puis deux charges moindres. Ordre inverse vérifié séparément.
2. À chaque épisode, dénombrer les témoins positifs et les pénuries. Vérifier la validité de l’ancienne preuve, la vérité de la conclusion actuelle et la légitimité de la justification retenue. Mesurer les réouvertures, fausses acceptations, pertes de réponse, droits contredits et reprises utiles. L’[examinateur](../../scripts/unified/relational/review-audit.mjs) recalcule par produit de petits ensembles locaux et évalue séparément le témoin ou la coupe, les prévisions et les nouvelles inductions.
3. Critère principal, nombre d’épisodes où toutes les preuves finales sont valides **et** la nouvelle règle est identifiée. Publier aussi chaque terme séparé, les réponses aux douze demandes, les gains et pertes appariés, les débits et les coûts CPU. Une économie de recherches accompagnée de davantage de calculs élémentaires ne prouve pas une économie globale.
4. Comparer à froid, retrait du droit de réutiliser après les mêmes choix et coûts, reprise entière, conservation, comptage, majorité et retrait tardif de l’avis, première demande, aucune enquête, inversion du signe des bornes, abandon de la garde des droits, économie des enquêtes si deux marches sont déjà disponibles, redémarrage et ordre opposé. Comparer aussi à la vérification locale exacte et à celle qui tolère une redistribution de marge. Ces deux derniers témoins disposent immédiatement de l’identification des rôles. Le coût de leur contrôle est débité. L’écart de visibilité est explicite. L’intérêt d’une inférence sous représentation dégradée ne justifie pas son emploi quand l’accès direct existe.

Même compte pour les deux tâches, 8 recherches complètes au plus, 60 000 développements, 300 000 transitions facturées, 12 288 tests, 12 sondes, 4 enquêtes, 32 branches par consultation. Les calculs du générateur et les contrôles externes restent séparés. Les processus ne lisent que la [fermeture déclarée](../../scripts/unified/relational/review-trials.mjs), sans autorité sur le pilote. H, U447z, les plafonds, les exclusions et l’absence de transfert C vers le natif sont préservés.

```
node --test --test-concurrency=1 tests/unified/certificate-review.test.mjs tests/unified/evidence-footprint.test.mjs
node scripts/unified/relational/review-study.mjs --collect <SHA>
node scripts/unified/relational/review-study.mjs --replay
```

Le premier enregistrement nécessite la révision gelée et des chemins libres. La relecture seule est disponible sans argument. Toute expérimentation sur la sélection automatique de la méthode de révision doit être distinguée de cette première application du parent appris.
