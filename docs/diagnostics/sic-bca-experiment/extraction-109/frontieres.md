# Les prochaines épreuves

## Prolongement depuis L1 sur le même moteur

[910 tickets des deux sessions](frontiere.csv) · [Journal des essais](../../sic-raisonnement-symbolique/essais.csv)

Les essais SIC à un seul worker reprennent les 380 et 140 premières commandes, paramètres compris. Le plafond par niveau reste 150 pour SS10 et 240 pour SS11. Les numéros ci-dessous sont relatifs au niveau. Les empreintes abrégées identifient des vues, sans garantie d’identité de l’état caché.

| Niveau | Crédit | Gestes dans le niveau | Retours concordants | Réinitialisations du niveau | Première piste |
| --- | --- | ---: | ---: | ---: | --- |
| SS10 L7 | Non | 150 | 121 | 0 | Les trois premiers essais de la même commande visent trois objets différents et restituent la même vue. |
| SS11 L5 | Non | 240 | 233 | 3 | Aux gestes 27, 69, 123 et 182, même sujet et même commande avec la même paire de vues. |

**Priorité SS11.** La commande ACTION2 sur le même objet conduit de e38155bd225dff9d à 6d080f103a239d8b avec une contradiction à chaque tentative. Les gestes 90, 144 et 203 répètent un second désaccord à la libération d’un contrôle. Un taux élevé d’accord sur les retours locaux peut coexister avec un blocage complet. Tester la mémoire d’un contre-exemple après réinitialisation, à rôles, sujet, état des passages et relations comparables. Contrôler aussi qu’une nouvelle situation autorise un nouvel essai. Comparer le nombre de contradictions répétées, les accès débloqués et le crédit depuis L1.

**Témoin SS10.** Sur 22 gestes du L7 portant la stratégie test_observed_object_interaction, 21 sont contredits. Aux trois premiers, l’image d48c20eb8f7c23be reste stable malgré trois sujets désignés. Avant de changer d’objet, tester si sa désignation change réellement la commande exécutable. Ne pas assimiler un changement de sujet symbolique à une nouvelle expérience physique.

Les appels au banc sans les variables SIC utilisent par défaut une variante de retrait. Deux essais de cette variante se sont arrêtés au L1. Ils sont exclus des comparaisons SIC. Utiliser les trois variables du [protocole](mesures.md) pour reproduire les mesures et choisir 7 puis 5 comme niveaux de fin.

## Contrôle PRSM

Le [banc natif à quatre bras](../../ss11-iv07-bca/README.md) a été rejoué dans quatre processus indépendants sur le moteur 8a51c7d43. La référence et Inner Voice seule reproduisent les mêmes 33 gestes et retours, le rappel du rôle BCA seul prend 29 gestes et la combinaison 28. Six niveaux sont crédités dans chaque cas. Après 23 gestes et retours communs, les deux derniers bras choisissent des côtés opposés au geste 24. La décision combinée cite le contraste. L’interface SIC locale avec six lots successifs depuis L1 affiche VICTORY et reproduit les 28 gestes et les empreintes avant et après de la combinaison. [Reçus des quatre bras](prsm.json)

Le retrait BCA du banc vise le rappel d’un rôle précis. Ce témoin établit que le bénéfice déjà mesuré est conservé. Pour SS10 et SS11, les acquisitions et les deux mécanismes nouveaux sont testés ensemble. Leur succès ne mesure pas isolément la contribution de la BCA.
