# RS-08Q · Transmettre une projection à un autre lecteur

[Protocole préalable](PROTOCOLE.md) · [Comparaisons locales](contrastes.json) · [Parcours depuis L1](resultat.json)

**La décision change sur SS15. Les neuf crédits du panel sont conservés.** Le lecteur de relais réussit une projection en réutilisant le résultat du lecteur de mouvement. Une règle directe qui reçoit le même candidat et accepte sa prévision réussit aussi les deux essais observés. La supériorité de l’explication reste ouverte.

## Raisonnement et contrôle

Le moteur extrait d’une projection observée trois conditions. Un occupant est au départ, la commande le projette sur un trajet et un contour désigne la destination. Après un échange bilatéral, un nouvel occupant se trouve à l’arrivée. Le lecteur doit retrouver le trajet inverse et le contour. Il propose alors un essai unique. C20 suggère une fonction commune aux deux occupants, C24 demande les sources de ce réemploi et C13 permet de distinguer une projection d’une absence de réaction. Le contrôle porte ensuite sur les pixels reçus.

- **SS13 L1** · La charge se projette au geste 24. Après l’échange du geste 27, l’acteur emprunte le chemin inverse au geste 28. La commande était déjà choisie en 08P. Les tickets changent avec les preuves ajoutées. Supprimer l’échange de la mémoire laisse encore une voie directe vers le même geste.
- **SS15 L4** · Après 45 gestes identiques à 08P, le lecteur de mouvement ne trouve plus de trajet. Le relais relit la scène et associe les occupants par leur couleur unique, même si les deux lecteurs les énumèrent dans l’ordre inverse. Le ticket du geste 46 réunit la preuve du L1 et trois observations du L4. À la place de la sélection d’acteur, la charge passe de 142 à 272. L’acteur reste à 273. L’appui est occupé et la porte reste fermée. La nécessité du troisième appui reste à établir.

Les 13 contrôles sur SS13 et 17 sur SS15 incluent le retrait séparé de chaque référence publique, les questions de la BCA, des altérations du schéma et le cas de la projection seule. Une permutation de la liste des acteurs conserve le choix du relais. Une couleur ambiguë, un pivot absent, une preuve étrangère ou une marque effacée empêchent l’essai. Ces contrôles portent sur la proposition locale. Seule la comparaison des deux parcours autonomes établit le changement du geste exécuté.

## Mesure continue

| Jeu | L1 | L2 | L3 | L4 | Crédits | Gestes en continuation |
|---|---:|---:|---:|---:|---:|---:|
| SS10 | 73 | 61 | | | 2 | 79 |
| SS13 | 49 | 115 | 84 | 32 | 4 | 167 |
| SS15 | 45 | 31 | 68 | plafond à 240 | 3 | 144 |

Le total reste à 798 gestes. Les neuf niveaux gagnés conservent leurs commandes, leurs images et leurs séries. Sur SS15 L4, la continuité recule de 41 à 40 gestes en série. Les répétitions du même couple image et commande augmentent de 40 à 44. Le transfert local n’améliore donc ni le crédit ni le coût et le lecteur suivant doit encore exploiter le retour.

Les deux témoins utilisent deb10ec67. Le premier essai SS15 a révélé l’ordre inverse des deux listes au changement de lecteur. L’essai a été arrêté et seule cette partie a été reprise depuis L1 avec 4aa312455. La correction concerne la liaison des acteurs du relais. Le témoin SS13 utilise le lecteur de mouvement. Aucun résultat n’est extrapolé aux 111 jeux.

## Simplification et limites

Trois calculs de trajet partagent désormais `projectedLane`. Les lecteurs gardent leurs propres obstacles. [La comparaison géométrique](geometry.mjs) avec 294154383 conserve les résultats sur 25 088 cas. Deux transformations synthétiques éprouvent le passage des preuves, une réponse inerte et une ambiguïté. Typage réussi, 124 tests ciblés et trois tests de projection réussis. Contrôle de continuité sur les archives de 182 niveaux de 28 jeux.

P08 reste ouvert. Les deux parcours relèvent de la même famille. La prochaine comparaison doit inclure une autre famille et un cas où deux objets d’apparence compatible ne remplissent pas le même rôle.

## Reproduction

Depuis la racine, reprendre le protocole de 08P avec [le recueil de 08Q](observe.mjs). Conserver les reçus locaux de 08P et les observations initiales dans `.sic-iv08/08Q/start`, puis celles de SS15 corrigé dans `.sic-iv08/08Q/rebind`. Exécuter [contrast.mjs](contrast.mjs) puis [verify.mjs](verify.mjs) avec `.sic-iv08` en argument. Les tableaux condensés sont versionnés. Les trames complètes sont locales.
