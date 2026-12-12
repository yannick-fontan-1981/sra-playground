# Intégration de la campagne 9

Sur une projection partagée, passer le résultat de [withNinthCampaign](import-reviews.mjs) comme quatrième argument de createProjection. Le catalogue C9 reprend withEighthCampaign, qui reprend withSeventhCampaign. Aucun registre de branche ne doit remplacer le registre commun.

## Reproduction

La [qualification](../../../../.github/workflows/sic-lot2-fourth-release.yml) reconstitue les campagnes par ordre chronologique. Pour les vues historiques, défaire C9 avec eighthRegistry, C8 avec seventhRegistry puis C7 et C6 au besoin. Chaque inversion contrôle l’empreinte des avis, remplace chaque extrémité et rétablit la longueur des tableaux après vérification des cases ajoutées. Le test du registre commun utilise les deux sources natives séparément et compare également les absences de certificat.

La [liste des candidats optionnels C8](../campaign-8/checks/candidate-fields.json) est extraite des 98 comparaisons de reviews-c8.json.gz, reçu 16485065492. Pour chaque clé jeu/action, garder les noms de champs dont candidate n’est pas nul. Aucun texte n'est copié dans ce filtre. Les 106 comparaisons de C7 gardent leur propre liste. Ces listes ne s’appliquent ni à la campagne courante ni à l’affichage de production.

Le zoom supplémentaire modifie resolution-summary.ts. Le lecteur réversible de [conservation](../../../../scripts/verify-sic-integration-retained.mjs) garde les empreintes C8 et C9. FT09 et recovery citent ce fichier, SPOR et ESCT ne le citent pas. Après exécution de node scripts/build-sic-choice-rationale-registry.mjs le registre des scripts change de 82 lignes, dont 80 références à la source et deux catalogues. L'index du navigateur reste identique. Les deux index sont vérifiés après la construction. [Contrôle historique](../../../../.github/workflows/sic-lot2-retained.yml).

## Travail simultané

Le [contrôle de recouvrement](checks/compare.py) utilise des références distantes dans un dépôt temporaire distinct. Depuis la racine, lancer python docs/diagnostics/sic-clarity-lot-2/campaign-9/checks/compare.py --refresh --cache /tmp/lot2-c9 --output /tmp/lot2-c9/overlap.json. Le [résultat](checks/overlap.json) compare les deltas des lots à main, les conflits de fusion à trois voies et chaque changement prévu par les relectures.

Aucune des 51 positions de C9 ne recoupe les deltas de registre des lots 1, 3, 4 et 5 à la date du contrôle. Les 219 Check historiques SS07 restent distincts des signatures du lot 5. Les 23 cas anciens sont préservés. Les 26 renouvellements du lot 5 ont le même texte et leurs deux extrémités concordent. Ils ne doivent pas être importés ici.

Des conflits de sources entre branches de travail subsistent. Dans resolution-summary.ts, garder les grilles précédentes et d’entrée séparées, la preuve physique et le détail de passage. Dans resolution-reasoning.ts et resolution-explanation-migration.ts, conserver les chemins de projection des autres lots et la distinction entre clause ordinaire et planReading. Pour verify-sic-integration-retained.mjs, réconcilier la chaîne des empreintes avant de régénérer les deux index. Les contrôles sur les témoins intégrés ne simulent pas une fusion générale des cinq branches. Une telle fusion devra être vérifiée sur les 109 jeux.

## Reprise des comparaisons

Les données de travail volumineuses restent dans les artefacts. Après extraction de C8 et de C9, lancer node docs/diagnostics/sic-clarity-lot-2/campaign-9/checks/compare-dom.mjs DOSSIER_C8 DOSSIER_C9. Le programme contrôle les textes, variantes, couleurs, empreintes et comptes d'images historiques. Le contrôle passages.mjs vérifie séparément les canevas supplémentaires. Pour C10, extraire la présence des candidats de reviews-c9.json.gz avant toute modification du lecteur, puis conserver le rapport et les avis avec leurs empreintes.
