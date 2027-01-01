# U846a — Quelle observation permet de réviser un refus ou un lien ?

[G3](U834-generation.md) · [M4 et M6](U836-affinites.md) · [R2 et R9](U838-coherences.md) · [Contre-épreuves](U844-contre-epreuves.md)

Cette expérience de développement prolonge U842 et U844. [U845](U845-resultats.md) est une expérience distincte, sans mémoire ni transfert de données vers ce lecteur. Le pilote intact, les permissions natives, les spécialistes, F12, U447z et le site restent inchangés. A+B uniquement. Sont exclus les confirmations et le jury.

## Hypothèses antérieures au choix

1. Après un déplacement conjoint, chaque membre doit être attendu à sa propre position relative au repère principal. Un retour contraire réfute cet assemblage. Un témoin perdu sans mesure est incertain. Le projet qui avait besoin de la forme complète doit alors être recalculé. Les refus et visites dépendant de l'ancienne emprise sont périmés.
2. Le contact entre deux couleurs identiques peut effacer une frontière. Sous cette hypothèse on vérifie l’intégralité du masque déplacé, l’apparition d’au moins un pixel à l’arrivée et la disparition d’au moins un à l’origine. La preuve porte sur les pixels. L’identité et les causes alternatives restent ouvertes.
3. Le domaine d’une interdiction comporte une position, une commande et la région projetée. Une différence après le refus peut rendre l’essai à nouveau informatif. Une modification qui se prolonge hors de cette région peut provenir d’un autre événement. La limite est testée depuis les quatre côtés. À ce stade on renonce aux variations étendues seules. Cette décision peut manquer une véritable ouverture globale.
4. Une seconde tentative requiert le même lieu, la même opération, un changement pertinent, une action disponible, une sonde et une enquête. Une nouvelle réponse négative interdit de répéter cette tentative. Une réponse positive retire au refus son pouvoir d'interdiction. Le résultat vaut dans le contexte qui vient d’être mesuré.
5. Une substitution non annoncée reste une hypothèse. Les deux suites visibles identiques de U844 sont conservées. Aucun indice nouveau n'autorise à les départager sans geste.

Le moteur découvre les objets, les champs d’action, la composition des tests et les nouvelles commandes depuis les observations. Le vocabulaire, le lien initial entre mouvement et région à réexaminer, le rejet prudent d’une différence étendue et la limite d’un nouvel essai sont fournis. Le compilateur de relations est mutualisé avec U841. Le calcul direct résout exactement les mêmes implications. Le plafond et les débits sont communs aux décisions, prévisions et révisions.

## Contrastes déjà consultés

Au geste 4 de LS19 la comparaison stricte des contours retire un membre et perd le premier crédit. L'image montre les 48 pixels attendus, tous arrivés à la nouvelle adresse et tous absents à l'ancienne. Le test du masque rétablit les décisions. Sur AS66 au geste 6, une comparaison limitée au champ d’action réessaie après quatre pixels modifiés. Le reste du retour visible montre une modification continue de 48 pixels. L’essai échoue. L'analyse du voisinage l'écarte. Ces deux observations ont guidé le développement. Le traitement complet retrouve les trajectoires fusionnées U842 sur les vingt départs G3 examinés avant gel.

## Comparaisons

Les 13 lecteurs de `window-study.mjs` comparent le traitement à U842 combiné et à U842 indépendant des apports U841. Retirer l’hypothèse de frontière effacée, étendre le témoin à toute l’image, se limiter au rectangle, ignorer les refus, supprimer l’influence de la révision après calcul, limiter la composition à un tour, calculer directement la fermeture, parcourir à plat et permuter les producteurs. Les bras de coût ne donnent aucune rallonge. Les essais synthétiques de `window-challenges.mjs` ne sont pas des niveaux. Ils séparent une prévision correcte d'une simple tentative et la stabilité réelle d’un groupe du seul succès de sa tête. Conserver les deux lois derrière chaque préfixe d’ouverture.

Mesurer les 40 démarrages complets et leurs rejeux, gains et pertes par rapport à U842, coût de la lecture et de la révision, actions de réessai avec leurs retours, membres maintenus, retirés ou incertains, premier changement de commande. Conserver toute perte. Une absence de différence sur les gestes ne démontre pas l’utilité de la nouvelle représentation.

```sh
node --test tests/unified/continuity-window.test.mjs tests/unified/premise-challenges.test.mjs
node scripts/unified/window-study.mjs ../u-lab/U846-matrix model,prior,strict,anywhere,patch,stubborn,passive,short,direct,flat,permuted,alone,legacy 4
```

Exécuter sur copie détachée du gel et avec les seules autorisations existantes.
