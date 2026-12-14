# RS-08G · Des présuppositions à des choix réellement exécutés

[Protocole](PROTOCOLE.md) · [Moteur](../../../../src/sic/motion-study.ts) · [Résultats](resultat.json) · [Vérification](verify.mjs) · [État des tests](checks.json)

Trois crédits de plus que le [moteur commun de 08D](../rs08d/README.md) sur les deux parcours étudiés. Ces crédits existaient déjà dans les pilotes de recherche. Les résultats des autres jeux de 08D n’ont pas été remesurés.

| Jeu | 08D | Pilote historique | Session native 08G | Arrêt |
|---|---:|---:|---:|---|
| SS15 | 0 | 3, dont L1 en 47 gestes | 1, en 45 gestes | L2, 240 commandes |
| SS13 | 0 | 5, dont L1 en 68 gestes | 2, en 49 puis 115 gestes | L3, 240 commandes |

Chaque session commence au L1 avec un travailleur. Aucun undo ni reset dans ces deux parcours. SS13 atteint L2 en 19 gestes de moins que le pilote, puis dépense 33 gestes de plus au L2. Au total il faut 164 gestes contre 150 pour deux crédits. Deux couples image et commande sont répétés au L2. Ce faible nombre ne démontre pas que tous les autres gestes servaient à explorer. Le premier écart du L2 apparaît à sa cinquième commande sur la même image.

## Ce que le moteur a appris

- C14 envisage que les deux positions visibles sont à satisfaire ensemble. Seul le passage de niveau atteste le crédit. C13 envisage un essai quand au moins deux modèles prévoient des résultats différents pour une commande disponible.
- Sur SS15, la sélection du premier geste conserve sept modèles. Au geste 2, la charge se déplace à distance, avec deux explications encore possibles. Le geste 14 isole l’échange pour l’autre acteur. Le geste 29 départage le champ limité aux charges du couplage collectif. Quatre sélections et trois essais discriminants figurent parmi les 45 gestes. Un appui issu d’une charge peut lui aussi se déplacer.
- Sur SS13, la projection est observée au geste 1. Au geste 5, une animation montre la pose prédite à la troisième image puis une autre charge se décale. C11 permet d’envisager un lien avec le contact. Le lecteur interrompt la série, conserve le premier effet et repart de la pose finale. Il n’attribue pas encore la seconde réponse à un mécanisme confirmé. La traction et l’échange sont départagés aux gestes 8 et 10.
- Après 22 commandes, un contour est masqué. La garde refuse la projection. Le planificateur cherche alors une autre route qui laisse les contours vérifiables. La version initiale bloquait au L1. Celle qui séparait les effets passait en 173 gestes avec reprise par les anciens lecteurs. Le contrôle des contours ramène ce coût à 49 gestes dans le lecteur commun.
- Les deux L1 ont été joués entièrement avec le suivi des hypothèses. Le L2 de SS13 est joué par les stratégies existantes. Son crédit est observé en continu, avec un effet possible de la mémoire et du trajet précédent. Son attribution spécifique à C13 ou C14 reste ouverte.

## Une présupposition modifie-t-elle la décision ?

Le [retrait individuel](withdraw.mjs) conserve le plafond de 240 commandes et s’arrête après un retour. À observation identique, retirer C13 ou C14 dans le lecteur ramène les deux jeux à la commande 1 d’étalonnage. Ce contrôle établit une différence de premier choix. Il ne mesure pas un parcours complet sous retrait.

Le [témoin direct](direct.mjs) reçoit les mêmes modèles, prévisions, observations et chemins. Il remplace la mise en correspondance, le classement et la révision du lecteur par des conditions locales et un filtrage direct. Sa cible est L1. Il ne représente pas les règles simplifiées qui ne possèdent pas les sept modèles de mouvement.

**Égalité complète au L1.** La règle directe obtient 45 gestes sur SS15 et 49 sur SS13. Les prévisions, les ensembles de modèles conservés, chaque commande, les empreintes des plans et les traces physiques coïncident. Aucun avantage de performance propre à Inner Voice n’est établi face à cette règle enrichie. Les deux lecteurs réemploient les mêmes transitions physiques.

## Périmètre des contrôles

Les [tests transformés](../../../../tests/sic-visible-motion-experiments.test.ts) changent motif, dimensions, teintes, axe, positions et commandes. Ils vérifient sélection incorrecte, égalité, disparition d’une commande, lecture inconnue, contradiction et conservation des preuves. Ils appellent le lecteur directement. Les tickets du moteur sont vérifiés sur les deux jeux depuis L1. Le transfert systématique des modèles de rôle entre niveaux reste à faire.

Le typage passe. La suite élargie a exécuté 3 613 tests SIC, Inner Voice et mouvement V6. Les 13 échecs ont été reproduits en rechargeant les modules SIC antérieurs de `4b16b9633` pour les fichiers de tests concernés. Ils incluent des attentes de verbalisation et des problèmes de chemins ou de lien symbolique sous Windows. Les 182 niveaux de continuité archivés sur 28 jeux passent. Aucun nouveau résultat de campagne complète.

```powershell
$d = "docs/diagnostics/sic-raisonnement-symbolique"
node "$d/rs08g/verify.mjs" .sic-iv08
node "$d/rs08g/checks.mjs" .sic-iv08
node "$d/rs08e/archives.mjs" .sic-iv08/common-continuity
node --test tests/sic-visible-motion-experiments.test.ts
```

Les contrôles relisent les reçus locaux. Les [sondes](observe.mjs) journalisent chaque garde et retour dans la session native de [08D](../rs08d/native.mjs). Les résultats conservent les révisions distinctes. Le parcours SS15 est réutilisé après les corrections de SS13 qui nécessitent un effet tardif ou un réflecteur. Aucune de ces situations ne se présente dans son étude du L1.
