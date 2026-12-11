# Reprendre la généralisation SIC

**G01 clos le 11 décembre 2026. Prochaine unité proposée · G02, R04.** [Plan](README.md) · [Bilan G01](G01/README.md) · [Répertoire](G01/INDEX.md) · [Dossier sur l’indice visuel](G01/INDICES.md)

La branche documentaire est `docs/sic-generalisation-composition-20261209`. Jalons du registre, dans l’ordre de construction.

| Révision | Pièces |
| --- | --- |
| ac24b4b22258a3787d4afcd257cb0c1d9fe4e948 | Organisation et critères de passage |
| 22e885546e3b928630a28a2f553daa0684849d64 | Extraction des deux corpus historiques |
| d4c10e6dd397899e756e498eafd8439eb71e7cdb | 20 hypothèses conditionnelles, 98 variations et consultation par code |
| 9ac87912b523b0b44a8075f50b4b0a15071f89f6 | Dernière source des lecteurs, 19 tests de marque et 13 tests de non-régression des lecteurs |

Cette fiche et le bilan suivent les quatre jalons. Vérifier la tête distante et les modifications éventuelles. Sources figées de G01 dans [mesures.json](G01/mesures.json). La tête de main et la version du moteur 4f9d2632 qui a produit F sont distinctes.

## Première hypothèse à qualifier

**Quand une nouvelle interrogation est-elle encore justifiée ?** Si le système est déterministe, la situation pertinente stable, l’observation complète et la réponse déjà acquise, une répétition qui ne départage aucune hypothèse, ne produit aucun effet utile et n’ouvre aucun accès devrait céder la place à une alternative utile admissible. La seule identité de deux images ne permet pas d’établir ces prémisses.

| Pièce | Rôle et limite |
| --- | --- |
| [P09, échec archivé](https://github.com/yannick-fontan-1981/sra-playground/blob/12e62677a9b0b8e21f5598fd6265869491fb26e3/docs/diagnostics/sic-p09-compositions/next-failure.json) | Une interrogation acceptée ne change pas les faits utiles. Première divergence entre bras A5, première répétition stérile A6. Les 92 interrogations incluent la première. Les deux bras s’arrêtent à 96 gestes. Une politique fondée sur les observations réussit en huit gestes. |
| D80 · REGN L1 A3 | Examiner les autres branches accessibles. La prédiction du témoin V8 est confirmée. A3 dans F est déjà au L2. |
| D91 · LS19 L1 A13 | Une nouvelle commande peut vérifier un blocage. Retour classé sans prédiction vérifiée. A13 dans F est au L2. À conserver comme question de contrôle, sans déduire que l’utilité est prouvée. |
| D23 · essai inédit | Vérifier que le changement de priorité laisse ouvertes les commandes admissibles qui n’ont pas encore produit de retour interprétable. |

Le dossier [P09](https://github.com/yannick-fontan-1981/sra-playground/blob/12e62677a9b0b8e21f5598fd6265869491fb26e3/docs/diagnostics/sic-p09-compositions/BILAN.md) est une expérience à part. Le générateur et les intervenants de son banc ne sont pas automatiquement disponibles dans le moteur de main. L’identité des pièces et la possibilité d’observer la même décision sont à établir en premier. L’échec archivé ne prouve aucune défaillance actuelle.

## Prompt de continuation

```text
SRA — Généralisation G02 — R04 — Décider de répéter un essai

Reprends yannick-fontan-1981/sra-playground.
Branche documentaire docs/sic-generalisation-composition-20261209.
Dernière source G01 vérifiée 9ac87912b523b0b44a8075f50b4b0a15071f89f6,
suivie du bilan et de REPRISE.md. Vérifie les têtes distantes avant toute modification.
Main de référence 1e48ce6c03513fe87ef14be3f751fe5031a7fd01.
Expérience EBG à laisser intacte experiment/sic-ebg-production-20261211,
570782c5565e378f6a0aee64ab37cfde18664612.

Lis AGENTS.md, docs/diagnostics/sic-generalisation/REPRISE.md,
le plan README.md et G01/README.md. Utilise dans G01 le lecteur
python3 -B catalogue.py R04 puis les fiches D23, D80 et D91.
Réutilise les archives G01 et les reçus historiques. Ne relance aucune
campagne et ne réouvre pas les contrastes EBG ni le lot G50T.

Question unique. Le moteur distingue-t-il une interrogation dont le retour
ne peut plus rien changer d’une répétition qui peut encore produire une
preuve ou un effet utile ? Commence dans un domaine déterministe sans délai,
sans cumul et sans évolution autonome. Une action inconnue ou un retour
illisible reste ouvert.

1. Retrouve le cas p09-next-counterexample-stationary-inquiry, graine
26113009, moteur historique 6aca6b24da3799845cd74c407d73e5127938f898,
dossier docs/diagnostics/sic-p09-compositions au commit documentaire
12e62677a9b0b8e21f5598fd6265869491fb26e3.
Contrôle next-failure.json et le SHA-256 du reçu next-failure-receipts.jsonl.gz.
Le cas et le reçu font foi sur le défaut d’en-tête. Sépare A5 de A6.
Reconstitue les faits accessibles, l’alternative admissible et l’acteur
qui possède la décision. Vérifie ce qui vient du banc et du moteur.

2. Vérifie sur le main réellement visé si ce choix est atteignable par les
mêmes entrées publiques depuis L1. Isole tout adaptateur sur une branche
d’expérience distincte. Ne transplante pas le décideur expérimental dans
le moteur évalué. Si le premier écart est antérieur, localise-le et
documente la portée réelle du constat sans attribuer l’ancien échec à main.

3. Avant tout nouvel essai, fige la source, les plafonds, le préfixe,
le rival informatif, les observables et les motifs de réfutation.
Conserver les plafonds du cas historique pour la comparaison correspondante.
Aucun état caché, aucune destination fournie, aucun retour futur.
Conserver les essais admissibles et les inconnues. Distinguer absence
d’effet, information nouvelle, besoin de confirmation et effet différé.
Prévoir un contrôle où répéter est utile et un cas de retour illisible.
Ne valider ni l’un ni l’autre sur le seul intitulé de D91.

4. Qualifier la règle sans correction du moteur. Comparer à budget égal
seulement les bras justifiés par les preuves disponibles. Relever la
première décision, la première commande, le changement de savoir, le coût,
la reprise, l’effet consommé et la satisfaction de l’obligation.
Séparer les essais hors score, les versions, les secours et les coupures.
Conclure pour le domaine observé. Si le banc est incompatible, préparer
un test G03 indépendant au lieu d’inventer un échec.

Extractions ciblées et commits réguliers poussés et vérifiés.
Pas de SS10–SS25, ni campagne générale, ni intégration à main,
ni publication. Bilan argumenté, mise à jour du registre et prompt de reprise.
```
