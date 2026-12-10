# LOGI — lot 2 : motif de commande et objectif du circuit

## Statut et source

Cette préparation porte sur les producteurs propres `sic_display_coupling`, à partir du source exact `966661d1a2537918c5bb9be20f980efafdabd2ef` (PR #318), fichier `src/sic/display-coupling.ts`, blob `ada599b84a58b25ca1bc30c9a0fa7a435f7a971f`. Elle ajoute `src/sic/choice-display-coupling-rationale.ts` et son test ciblé. Le SHA intégrant ces blobs et le résultat du rejeu seront inscrits dans REPRISE par le coordinateur.

**Résultat vérifié localement : 7 tests ciblés passent ; le module de famille s’importe avec Node 24.22.3. Rejeu natif depuis le niveau 1 et typecheck CI encore requis.** Aucune admission blanche ni nouvelle note n’est déduite de tests synthétiques. Les décisions, leur ordre, les budgets, les gardes d’exécution et la stratégie ne changent pas. Les producteurs communs, la grammaire, le rendu, les alternatives de résultat et le registre d’admission restent à rapprocher lors de l’intégration commune.

## Reçus et notes F relus avant modification

Source F : `4f9d2632957dfafcb9752a870435ca91d6ac4bc4`, run `48395000648`. Le reçu `candidate-f-native-receipts/LOGI.json` indique 30 actions et 6 niveaux, répartis en 2 / 2 / 3 / 9 / 5 / 9 actions. Tous les gestes relèvent de `sic_display_coupling` : une exploration géométrique, une comparaison après couplage, cinq reprises de motif mesuré, puis 23 choix du circuit. Trace F : `8835b83f6a931fe7a5dd01da5d2190cd8e244871cc1a9d23e347bf5411bea9c8`.

La note historique reste **2,0/5 sur trois actions F seulement** : clarté 2,5 ; fidélité 3 ; continuité 1,5 ; preuves 3 ; couverture décisive 0 (0/14). Empreinte de cet échantillon : `4c97060b112ddde0a422d4d3d3a0ba938834cf5314f6b7c9cefe87c74c5a6fbe`. Les textes effectivement relus sont A1, A14 et A30, avec contrôle de faits des entrées A8 et A22. Les 30 anciens Check composés sont absents. Le prochain relevé des 30 actions devra être chronologique ; le reçu complet n’est pas assimilé à une revue éditoriale complète.

## Premier lien à reconstruire

À A1 le composé appelle « unmatched » un indicateur dont SIC a seulement mesuré une couleur peu fréquente. L’alignement horizontal est une raison d’essayer le contrôle, pas une preuve de sa connexion. Le producteur conserve maintenant les deux rangées, les couleurs, les fréquences réellement comptées, le contrôle retenu, l’indicateur le plus proche parmi les couleurs de fréquence minimale et la distance entre centres. L’éventuel départage suit l’ordre réel des contrôles. Un résultat antérieur couplé est cité seulement lorsque l’état le conserve.

À A14 la cible et l’étape immédiate portaient toutes deux le nom de « selected setting ». SIC part de la configuration 63, vise 22, puis choisit le premier clic donnant 62. Trois interrupteurs diffèrent entre 63 et 22 ; le clic courant ne peut régler que l’un d’eux. La cible a une estimation d’activation de 0,7383527454242927 ; le coût de deux clics supplémentaires vaut 0,24 ; le score utilisé pour classer cette cible est donc 0,49835274542429275. L’alternative enregistrée vaut 0,16196676425366996 après coût. Le choix immédiat est départagé entre les contrôles 0, 3 et 5, par leur ordre observé. Ces données viennent du résultat de `chooseCascade`, avant la commande.

Le producteur conserve les nombres exacts dans les faits et précise que l’affichage arrondi utilise une échelle **interne de 100 points**. Il ne traduit pas le modèle en probabilité de victoire. Le classement utilise les scores non arrondis. Le modèle estime des marges pondérées à partir des entrées et sorties compatibles ; l’activation du terminal dans une configuration inédite demeure non confirmée.

## Avant / après et preuves

Les extraits « après » ci-dessous proviennent des tests du nouveau producteur sur les mêmes arguments numériques que F. Les coordonnées et encres supplémentaires des fixtures sont explicitement synthétiques ; elles ne valent pas lecture visuelle de la capture F. Le rejeu natif doit fournir ces nouveaux témoins avant toute admission.

### A1, L1, clic natif (49,50)

Hérité : « Among the controls that project a new setting, this one is closest to an indicator with a less common value, at 5 pixels horizontally. A click can test whether that alignment corresponds to an interaction. »

Composé F : « The search ranks the new setting before the repeated setting and the selected control minimizes the distance of the unmatched indicator among 3 new settings over 5 pixels. »

Après : le clic concret projette une configuration nouvelle ; la couleur de fréquence minimale et son indicateur sont désignés ; « This horizontal distance is 5 pixels. This click tests a possible interaction… ». Le Check compare la couleur du contrôle au retour et les valeurs de la rangée séparée. Il ne promet pas son alignement ni une victoire.

Preuve de sélection F : `spacing=null`, `repeated=false`, `distance=5`, options ordonnées `(2,false,5)`, `(1,false,27)`, `(0,false,49)`, `coupled=false`. Ref `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:1:revision:1:frame:93695febfcefd196`. SHA du certificat F `bb7290e68f8f97e4d7c736c53166ac010fa36efb0e722638dd6de2804a4eeda0`.

### A14, L4, clic natif (5,50)

Hérité : « This click visits a new intermediate setting on the 3-click route to it. »

Composé F : « The selected setting requires 3 clicks so the selected click can reach the intermediate setting. The selected click ranks first with the order of the control. »

Après : « The cost of 2 additional clicks reduces this internal score by 24 points. » La phrase suivante attribue sans ambiguïté le meilleur score à la configuration prévue. Les contrôles que le plan doit activer ou ramener à la couleur initiale sont nommés. « The planned setting requires 3 clicks. … This click can reach a new setting to prepare the planned setting. » Le Check nomme le contrôle de ce clic, demande de conserver les autres couleurs et de comparer les signaux intermédiaires puis l’indicateur final à leurs valeurs antérieures. Il ne demande pas encore l’activation du terminal comme résultat de l’étape intermédiaire.

Preuve : `distance=3`, `goalSetting=22`, `setting=62`, `index=0`, `nextClicks=[{index:0,setting:62,seen:false},{index:3,setting:55,seen:false},{index:5,setting:31,seen:false}]`, `hypotheses=3`, `settingsCompared=57` et scores ci-dessus. Ref `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:4:revision:14:frame:835daf53a5ab1212`. SHA du certificat F `c47df3baea2f08aa60822b3eaff0da5c84a80392a650f3fa556774b49892f1c2`.

### A30, L6, clic natif (5,50)

Hérité : « This click reaches that setting. » Le Check hérité demande de comparer les signaux et terminaux. Le résultat hérité montre la configuration choisie et l’indicateur final actif avant la progression officielle.

Après : le cas à un clic dit « This click can reach the planned setting. » Le Check demande alors si cette configuration active le terminal. L’estimation 0,5, les deux hypothèses et les 55 configurations comparées restent des faits de décision, sans transformer l’activation en résultat acquis. Ref F `sra-v6-98d555fa-6cf9-42fc-b483-9225bfc834d9:epoch:6:revision:30:frame:ffb61267d8faf8f0` ; SHA du certificat F `56cf249fa972bc5c2632c1430d9fb88229bda84fbe593af39e6e5eeee315f64c`.

## Why / Check / Observed, indépendamment

**Why : proposition à relire au prochain reçu.** Les contrôles de l’objectif, le contrôle immédiat, le nombre de clics, les chiffres réellement utilisés, les alternatives et le motif temporel deviennent explicites. Le candidat conserve l’anglais hérité si sa formulation ou son échelle interne demeure moins claire. Les nouvelles phrases de motif périodique nomment le début de la séquence, la période, le bord de départ et le premier écart disponible ; elles ne confondent pas ce choix avec le contrôle géométriquement le plus proche.

**Check : nouveau candidat à vérifier sur chaque action.** Les expériences géométriques confrontent contrôle et rangée distante. Les circuits confrontent le contrôle choisi, les autres couleurs conservées, les signaux intermédiaires et les lampes finales. Le cas à plusieurs clics n’affirme aucune activation immédiate. Les sources des couleurs actives proviennent exclusivement des échantillons antérieurs ; une couleur encore inconnue n’est pas inventée.

**Observed : orange à conserver.** Les alternatives communes « 210 pixels changed », « 157 pixels changed », « The return supported the prediction after Click » et la complétion seule perdent encore des faits utiles : A1 gris→vert et deux indicateurs changés ; A14 entrées modifiées et terminal inchangé ; A30 configuration et terminal dans la preuve de victoire. Les alternatives sont exclusives dans Playground, pas cumulées. Ce correctif ne modifie pas leur producteur commun.

## Preuves visuelles et tests communs proposés

Le cadre natif du circuit inclut désormais tous les contrôles, les portes et leurs entrées/sorties, ainsi que les lampes finales. Le retour non terminal conserve une animation cadrée sur ces régions, ou un couple avant/après stabilisé lorsqu’aucune image intermédiaire ne convient. Le témoin de victoire déjà existant reste inchangé. Une commande réussie seule n’autorise pas à écrire que le terminal s’est allumé.

Intégration commune proposée : (1) une quantité scalaire ou un score normalisé dont le texte expose clairement l’unité et l’arrondi, avec test d’écarts inférieurs à un point ; (2) un résultat physique distinguant couleurs locales, signaux intermédiaires, terminal inchangé et témoin de victoire ; (3) test d’admission séparée Why/Check/Observed sur A14 et A30, vérifiant qu’un bon Check ne blanchit pas un Observed générique. Aucun fichier commun n’a été modifié.

Tests ciblés : A14 cible/étape ; sonde à un clic ; classement exact malgré arrondi identique ; priorité au nouvel intermédiaire ; couleur rare et distance entre centres ; motif périodique prioritaire sur la proximité ; immutabilité des échantillons et de l’objectif. Les journaux restent dans les artefacts.

## Prochaine action exacte

Rejouer **LOGI depuis L1 jusqu’à six niveaux** sur le SHA intégrant ces blobs, avec les trois autres jeux de sa petite série. Vérifier les 30 commandes et la trace F, puis relire A1→A30 dans l’ordre : comparer chaque Why/Check/Observed à son héritage, examiner les images des entrées de niveaux et des gestes A14–16, A20–21, A27–30, calculer les moments décisifs sur ce reçu exact et seulement ensuite attribuer une note locale. Ouvrir d’abord Playground **LOGI L1 A1**, puis **L4 A14/A15/A16** et **L6 A27/A28/A29/A30**. Conserver les reçus et hashes dans le fichier de reprise.
