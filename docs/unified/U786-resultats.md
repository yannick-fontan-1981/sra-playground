# U786d · Que change la transmission de la loi locale ?

[Cas éligibles](U786-sortie.md) · [Protocole du receveur](U786-reception.md) · [Reçus vérifiables](evidence/U786d-motion.json.gz) · [Registre](distillation/registre.md)

Les seize départs de développement ont été joués depuis le premier écran et rejoués. Le préfixe choisi par K est identique à U786b. Les quatre reprises commencent au premier écran d'un niveau, à budget complet. Le spécialiste intact, parti du début, dispose à cet instant de l'expérience de ses précédents niveaux. Le receveur expérimental repart avec une mémoire locale neuve à laquelle on peut ajouter une loi de mouvement.

**Quatre lois proposées, trois applicables, deux parcours modifiés, aucun crédit supplémentaire.** Le calcul direct avec les mêmes relations reproduit les questions, décisions et parcours. Désactiver l'usage restitue exactement U785b. L'hypothèse constante de poussée donne tous les gestes de la transmission, même là où les questions diffèrent.

| Départ | Effet local proposé | Première question modifiée | Premier geste modifié par rapport au retrait | Préfixe de H retrouvé après cession, sans puis avec usage | Niveaux dans chaque bras |
|---|---|---:|---|---:|---:|
| SS02 | poussée | 52 | aucun | 44 puis 44 | 3/8 |
| SS04 | échange | 260 | 2 devient 4 | 0 puis 5 | 6/8 |
| SS05 | action à distance | — | aucune liaison admise | 0 puis 0 | 6/8 |
| SS09 | poussée | 59 | 4 devient sélection en (21, 33) | 0 puis 0 | 8/8 |

L'alignement avec H part du même état observable retrouvé, indépendamment du nombre de gestes antérieurs. Un préfixe commun court ne prouve aucune nécessité d'imiter H. Sur SS02, 44 gestes concordent puis l'action 2 remplace l'action 1. Sur SS04, les projets diffèrent au sixième geste. Sur SS05, le lecteur a été appelé et la liste de relations liées est vide. Le reçu ne distingue pas une population incompatible d'une règle déjà présente. Il faut enregistrer le premier motif du refus avant de lui attribuer une cause.

## SS09

**Du particulier au général.** Le geste 23 a fourni un déplacement relatif dans le prolongement du contact. Cette règle peut être détachée du plan choisi. La reprise peut retrouver son sujet si la population correspond sans ambiguïté. U786 n'établit pas sa nécessité pour gagner.

**Du général au particulier.** Le destinataire interprète la relation dans ses propres calculs. L'usage réduit la partie de 428 à 426 gestes dont huit niveaux franchis. Le contrôle avec poussée postulée parvient au même résultat. La victoire reste accessible sans cette information, avec deux gestes de plus. Ce résultat est compatible avec la règle simple. Une relation non interchangeable avec cette poussée devra produire un effet propre dans une autre situation avant de conclure à un bénéfice du contenu acquis. Aucune persistance au-delà de la partie.

## Coûts et limites

| Bras | Niveaux | Gestes | Annulations | Réinitialisations | CPU travailleurs s | CPU receveurs isolés s | Temps de liaison cumulé en ms |
|---|---:|---:|---:|---:|---:|---:|---:|
| Usage | 23 | 1 326 | 13 | 1 | 56,155 | 145,229 | 0,855 |
| Retrait | 23 | 1 328 | 12 | 1 | 58,375 | 147,105 | 0,858 |
| Poussée postulée | 23 | 1 326 | 13 | 1 | 58,951 | 166,185 | 0,829 |
| Direct | 23 | 1 326 | 13 | 1 | 59,548 | 147,997 | 0,698 |

5 306 gestes vérifiés. Série complète en 161,15 s avec quatre travailleurs. Maximum de 28 branches chez K et une pour la liaison, à des occasions distinctes. Onze vérifications de liaison par bras. Les temps de liaison excluent le calcul en amont et la recherche en aval. Une mesure par partie sous charge ne permet pas de classer les vitesses.

Le résultat concerne seulement les quatre transmissions admissibles. Aucun autre niveau n'est intégré dans ce score. Les chiffres du relais à quarante restent ceux de U785. Aucune modification du défaut, aucun examen réservé.

```sh
node scripts/unified/motion-relay-verdict.mjs
node --test tests/unified/common-motion-relay.test.mjs
node scripts/unified/distillation-register.mjs
```