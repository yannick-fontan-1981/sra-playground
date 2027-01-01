# U810a · Rejouer la coopération après acquisition d'un moyen de placement

[Référence F10](U807-resultats.md) · [Calcul de K8](U808-resultats.md) · [Règle commune](../../scripts/unified/steering-relay.mjs) · [Conditions F11](../../scripts/unified/secondary-relay.mjs)

Vérifier que le modèle qui sait rétablir une condition à distance peut conserver la responsabilité du trajet dans le relais. L'ancienne version avait dû céder la main à un spécialiste sans historique après six niveaux sur SS03. L'essai isolé de U808 laisse prévoir deux crédits supplémentaires à K dans le relais, aucun gain de résolution et un surcoût de 17 gestes pour cette partie. Réexaminer les quarante trajectoires au lieu de substituer ce seul résultat.

L'hypothèse n'a aucune incidence sur l'autorité. La même fabrique reçoit avant le départ une politique et une archive de contrôle utilisable par l'examinateur après rejeu. Aucun droit de transfert, aucun plan du spécialiste dans K. Garder les deux conditions de U807 qui départagent la responsabilité conditionnelle et la reprise au premier abandon. Aucun réglage des quatre autres bras. La condition principale est `single`. `late` reste un contrôle négatif avec pertes attendues sur deux parties. Comparer chaque condition à sa version K7, vérifier les préfixes de K8 et les cessions à H même à commande identique. Conserver la comparaison des responsabilités et les coûts avec les gains et pertes sur A et B.

Aucun nouveau départ, plafond, accès au jury ou changement du défaut. Aucun apprentissage entre jeux. Sept tests passés, dont la relecture de U807 avec la fabrique partagée.

```sh
node --test --test-concurrency=1 tests/unified/common-secondary-relay.test.mjs tests/unified/common-steering.test.mjs tests/unified/common-steering-verdict.test.mjs tests/unified/batch-index.test.mjs
node scripts/unified/secondary-relay.mjs ../u-lab/U810-matrix single,late 3
```