# Lot 1 · Résumé ordinaire

[PR 321](https://github.com/yannick-fontan-1981/sra-playground/pull/321) sur `codex/sic-clarity-lot-1`. Départ 896fcb059a5b87857af369eb8b44da7099c21717, main 1e48ce6c03513fe87ef14be3f751fe5031a7fd01, site privé v382 avant publication. Arbre de v382 identique à GitHub 8ba33093ab9a5df17b87dfc1e78ff1cf37d76a65.

[C10](campaign-10/BILAN-21.md) 2a34ae3d8807745c662b56210017210ca002c83f, run 48788148139, 8 jobs réussis, audit 16524064309. [Main](main-1e48ce6c.json) sur ces reçus, 929 composés et 10 732 orange. La branche en avait 1 146 et 10 515. Les 47 corrections de revue ne sont pas des autorisations de production.

Pilote da304c67, run 48814954993. Reconstruction 25fe0851, run 48815695945. Qualification e11fbd5c, run 48816493771, contrôles 16538424421. Le test initial confondait la miniature du bouton et l’échantillon de changement conservé après 96 retours. Correction 8d013b98, preuve dcb0f44a, run 48818700931, archive 16542980154. Les trois liens et les deux comparaisons DC22 sont vérifiés dans Chromium.

Demande 5. La reconstruction initiale perdait la validation du reset de SS04 (archive 16540153265). Les 4 catalogues actifs sont à nouveau liés aux producteurs vérifiés. Le registre navigateur retrouve exactement 838d5d8b… et les 957 décisions G et F sont inchangées. [45 rapprochements](ordinary-pairs.json) ajoutés aux 5 428 empreintes. [Décompte](ordinary-admissions.json) sur reçus, 6 619 composés et [5 042 orange](ordinary-unresolved.json). Requalifier le build corrigé, vérifier les contrôles de PR, fusionner, publier et relever les SHA.

`node scripts/build-sic-choice-rationale-registry.mjs && node scripts/verify-sic-integration-retained.mjs && node --expose-gc scripts/audit-sic-lot1-unresolved.mjs /tmp/orange.json`
