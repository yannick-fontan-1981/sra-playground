# RS-08I · Distinguer plusieurs appuis et mesurer le relâchement

[Protocole](PROTOCOLE.md) · [Transfert](../../../../src/sic/motion-transfer.ts) · [Décision et révision](../../../../src/sic/motion-study.ts) · [Résultats](resultat.json) · [Retrait de C25](contrast.json) · [Tests](../../../../tests/sic-motion-transfer.test.ts)

| SIC depuis L1 | L1 | L2 | L3 | Cumul pour 3 crédits | Pilote historique |
| --- | ---: | ---: | ---: | ---: | ---: |
| SS15 | 45 | 31 | 79 | 155 | 130 |
| SS13 | 49 | 115 | 85 | 249 | 244 |

[08H](../rs08h/README.md) plafonnait sur les deux L3. Les traces des quatre niveaux précédents sont identiques. Les deux L4 atteignent le plafond de 240 commandes. SS15 y répète 29 couples image et commande et SS13 en répète 87. Les L3 de 08I n’ont aucune image de départ répétée. Huit gestes de sélection dans chacun. Le gain de deux crédits concerne le moteur commun sur ce panel de développement. Les pilotes de recherche les avaient déjà obtenus.

## Ce que le moteur a fait

C08 autorise une hypothèse par correspondance univoque de la bordure et de l’accent. L’ouverture visible sous un acteur au départ reste distincte d’une ouverture observée après intervention. Une permutation qui conserve un appui ne constitue pas un relâchement. Chaque geste doit rester compatible avec l’ensemble des liaisons.

Pour un relâchement isolé, C25 oppose maintien et désactivation. La question porte sur l’image actuelle, la commande envisagée et les deux sites. Le moteur clôt la séquence, observe le résultat et cite le retour dans les décisions suivantes. Une contradiction suspend le chemin. Les preuves des rôles restent séparées.

- SS15 présente deux couples. Le geste 59 du L3 libère une plaque et la porte se referme. Les deux charges tiennent simultanément les deux plaques au geste 63. Le pilote historique y arrivait au geste 7. Le surcoût de 30 gestes sur ce niveau se décompose en 28 directions et deux sélections. Rien ne justifie de l’attribuer intégralement à l’exploration.
- SS13 présente trois couples. La première version ne retrouvait que l’acteur inactif, le corps de son partenaire sélectionné masquant la plaque. Elle a échoué à 240. Le second essai vérifie l’empreinte apprise de l’acteur manquant et les marques périphériques avant de le réintégrer. Les gestes 35, 69, 75 et 82 donnent quatre désactivations sur deux liaisons. Le L3 coûte neuf gestes de moins que le pilote. La différence cumulée reste de cinq gestes supplémentaires.

Le [contraste](contrast.mjs) reconstitue le premier relâchement de chaque partie. À observation et preuves égales, retirer C25 retire la proposition du lecteur à cette décision. L’expérience ne mesure ni le crédit final sans C25 ni une supériorité sur la règle directe enrichie. Les deux jeux sont de la même famille.

## Contrôles et périmètre

Le [vérificateur](verify.mjs) relit les tickets et les gardes natifs depuis L1 avec un travailleur par jeu. Le reçu de SS15 utilise `db50a1667`. Seul SS13 est rejoué à partir de L1 sur `cb4952289` pour la reconnaissance d’un acteur sélectionné masqué. Les tests transformés couvrent l’orientation, les teintes, la taille, les commandes, les appariements ambigus, les observations manquantes et les réponses contraires. Le typage passe, ainsi que les 97 tests ciblés de la première version puis les 31 tests de transfert et de composition après correction. Les 182 niveaux archivés de 28 jeux passent. Aucune campagne de 111 jeux.

```powershell
$d = "docs/diagnostics/sic-raisonnement-symbolique"
node "$d/rs08i/contrast.mjs" .sic-iv08
node "$d/rs08i/verify.mjs" .sic-iv08
node "$d/rs08e/archives.mjs" .sic-iv08/common-continuity
node --test tests/sic-motion-transfer.test.ts tests/sic-observed-actor-composition.test.ts
```

Les contrôles utilisent les reçus locaux. La comparaison des classements au premier choix de L3 donne une prévision de 68 au lieu de 79 gestes sur SS15 et de 84 au lieu de 85 sur SS13. [08J](../rs08j/PROTOCOLE.md) vérifie cette prévision en continu.
