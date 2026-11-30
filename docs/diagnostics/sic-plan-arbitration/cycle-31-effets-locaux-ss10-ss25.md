# Cycle 31 — Couverture locale de SS10–SS25

Le dénominateur reste les **2 905 paires niveau–marqueur** du relevé des 128 niveaux. Le moteur testé reste `443108f7`. Les trois lots utilisent des arènes synthétiques scellées avant leur rejeu. Les jeux officiels SS10–SS25 restent sous scellés.

Le registre passe de **712 à 2 273 présences attestées sur 2 905**, soit **24,51 % → 78,24 %**. Les **36 types sur 59** attestés comprennent 25 nouveaux types. Il reste **632 présences et 23 types** à attester. [Registre par niveau](cycle-31-registre-marqueurs.json)

Pour chaque marqueur, le banc rejoue une arène par le service SIC avec des images publiques. Il confronte chaque image au résultat obtenu en rejouant physiquement la même commande dans un état de vérification séparé. Il conserve le marqueur dans la branche qui aboutit à la victoire. Les événements annulés par undo ou reset sont retirés. La contre-épreuve interdit toute transition qui produit le même marqueur et cherche un chemin de remplacement dans **96 opérations**. Un marqueur reçoit un crédit quand au moins deux strates passent le rejeu natif et que leurs recherches atteignent un épuisement borné. Un simple état de recherche au plafond de calcul ne suffit pas.

| Lot | Rejeux réussis | Condition de mesure |
| --- | ---: | --- |
| Marche, sélection, pression et poussée | 6/10 | 96 opérations et 45 secondes actives par arène |
| Appuis et circuits | 11/11 | 96 opérations et 90 secondes actives par arène |
| Traction, miroirs et échange | 11/11 | 96 opérations et 90 secondes actives par arène |

Le premier lot atteste la marche, le changement de contrôleur, la phase de porte, la poussée et sa phase physique, la poussée en file, la poussée d’un héros et le déplacement passif d’un héros. Les deux essais de traction y observent la traction d’une caisse puis atteignent le plafond de temps. Ils n’apportent aucun crédit. La phase de poussée et l’effet de poussée ont chacun leur propre entrée dans le dénominateur d’origine.

Le lot des appuis et circuits retrouve le manifeste historique des neuf chaînes physiques et y joint deux arènes de transport de partenaire. SIC gagne également après quatre resets répartis sur deux arènes. Les nouveaux crédits portent sur l’emploi d’un appui et d’une plateforme, l’apparition d’une plateforme, les libérations de commande, les fermetures de portes, le déplacement d’une caisse par piston, la pression de trois rôles et le déplacement de charges et d’appuis par chant. Les marqueurs de ce lot portent le compteur de **1 445 à 1 952 présences sur 2 905**.

Les six nouveaux marqueurs du lot de transport certifient la phase de traction, les tractions d’une caisse et d’un miroir, le déplacement d’un miroir, la réflexion d’une caisse et l’échange d’une caisse par le Magicien. La traction et le déplacement du miroir sont attestés dans une cascade vers un piston et dans un passage à plateforme. Les deux échanges de caisse donnent ensuite la charge à transformer en appui, avec deux partenaires aux commandes différentes.

Les preuves restantes les plus fréquentes portent sur la relève continue d’un contrôleur (76 présences), la sortie provisoire d’un but (61), l’échange de héros (53) et la relève après relâchement (46). La relève continue exige de vérifier que la pression persiste dans chaque phase du geste où le détenteur change. Les trajectoires qui rétablissent la pression après une rupture doivent être vérifiées sous leur propre marqueur.

[Scellement local](cycle-31-scellement-effets-locaux.json) · [Reçu local](cycle-31-recu-effets-locaux.json) · [Scellement appuis](cycle-31-scellement-appuis-circuits.json) · [Reçu appuis](cycle-31-recu-appuis-circuits.json) · [Scellement transports](cycle-31-scellement-transports.json) · [Reçu transports](cycle-31-recu-transports.json)

## Reproduction

```sh
node scripts/audit-sic-reasoning-matrix.mjs matrice.json docs/diagnostics/sic-plan-arbitration/cycle-30-recu-traversee-poids.json docs/diagnostics/sic-plan-arbitration/cycle-31-recu-effets-locaux.json docs/diagnostics/sic-plan-arbitration/cycle-31-recu-appuis-circuits.json docs/diagnostics/sic-plan-arbitration/cycle-31-recu-transports.json
node scripts/audit-sic-requirement-ledger.mjs registre.json matrice.json
```
