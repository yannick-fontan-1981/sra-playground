# RS-06J · Retirer une prémisse tout en gardant un rôle

[Comparaison](results.json) · [Observation native](observe.mjs) · [Vérification](verify.mjs) · [Expérience antérieure](../rs05i/RESULTATS.md)

## ONDE, du L1 au L6

Sur le moteur H, le parcours libre conserve ses **six crédits en 32 commandes** (7, 4, 3, 6, 6, 6), avec la même empreinte que RS-05I et P. Un seul geste exécuté utilise ce test de rôle. La procédure relève les propositions, puis vérifie le geste réellement envoyé, sa source et le crédit.

- Au geste 7, le clic (47, 1) termine L1. Le rôle se retrouve sur L2. Les deux commandes suivantes ne suffisent pas à décider de le réutiliser.
- Au geste 10, le clic (18, 35) déplace le cadre de (2, 1)–(6, 4) à (9, 1)–(13, 4). La mémoire détient maintenant un indice supplémentaire.
- Au geste 11, parmi 29 candidats, C25 conserve le rôle, C08 porte l’indice de déplacement et C13 oppose les deux réponses prévues. SIC choisit (47, 1) et obtient le crédit. L’ordre ordinaire proposait (45, 35).

## Le rôle et la preuve du déplacement sont séparables

Les trois traitements utilisent exactement la liste de candidats du geste 11. Le rôle sans déplacement correspond à la mémoire effectivement observée après le geste 9. Ce sont des comparaisons locales du classement. Le jeu reçoit uniquement la commande de la politique native.

| Mémoire simulée | Déplacement masqué | Déplacement de nouveau disponible |
|---|---|---|
| Oubli du rôle et du déplacement | (45, 35) | (45, 35) |
| Retrait de la seule preuve du déplacement | (45, 35) | (47, 1) |
| Maintien même sans preuve accessible | (47, 1) | (47, 1) |

Seul le retrait sélectif suspend puis rétablit la préférence. Les deux retraits historiques de C08 et C25 depuis L1 coûtent chacun 12 gestes sur la version de RS-05I. Les coûts ne s’additionnent pas. Le parcours actuel ne montre pas de contradiction spontanée à cette décision. Aucun gain supplémentaire ni transfert de la politique de LP85 à ONDE n’est attribué à J.

## Où le suivi des 28 cohérences est incomplet

La procédure de suivi commune compte zéro application sur ONDE pour ces trois règles, y compris sur le parcours instrumenté. Le [lecteur local](../../../../src/sic/visible-relations.ts) propose le clic et le journal d’exécution le confirme. Un compteur nul ne démontre donc pas une absence d’influence.

Sur les 111 jeux, 109 empreintes sont communes à I et P. COMB et TEQU divergent. Les [retraits de I](../rs05i/decisions.csv) concernent 22 décisions distinctes sur six jeux. C13 intervient seule parmi les retraits décisifs sur 15 gestes, avec C02 sur trois, avec C20 sur trois et avec C08 et C25 sur un. Ces valeurs restent historiques, même quand les empreintes coïncident. LP85 a changé depuis P.

## Reproduction

Avec Node 24 depuis la racine, charger `./docs/diagnostics/sic-raisonnement-symbolique/rs06j/observe.mjs` par `--import` dans NODE_OPTIONS et définir SIC_REPLAY_REFERENCES sur `docs/architecture/sic-replay-reference-levels-20261126.json`. Exécuter `node scripts/check-sic-chronological.mjs ONDE auto <journal> 1 sic active`. Fournir le journal à `verify.mjs`. Les autres jeux sont lus à partir des mesures déjà acquises.
