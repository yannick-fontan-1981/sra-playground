# RS-05Y · SS13 L5 au geste 313 depuis L1

Le pilote SIC de la branche expérimentale obtient **cinq crédits en 313 commandes** avec mémoire continue. Les quatre premiers niveaux gardent les commandes, animations et tickets de V. Le premier changement est la sélection au geste 276. Le L5 prend 38 gestes, huit séries et 30 continuations. Au L6 la session atteint le plafond de 240 actions sans crédit. Le [tableau composite](niveaux.csv) passe à 31 crédits en 1 549 gestes, en conservant les références antérieures des six autres jeux.

## Comment la décision est prise

Le [lecteur](field.mjs) cherche un motif dont plusieurs commandes partagent les marques. Il reconnaît les acteurs et les échanges déjà observés. Il propose provisoirement une nouvelle charge dont le dessin rappelle celui d’une charge connue. Un changement de modèle doit rester vérifiable par les retours.

| Geste du L5 | Décision et preuve |
|---|---|
| 1 à 5 | C23 propose une activation simultanée. C13 compare une modification du motif à son maintien. Libérer la première plaque prend deux gestes, les deux modèles prévoient le même dessin. Occuper les deux en prend cinq. Au geste 5, le dessin change. |
| 6 | Remplacer le deuxième acteur par une charge conserve le dessin. Les deux acteurs sont maintenant disponibles. |
| 7 à 22 | Un acteur reste dans une composante déconnectée des destinations. Une diagonale est déplacée. La seule commande non affectée aux déplacements ou à la sélection produit le transfert projeté. |
| 23 à 38 | Les deux acteurs traversent la case initialement inconnue en conservant les deux appuis. Le moteur du jeu accorde le crédit. |

Les [contrôles](verify.mjs) rapprochent les commandes et tickets à la collecte puis vérifient les empreintes depuis L1, les positions avant le crédit, la relève, les deux traversées et la continuité. Les [phrases](reading.json) sont composées hors interface à partir des projections et des observations. Les 38 gestes ont une vérification et une observation, deux ont aussi une justification. Le texte ne fournit aucune prémisse au pilote.

## Ce que l’expérience tranche

La [session continue](receipts.json) utilise `af2e5e8d7`. Elle prédit deux retours, vérifie le changement puis poursuit. La suite des mesures de [X](../rs05x/README.md) n’est jamais injectée dans le pilote. À lui seul, le passage de 10 à 11 écarte le dessin fixe et laisse quatre tables binaires possibles. Avec les autres configurations des archives, seule la conjonction reste compatible dans le modèle instantané à deux entrées. Cette comparaison rétrospective ne démontre pas une causalité indépendante des autres variables.

**Correction après la session.** Sur la présentation inversée, avec couleurs et commandes permutées, l’autre chemin de même longueur passe au contact d’une charge mal connue. La partie se termine au geste 19. Le [pilote révisé](trial.mjs) utilise la protection déjà disponible pour les objets de rôle incertain. Il passe à 45 gestes, puis à 38 dans les deux orientations lorsque la recherche reconnaît aussi leur contribution au maintien. Le classement mobilise désormais le calcul commun des expériences et la révision explicite des modèles. Les sept contrôles du pilote révisé sont des simulations physiques après restitution du préfixe. Les 38 commandes, projections et images de la présentation d’origine coïncident avec la session continue. Aucune seconde session complète SIC n’est attribuée à la révision.

| Contrôle | Résultat |
|---|---|
| Complet, inversé, direct avec les mêmes possibilités | Crédit en 38 chacun |
| Retour masqué | Suspension au geste 5 |
| Dessin artificiellement maintenu | Réfutation de la proposition au geste 5 |
| Retrait de la proposition conjointe | Aucune proposition de ce pilote |
| Retrait du transfert | Suspension après le geste 6 |

L’égalité avec le témoin direct interdit d’attribuer le crédit à un avantage propre d’Inner Voice. Le retrait de la proposition entière ne sépare pas les effets de C13 et de C23. Le pilote est explicitement activé au banc. Le site et le moteur par défaut ne reçoivent pas cette politique.

## Reproduction

```powershell
$d = 'docs/diagnostics/sic-raisonnement-symbolique/rs05y'
node "$d/verify.mjs"
node "$d/levels.mjs"
node "$d/reading.mjs"
node "$d/controls.mjs"
```

Le dernier contrôle recalcule les sept conditions. Les trois premières commandes suffisent pour relire les résultats archivés. Le [protocole](PROTOCOLE.md) signale les limites du transfert.
