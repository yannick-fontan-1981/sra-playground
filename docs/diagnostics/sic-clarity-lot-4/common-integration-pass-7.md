# Remise commune du lot 4 · campagne 7

La branche de travail est **codex/sic-clarity-lot-4**. Le [bilan](pass-7/README.md), la [sélection](pass-7/decisions.json), les [certificats](pass-7/certificates/) et les [preuves natives](pass-7/artifacts.json) décrivent le gel [388cb666](https://github.com/yannick-fontan-1981/sra-playground/commit/388cb6665077293a13a6cbaab48cc4a8b081c6d9). Les [résultats précédents](common-integration-pass-6.md) restent consultables. La fusion vers main et la décision d’admission appartiennent à l’intégration commune.

## Sélection à vérifier sur le code réuni

Les [21 jeux](pass-7/review.md) conservent les 9 634 positions de P6 et proposent 128 ajouts. Chacune des 9 762 propositions possède un certificat lié à sa ligne native et à ses preuves. Réutiliser les empreintes du [gel](pass-7/source.json) pour détecter les modifications de la source exécutée. Vérifier les signatures sur la source combinée avant toute admission. LS20 reste le témoin du producteur partagé.

Les 1 884 réserves éditoriales conservent l’hérité. Un champ voisin qualifié ne justifie aucune promotion. Comparer les 1 347 pertes précédentes et les 470 nouvelles séparément, soit 1 817 positions distinctes encore orange. Les [variations par jeu](pass-7/playground.md) donnent les 1 857 champs blancs et 9 789 orange. Le registre complet des autres lots est inchangé.

| À réexaminer | Why modifié | Why identique | Check identique | Total |
|---|---:|---:|---:|---:|
| CN04 | 137 | 23 | 160 | 320 |
| SC25 | 61 | 0 | 61 | 122 |
| S5I5 | 13 | 0 | 13 | 26 |
| CRAF | 1 | 0 | 1 | 2 |
| Total | 212 | 23 | 235 | 470 |

Chaque paire concerne la justification et le contrôle d’un même geste. Le [recalcul des signatures](pass-7/audit-orange.mjs) retrouve les 235 signatures antérieures du Check lorsque seule la clause de justification P6 est rétablie dans le choix capturé hors production. La signature protège la relation entre la décision et le texte. Revoir cette relation à chaque position avant de réadmettre une question inchangée. Préserver l’incertitude sur AS66 A21, WA30 A74–80 et A613, LS19 A175 et SS02 A542.

## Commandes de contrôle

Depuis la racine du dépôt, les commandes suivantes vérifient les matrices et exportent les certificats sans toucher aux admissions.

~~~sh
D=docs/diagnostics/sic-clarity-lot-4/pass-7
python3 "$D/verify.py"
python3 "$D/signatures.py"
python3 "$D/qualification.py" --certificates > /tmp/lot4-p7.jsonl
python3 "$D/qualification.py" --historical --certificates > /tmp/lot4-p7-anterieurs.jsonl
python3 "$D/qualification.py" --new-losses --certificates > /tmp/lot4-p7-nouveaux.jsonl
~~~

Les trois exports contiennent respectivement 9 762, 1 347 et 470 lignes. Les deux derniers sont des sous-ensembles du premier.
