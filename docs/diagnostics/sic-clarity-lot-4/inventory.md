# Lot 4 — inventaire des dix-huit jeux après les priorités

Base de lecture : `966661d1a2537918c5bb9be20f980efafdabd2ef`. Preuves natives reprises : F, `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`.

Cet inventaire reprend les notes et les échantillons existants. Il ne relève aucune note, ne valide aucun champ blanc et ne prétend pas à une relecture intégrale. Les dix-huit jeux totalisent **3 668 actions**, dont **53 actions seulement** avaient une revue éditoriale explicitement identifiée. Tous leurs Why et Observed composés sont présents; **3 166 Check composés manquent**. Leurs textes hérités maintiennent zéro champ absent à l'écran. La présence d'un composé n'établit ni sa qualité ni son admission.

Sources : [notes F](../sic-choice-rationale-109/candidate-f-sampled-quality-ratings.json), [comparaisons](../sic-choice-rationale-109/candidate-f-sampled-quality-review.md), [corpus](../sic-choice-rationale-109/candidate-f-sampled-quality-corpus.json.gz), [héritage](../sic-choice-rationale-109/candidate-f-sampled-quality-legacy.json.gz). Les références natives, offsets et empreintes par action figurent dans [inventory.json](inventory.json).

| Série après les priorités | Jeux | But de la série |
| --- | --- | --- |
| 2 | AS66, CN04, CRAF | Pièces identifiables, geste immédiat et interfaces de symboles |
| 3 | FOGW, GABA, HANO | Suivi incertain, rotation de charge et dépendance de pile |
| 4 | HPDL, LS19, MIND | Valeur intermédiaire, réserve acquise et saisie de code |
| 5 | PORT, S5I5, SC25 | Appariement visible, espace préservé et contact non vérifié |
| 6 | SERI, SKBN, SS02 | Loi de couleur, préparation de poussée et distinction acteur/charge |
| 7 | TICT, WA30, ZIPP | Rôles des marques, livraison d'un partenaire et trace conservée |

La série 1 reste GRIL, GARE, PIPE. Les séries suivantes suivent l'ordre donné par Yannick. Les producteurs cités sont des fonctions de familles dans des fichiers partagés : une modification de grammaire, de rendu, de producteur générique ou d'admission doit être consignée pour le rapprochement commun. Les chemins seuls ne donnent pas la propriété de tout un fichier.

| Jeu | Note F /5 | Actions relues / total | Check composé manquant | Actions de la revue F à rouvrir |
| --- | ---: | ---: | ---: | --- |
| AS66 | 1.7 | 5 / 161 | 161 | L1 A1; L9 A147; L9 A161; L3 A14; L4 A34 |
| CN04 | 1.8 | 3 / 240 | 240 | L1 A1; L6 A240; L2 A31 |
| CRAF | 2.0 | 3 / 106 | 106 | L1 A1; L6 A106; L1 A7 |
| FOGW | 1.9 | 3 / 173 | 173 | L1 A1; L6 A173; L4 A49 |
| GABA | 3.5 | 3 / 447 | 0 | L1 A1; L6 A447; L4 A211 |
| HANO | 2.0 | 3 / 60 | 60 | L1 A1; L4 A60; L4 A40 |
| HPDL | 1.6 | 3 / 54 | 54 | L1 A1; L6 A54; L5 A32 |
| LS19 | 2.1 | 3 / 332 | 332 | L1 A1; L8 A332; L8 A315 |
| MIND | 2.3 | 3 / 93 | 93 | L1 A1; L6 A93; L6 A72 |
| PORT | 2.1 | 3 / 116 | 110 | L1 A1; L6 A99; L6 A116 |
| S5I5 | 1.9 | 2 / 252 | 252 | L7 A181; L8 A252 |
| SC25 | 1.6 | 2 / 153 | 153 | L1 A1; L6 A153 |
| SERI | 2.2 | 2 / 54 | 21 | L1 A1; L6 A54 |
| SKBN | 1.8 | 3 / 109 | 109 | L1 A1; L6 A109; L1 A11 |
| SS02 | 2.1 | 3 / 546 | 541 | L1 A1; L8 A546; L1 A16 |
| TICT | 2.1 | 3 / 58 | 54 | L1 A1; L6 A58; L3 A16 |
| WA30 | 1.8 | 3 / 613 | 607 | L1 A1; L9 A613; L6 A361 |
| ZIPP | 1.9 | 3 / 101 | 100 | L1 A1; L6 A101; L5 A69 |

## AS66

**Premier défaut à traiter.** L9 A147 : distinguer ce premier geste, où les deux pièces restent en place (afterOccupied=0), du but à quinze commandes. Nommer les deux pièces et l'obstacle avant de décrire sa phase.

**Producteurs.** `src/sic/choice-motion-rationales.ts` — `jointSlideChoice`, `cavityAccessChoice`; `src/sic/choice-route-rationales.ts` — `coupledChoiceRationale`.

**Contre-épreuve proposée.** Comparer A147 et A161 : le texte ne doit annoncer l'occupation simultanée immédiate que si la projection du geste la porte. À A147, conserver les positions inchangées et l'avance de l'obstacle.


## CN04

**Premier défaut à traiter.** L1 A1 puis L2 A31 : nommer la pièce qui répond, sa forme blanche et les connecteurs à apparier; conserver l'incertitude sur le contrôle direct.

**Producteurs.** `src/sic/choice-motion-rationales.ts` — `cavityAccessChoice`; `src/sic/choice-route-rationales.ts` — `portChoiceRationale`.

**Contre-épreuve proposée.** Le Check doit nommer position/orientation/arrêt et autres pièces immobiles; au dernier geste, Observed ne doit pas déduire huit paires du seul verdict officiel.


## CRAF

**Premier défaut à traiter.** L1 A1→A7 : distinguer la demande creuse du guide et le symbole plein choisi dans le stock, puis le signe visible de livraison acceptée.

**Producteurs.** `src/sic/choice-family-rationales.ts` — `symbolChoiceRationale`.

**Contre-épreuve proposée.** Sélection et livraison doivent avoir des Check distincts : contour de sélection, demande remplie et stock inchangé ou modifié selon le reçu.


## FOGW

**Premier défaut à traiter.** L1 A1 : le retour perd l'identification de la pièce; conserver explicitement cette incertitude avant de reprendre le suivi par coins.

**Producteurs.** `src/sic/choice-navigation-rationales.ts` — `supportChoiceRationale`.

**Contre-épreuve proposée.** Sur A49 et A173, séparer approche, occupation et réaction du badge; un compte de pixels ne confirme pas l'activation ni les badges antérieurs.


## GABA

**Premier défaut à traiter.** L4 A211 : nommer la case de rotation et les récepteurs que cette orientation permettra; relier le Check précis à la pose réellement observée.

**Producteurs.** `src/sic/choice-route-rationales.ts` — `cargoChoiceRationale`; `src/sic/choice-cargo-expectation.ts` — `producer to inspect with cargoChoiceRationale`.

**Contre-épreuve proposée.** Relire A1/A211/A447 : attache testée, rotation mesurée puis libération. Conserver couleur, groupe de trois tuiles et immobilité des groupes déjà livrés. Check présent ≠ admis.


## HANO

**Premier défaut à traiter.** L4 A40 : remplacer « exposed pixels » par largeur de la pièce et nommer supports source/récepteur; dire quelle pièce plus large devient accessible.

**Producteurs.** `src/sic/choice-progress-rationales.ts` — `supportChoiceRationale`.

**Contre-épreuve proposée.** Séparer clic de sélection et transfert; le dernier Observed doit décrire l'empilement des quatre pièces sur le support marqué si le retour l'établit.


## HPDL

**Premier défaut à traiter.** L5 A32 : nommer le récepteur édité, le pas cyan→rouge immédiat et les pas qui restent avant le réglage gris clair.

**Producteurs.** `src/sic/choice-visual-rationales.ts` — `windowCoverageChoice`.

**Contre-épreuve proposée.** Le Check du geste doit conserver les autres réglages et distinguer la valeur intermédiaire du but; le dernier résultat doit ancrer les dix-huit unités marquées.


## LS19

**Premier défaut à traiter.** L8 A315 : distinguer la réserve prévue de la réserve effectivement acquise et situer le remplissage par rapport aux contacts de rotation.

**Producteurs.** `src/sic/choice-route-rationales.ts` — `framedChoiceRationale`.

**Contre-épreuve proposée.** Tracer station visée, motif et réserve avant/après. Un résultat de complétion ne remplace pas l'observation de ces trois éléments.


## MIND

**Premier défaut à traiter.** L6 A72 : nommer la couleur à saisir dans le troisième emplacement et les deux entrées à préserver avant d'expliquer le critère de réduction.

**Producteurs.** `src/sic/choice-family-rationales.ts` — `feedbackChoiceRationale`.

**Contre-épreuve proposée.** Une saisie ne doit pas être décrite comme soumission; distinguer le retour présent de la réduction maximale à 155 réponses conditionnelle à un rejet.


## PORT

**Premier défaut à traiter.** L6 A99→A116 : identifier les deux ouvertures appariées par bord/marque, puis ne plus annoncer une visite restante lorsque la couverture est confirmée.

**Producteurs.** `src/sic/choice-spatial-rationales.ts` — `pairedPassageChoice`.

**Contre-épreuve proposée.** Séparer nouvelle couverture, passage apparié et dernière arrivée. Le Check doit porter sur le fait encore à établir à cette action.


## S5I5

**Premier défaut à traiter.** L7 A181 : nommer barre, marqueur et obstacle qui imposent la préparation; conserver les longueurs mesurées et leur destination.

**Producteurs.** `src/sic/choice-small-rationales.ts` — `gaugeChoice`; `src/sic/choice-route-rationales.ts` — `gaugeChoiceRationale`.

**Contre-épreuve proposée.** Sur A181/A252, vérifier couleur/longueur/position retournées et obstacle évité; une route future ne doit pas devenir résultat du geste.


## SC25

**Premier défaut à traiter.** L1 A1 : localiser le carré au centre du bord et les quatre cases de démonstration; au dernier contact conserver la limite « contact non vérifié ».

**Producteurs.** `src/sic/choice-motion-rationales.ts` — `cuePreparationChoice`; `src/sic/choice-prepared-rationale.ts` — `shared prepared choice producer; exact symbol to inspect`.

**Contre-épreuve proposée.** Comparer démonstration transitoire et état final. Ne pas transformer la complétion officielle à A153 en contact visuellement établi.


## SERI

**Premier défaut à traiter.** L1 A1 : remettre le cycle de couleur de période deux, fait décisif pour choisir la carte manquante; la forme constante ne suffit pas.

**Producteurs.** `src/sic/choice-family-rationales.ts` — `patternChoiceRationale`; `src/sic/choice-input-rationale.ts` — `shared input-choice producer; exact symbol to inspect`.

**Contre-épreuve proposée.** Une loi de couleur présente dans facts.laws doit être verbalisée. Au dernier clic A54, distinguer changement observé et loi gagnante encore inconnue.


## SKBN

**Premier défaut à traiter.** L1 A1→A11 : nommer la caisse, le sens de poussée et la position où l'acteur doit d'abord se placer; préciser les deux/quatre gestes de préparation.

**Producteurs.** `src/sic/choice-access-rationales.ts` — `transportContactChoice`.

**Contre-épreuve proposée.** Approche et poussée ont des Check distincts. Au dernier geste A109, situer le dernier emplacement rempli et la préservation des autres caisses.


## SS02

**Premier défaut à traiter.** L1 A16 : distinguer acteur, objet poussable et position d'appui; L8 A546 : « pas de poussée » ne signifie pas « aucune pièce ne bouge ».

**Producteurs.** `src/sic/choice-transport-rationales.ts` — `pushAccessChoice`, `coverageMovementChoice`; `src/sic/choice-input-rationale.ts` — `shared input-choice producer; exact symbol to inspect`.

**Contre-épreuve proposée.** Préserver les coordonnées avec leur unité, les autres objets immobiles et le nombre d'appuis maintenus; ne pas attribuer à l'objet le déplacement de l'acteur.


## TICT

**Premier défaut à traiter.** L3 A16 : annoncer la nécessité de revérifier les rôles de marques sur le nouveau plateau avant le classement des réponses modélisées.

**Producteurs.** `src/sic/choice-structure-rationales.ts` — `linePlacementRationale`; `src/sic/choice-visual-rationales.ts` — `contrastControlsChoice`.

**Contre-épreuve proposée.** Distinguer notre marque de la réponse attendue, le carré distant couplé à A1 et la diagonale de trois marques gagnante à A58.


## WA30

**Premier défaut à traiter.** L6 A361 : distinguer onze commandes totales et dix restantes; L9 A613 : expliquer le dégagement permettant la livraison de l'autre porteur.

**Producteurs.** `src/sic/choice-delivery-rationales.ts` — `deliveryChoiceRationale`; `src/sic/choice-prepared-rationale.ts` — `shared prepared choice producer; exact symbol to inspect`.

**Contre-épreuve proposée.** Suivre acteur, charge, orientation et décalage. Préserver la limite finale : neuf récepteurs visibles occupés sur treize mesurés ne prouvent pas toute la configuration gagnante.


## ZIPP

**Premier défaut à traiter.** L5 A69 : nommer la prochaine case et l'alternative qui isolerait une case précise; supprimer la contrainte répétée en conservant le graphe comme hypothèse.

**Producteurs.** `src/sic/choice-spatial-rationales.ts` — `traceCoverageChoice`; `src/sic/choice-prepared-rationale.ts` — `shared prepared choice producer; exact symbol to inspect`.

**Contre-épreuve proposée.** Le Check et Observed doivent suivre le nouveau lien et le préfixe préservé; à A101, vérifier le dernier lien vers l'extrémité et les vingt-cinq cases, sans le déduire du score.

## Prochaine action exacte

Achever et sauvegarder GRIL/GARE/PIPE, puis ouvrir les reçus AS66 A147 et A161, CN04 A1 et A31, CRAF A1 et A7. Réutiliser leurs anciens comparatifs avant un rejeu. Relire les niveaux contenant ces actions dans l'ordre, retrouver les faits réellement consommés par les fonctions ci-dessus, puis n'accorder un blanc qu'au texte exact d'un canal relu et prouvé. Toute correction exécutée exige un rejeu L1 et un contrôle du parcours propres à son SHA.

## Limite de cette préparation

L'environnement local est devenu indisponible avant l'écriture des fichiers. Le contenu a été remis au coordinateur sous forme de blobs GitHub sans modifier de branche. Aucun producteur n'a été modifié, aucun rejeu n'a été lancé et les notes F restent inchangées.
