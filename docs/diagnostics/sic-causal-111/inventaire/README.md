# 25 principes candidats issus des 111 jeux

[Inventaire interactif](inventaire.html) · [Table des 111 jeux](jeux.csv) · [Étude initiale](https://github.com/yannick-fontan-1981/sra-playground/tree/c9afb673b/docs/diagnostics/sic-causal-111) · [Expériences complémentaires](../jonctions/README.md)

Classement proposé à partir des 111 fiches de RS-05I. Les identifiants P01 à P25 servent à cet audit. Les références C renvoient aux notions déjà nommées dans la bibliothèque de SIC. Leur rapprochement est une interprétation. La capacité proposée précise ce qui pourrait être généralisé. Son absence dans tout le code reste à établir.

Une intervention établit un effet dans le cas cité. Le code observé révèle une dépendance partagée. Une hypothèse reste à éprouver. Les associations aux jeux ne constituent pas chacune une preuve. Un jeu a une entrée principale et peut apparaître ailleurs. Les stratégies exécutées sont indiquées pour retrouver les sources.

## Apprendre et départager

### P01 — Choisir l’essai qui départage les hypothèses

Un retour est utile quand il sépare des explications qui conduiraient à des décisions différentes.

**Hypothèse** · DICO découpe les réponses par sous-ensembles. MIND exige de conserver l’ordre des retours. Le retrait sur MIND est indéterminé.

**À formaliser ou étendre** · Prévoir les réponses possibles et compter les choix qu’elles permettraient d’écarter.

**Jeux associés** · DICO MIND CD82 RLAI RSRV

**Notions déjà nommées** · C13 Cohérence informationnelle

### P02 — Agir sur ce que les hypothèses autorisent en commun

Plusieurs modèles encore compatibles peuvent prescrire le même premier geste.

**Hypothèse** · GMAP suggère un premier trajet partagé. SERI peut admettre une réponse unique sous plusieurs règles.

**À formaliser ou étendre** · Calculer les gestes communs et différer la question qui ne deviendra utile qu’à la divergence.

**Jeux associés** · CATL DNOI GMAP RECR SERI STCK SYME

**Notions déjà nommées** · C15 Consensus · C28 Hiérarchie des contraintes

### P03 — Révéler ce qui appartient à chaque objet

Déplacer une couche ou une référence sépare les propriétés de l’objet de celles du fond.

**Hypothèse** · CLRS attribue les pixels en déplaçant une couche. KLOT contraint les positions possibles sous un masque.

**À formaliser ou étendre** · Choisir une transformation qui isole une propriété et garder les autres repères fixes.

**Jeux associés** · CLRS GRIL KLOT LKEY WEAV

**Notions déjà nommées** · C01 Correspondance · C24 Provenance

### P04 — Reconstituer le contexte d’un essai

Un résultat dépend de son point de départ. Un retour visuel peut laisser une différence cachée.

**Hypothèse** · Une origine différente peut expliquer une instruction apparemment incorrecte dans GLOB. Le retour visuel seul reste ambigu.

**À formaliser ou étendre** · Enregistrer l’origine et vérifier un effet témoin avant de réutiliser une expérience.

**Jeux associés** · GLOB REGN REWI TN36 SC25

**Notions déjà nommées** · C17 Réversibilité · C24 Provenance

### P05 — Vérifier si deux raisonnements reposent sur la même preuve

Des programmes différents peuvent dépendre d’une même lecture perceptive et partager la même erreur.

**Code observé** · HANO partage la mesure des supports. DICO partage la mesure de scène et de retour. L’effet causal de chaque fonction commune reste ouvert.

**À formaliser ou étendre** · Associer chaque conclusion à ses observations et fonctions d’origine avant de compter les confirmations.

**Jeux associés** · HANO DICO SKBN FITE SYME

**Notions déjà nommées** · C24 Provenance · C15 Consensus

## Conserver les acquis de l’exploration

### P06 — Reconnaître ce que l’exploration a déjà préparé

Un geste exploratoire peut rendre possible le premier geste du programme qui prend le relais.

**Intervention** · Sur FITE L1, retirer le quatrième geste isolément rompt la suite fixe. Sur SS04 L4 et GLOB L6, le premier changement visible reste dispensable.

**À formaliser ou étendre** · Au changement de stratégie, relever les possibilités devenues accessibles et retrouver le geste qui les a créées.

**Jeux associés** · FITE UPST SS04 GLOB

**Notions déjà nommées** · C08 Dépendance · C26 Déblocage

### P07 — Conserver l’information quand la grille revient au départ

Un détour peut laisser une connaissance décisive même si la suite physique aurait pu être exécutée directement.

**Intervention** · Sur UPST L1, masquer la preuve au geste 7 change le choix et la partie s’arrête sans crédit. Sur LP85 L8, le partage épargne une nouvelle recherche.

**À formaliser ou étendre** · Séparer le bilan des changements physiques de celui des faits appris, y compris les essais infructueux.

**Jeux associés** · LP85 UPST ONDE

**Notions déjà nommées** · C13 Cohérence informationnelle · C25 Persistance conditionnelle

### P08 — Retrouver une fonction quand son apparence ou sa place change

Une fonction mesurée peut être reconnue ailleurs si ses relations pertinentes persistent.

**Intervention** · Sur ONDE, empêcher l’écriture du rôle au niveau 1 change le quatrième geste du niveau 2. La jonction transférée dans deux scènes constitue un autre cas borné.

**À formaliser ou étendre** · Conserver la preuve initiale, identifier les nouveaux candidats et vérifier le premier réemploi.

**Jeux associés** · ONDE CRAF ETAG HOLE ISOS LIFE LS20 MEMO TR87 UPST

**Notions déjà nommées** · C01 Correspondance · C25 Persistance conditionnelle

### P09 — Distinguer sélection, préparation et exécution

La commande qui désigne une cible peut différer de celle qui transforme effectivement le monde.

**Hypothèse** · SB26 distingue sélection et inscription. SS07 permet de vérifier le contrôle au déplacement suivant.

**À formaliser ou étendre** · Attribuer le débit, le mouvement ou la prise de contrôle à l’étape qui en produit le premier témoin.

**Jeux associés** · SB26 SS07 SP80 SWCH

**Notions déjà nommées** · C11 Cohérence causale · C24 Provenance

### P10 — Identifier les obligations créées par ses propres gestes

Une réparation peut sembler nécessaire uniquement parce qu’un geste facultatif a créé le problème.

**Intervention** · AS66 L5 réussit avec les deux blocs ou sans les deux. CATR L1 échoue avec B seul, alors que retirer aussi B rétablit le crédit.

**À formaliser ou étendre** · Tester séparément l’omission de la préparation, de sa compensation et des deux ensemble.

**Jeux associés** · AS66 CATR

**Notions déjà nommées** · C08 Dépendance · C18 Compensation · C27 Minimalité

## Préparer la suite

### P11 — Préserver l’accès à la suite

Une arrivée valable peut couper le seul chemin vers ce qui reste à faire.

**Hypothèse** · CN04 doit laisser un chemin disjoint. ZIPP consomme les cases du retour.

**À formaliser ou étendre** · Évaluer les chemins et points de contact encore accessibles après chaque geste candidat.

**Jeux associés** · AMZE CASC CAVA CN04 GIGO PORT SK48 VOIS ZIPP SKBN COLM

**Notions déjà nommées** · C05 Continuité · C26 Déblocage

### P12 — Donner une fonction à un état intermédiaire

Un objet provisoirement écarté peut devenir l’appui, la butée ou le dégagement du geste suivant.

**Hypothèse** · GRAV utilise une butée pour régler un arrêt. HANO libère une pièce sans perdre les autres transferts.

**À formaliser ou étendre** · Rechercher les placements intermédiaires à partir du mouvement qu’ils rendront possible.

**Jeux associés** · BP35 ELAS GRAV HANO LOGI RE86 SS03 KA59 LF52

**Notions déjà nommées** · C09 Utilité fonctionnelle · C26 Déblocage

### P13 — Réserver ce que la suite devra consommer

Une même ressource peut servir maintenant à apprendre ou agir et manquer plus tard à une étape obligatoire.

**Hypothèse** · RSRV consomme une partie de ce que l’essai mesure. LF52 donne à une même pièce un rôle de matière et de support.

**À formaliser ou étendre** · Calculer la demande résiduelle après l’essai et la possibilité réelle de récupérer la ressource.

**Jeux associés** · DAME KEYD LF52 LS19 RLAI RSRV RSWP SNAR SU15 CAVA COLM

**Notions déjà nommées** · C04 Conservation · C28 Hiérarchie des contraintes

### P14 — Transmettre une obligation de maintien

Une condition doit durer, même si l’acteur ou l’objet qui la garantit change.

**Hypothèse** · SS04 échange les places. SS05 peut confier le maintien à l’objet transporté. Le retrait de préfixe ne suffit pas à prouver ce mécanisme.

**À formaliser ou étendre** · Chercher un relais et vérifier la continuité de l’effet durant le passage de responsabilité.

**Jeux associés** · M0R0 SS04 SS05 SS08 DC22

**Notions déjà nommées** · C05 Continuité · C19 Substitution

### P15 — Préparer la position depuis laquelle agir

Atteindre la cible ne garantit pas que l’acteur puisse agir depuis le bon côté ou reprendre la manœuvre.

**Hypothèse** · SS02 nécessite une position arrière. WA30 demande une orientation commune au moment de la remise.

**À formaliser ou étendre** · Planifier ensemble les positions avant et après le contact, y compris celles des autres acteurs.

**Jeux associés** · CGWL KA59 SKBN SS01 SS02 SS06 SS09 WA30 ETAG

**Notions déjà nommées** · C07 Complémentarité · C08 Dépendance

## Comprendre les effets combinés

### P16 — Compter les effets collatéraux d’une correction

Une action modifie plusieurs relations, parfois loin de la zone touchée, et peut défaire un acquis.

**Intervention** · Sur CATR L1, le clic étudié modifie 59 pixels dont 38 hors des deux rectangles et de la marque. Le mécanisme exact du blocage ultérieur reste ouvert.

**À formaliser ou étendre** · Mesurer les relations créées, détruites et protégées avant d’accepter une correction.

**Jeux associés** · CATR FT09 POLA R11L SEQN TRCP VALV VC33 SS09

**Notions déjà nommées** · C04 Conservation · C18 Compensation · C22 Propagation

### P17 — Composer les effets seulement si leurs conditions persistent

Une suite d’opérations apprises séparément fonctionne seulement si chaque opération préserve les conditions de la suivante.

**Hypothèse** · TRIA pose la question de la stabilité du second effet. COMB suggère de chercher la nouveauté dans les combinaisons.

**À formaliser ou étendre** · Vérifier la compatibilité des entrées et sorties et réévaluer une opération après modification du contexte.

**Jeux associés** · COMB PIPE PRTL SELE TRIA TR87

**Notions déjà nommées** · C21 Composition · C25 Persistance conditionnelle

### P18 — Vérifier les contraintes conjointement

Chaque élément peut convenir isolément tandis que leur ensemble laisse une lacune, un conflit ou un blocage.

**Hypothèse** · HPDL impose l’union des couvertures. GABA impose de vérifier toute la charge en rotation.

**À formaliser ou étendre** · Évaluer la couverture, le dégagement ou la faisabilité du complément sur l’ensemble simultané.

**Jeux associés** · AR25 COLM GABA HPDL KATA S5I5 TEQU THER SS06

**Notions déjà nommées** · C02 Complétude · C07 Complémentarité · C28 Hiérarchie des contraintes

### P19 — Vérifier l’effet attendu sur le destinataire

Le mouvement préparatoire ou le contact peut réussir sans que le service attendu soit rendu.

**Hypothèse** · GARE distingue trajet et réception. SWCH distingue le contact du cadre et l’installation.

**À formaliser ou étendre** · Exiger un témoin du côté du receveur, du contenu livré ou de l’installation effective.

**Jeux associés** · GARE SPOR SWCH SP80 SS01 SB26

**Notions déjà nommées** · C11 Cohérence causale · C14 Cohérence du but

### P20 — Distinguer effet équivalent et information équivalente

Deux commandes peuvent laisser la même suite de grilles tout en révélant des mouvements intermédiaires différents.

**Intervention** · Sur GLOB, GORI et REGN, 15 substitutions gardent les grilles stabilisées et les crédits. Les images intermédiaires diffèrent dans 13 cas.

**À formaliser ou étendre** · Comparer séparément la continuation possible et les observations apportées avant de substituer deux commandes.

**Jeux associés** · GORI GLOB REGN UPST CATR

**Notions déjà nommées** · C20 Équivalence fonctionnelle · C13 Cohérence informationnelle

## Raisonner dans le temps

### P21 — Utiliser un détour pour atteindre le bon instant

Une boucle peut faire avancer un processus utile sans modifier la position finale.

**Intervention** · Sur SIGN L6, enlever deux gestes rompt la fin. Quatre paires rétablissent la suite. Un autre changement interne commun reste possible.

**À formaliser ou étendre** · Prédire l’instant nécessaire et tester une autre suite de même durée qui conserve la position.

**Jeux associés** · SIGN FOGW AS66 SMLP

**Notions déjà nommées** · C12 Cohérence temporelle · C19 Substitution

### P22 — Synchroniser des conditions qui évoluent séparément

L’arrivée doit coïncider avec un support, une ouverture ou un partenaire disponible au même instant.

**Hypothèse** · SMLP demande une arrivée simultanée. EVAS dépend du passage de la patrouille.

**À formaliser ou étendre** · Calculer les fenêtres compatibles et vérifier la durée nécessaire pour rejoindre chacune.

**Jeux associés** · AS66 CWSE DC22 ESCT EVAS G50T SMLP TU93 UPST

**Notions déjà nommées** · C12 Cohérence temporelle · C23 Synchronisation

### P23 — Anticiper la réaction provoquée

L’action modifie ce que la cible ou l’adversaire pourra faire en réponse.

**Hypothèse** · FUIT déplace la cible en l’approchant. TICT dépend du meilleur coup restant à l’adversaire.

**À formaliser ou étendre** · Calculer le choix suivant après chaque réaction plausible, y compris celle qui annule le bénéfice immédiat.

**Jeux associés** · CONN FUIT TICT FITE RECR

**Notions déjà nommées** · C08 Dépendance · C22 Propagation

### P24 — Détecter une préparation invisible

Deux états visuellement identiques peuvent répondre différemment à la même commande suivante.

**Intervention** · SC25 fournit un cas où une grille inchangée masque une préparation. SIGN montre une divergence au premier geste suivant le retour.

**À formaliser ou étendre** · Conserver l’historique minimal qui prédit une différence et suspendre la fusion des états en cas de contradiction.

**Jeux associés** · SC25 SIGN REGN

**Notions déjà nommées** · C11 Cohérence causale · C25 Persistance conditionnelle

### P25 — Attribuer un effet différé à sa cause

Une décision antérieure peut déterminer l’effet visible bien après le geste, malgré des actions intermédiaires.

**Hypothèse** · MOTO configure la trajectoire avant le départ. WEAV oblige à identifier quel axe a produit la couleur visible.

**À formaliser ou étendre** · Relier chaque effet à ses interventions candidates et isoler celle dont la modification change le résultat.

**Jeux associés** · MOTO WEAV G50T GLOB SP80

**Notions déjà nommées** · C12 Cohérence temporelle · C24 Provenance

## Index des 111 jeux

| Jeu | Entrée principale | Autres pistes |
|---|---|---|
| AMZE | P11 · Préserver l’accès à la suite |  |
| AR25 | P18 · Vérifier les contraintes conjointement |  |
| AS66 | P22 · Synchroniser des conditions qui évoluent séparément | P10, P21 |
| BP35 | P12 · Donner une fonction à un état intermédiaire |  |
| CASC | P11 · Préserver l’accès à la suite |  |
| CATL | P02 · Agir sur ce que les hypothèses autorisent en commun |  |
| CATR | P16 · Compter les effets collatéraux d’une correction | P10, P20 |
| CAVA | P11 · Préserver l’accès à la suite | P13 |
| CD82 | P01 · Choisir l’essai qui départage les hypothèses |  |
| CGWL | P15 · Préparer la position depuis laquelle agir |  |
| CLRS | P03 · Révéler ce qui appartient à chaque objet |  |
| CN04 | P11 · Préserver l’accès à la suite |  |
| COLM | P18 · Vérifier les contraintes conjointement | P11, P13 |
| COMB | P17 · Composer les effets seulement si leurs conditions persistent |  |
| CONN | P23 · Anticiper la réaction provoquée |  |
| CRAF | P08 · Retrouver une fonction quand son apparence ou sa place change |  |
| CWSE | P22 · Synchroniser des conditions qui évoluent séparément |  |
| DAME | P13 · Réserver ce que la suite devra consommer |  |
| DC22 | P22 · Synchroniser des conditions qui évoluent séparément | P14 |
| DICO | P01 · Choisir l’essai qui départage les hypothèses | P05 |
| DNOI | P02 · Agir sur ce que les hypothèses autorisent en commun |  |
| ELAS | P12 · Donner une fonction à un état intermédiaire |  |
| ESCT | P22 · Synchroniser des conditions qui évoluent séparément |  |
| ETAG | P08 · Retrouver une fonction quand son apparence ou sa place change | P15 |
| EVAS | P22 · Synchroniser des conditions qui évoluent séparément |  |
| FITE | P06 · Reconnaître ce que l’exploration a déjà préparé | P05, P23 |
| FOGW | P21 · Utiliser un détour pour atteindre le bon instant |  |
| FT09 | P16 · Compter les effets collatéraux d’une correction |  |
| FUIT | P23 · Anticiper la réaction provoquée |  |
| G50T | P22 · Synchroniser des conditions qui évoluent séparément | P25 |
| GABA | P18 · Vérifier les contraintes conjointement |  |
| GARE | P19 · Vérifier l’effet attendu sur le destinataire |  |
| GIGO | P11 · Préserver l’accès à la suite |  |
| GLOB | P04 · Reconstituer le contexte d’un essai | P06, P20, P25 |
| GMAP | P02 · Agir sur ce que les hypothèses autorisent en commun |  |
| GORI | P20 · Distinguer effet équivalent et information équivalente |  |
| GRAV | P12 · Donner une fonction à un état intermédiaire |  |
| GRIL | P03 · Révéler ce qui appartient à chaque objet |  |
| HANO | P12 · Donner une fonction à un état intermédiaire | P05 |
| HOLE | P08 · Retrouver une fonction quand son apparence ou sa place change |  |
| HPDL | P18 · Vérifier les contraintes conjointement |  |
| ISOS | P08 · Retrouver une fonction quand son apparence ou sa place change |  |
| KA59 | P15 · Préparer la position depuis laquelle agir | P12 |
| KATA | P18 · Vérifier les contraintes conjointement |  |
| KEYD | P13 · Réserver ce que la suite devra consommer |  |
| KLOT | P03 · Révéler ce qui appartient à chaque objet |  |
| LF52 | P13 · Réserver ce que la suite devra consommer | P12 |
| LIFE | P08 · Retrouver une fonction quand son apparence ou sa place change |  |
| LKEY | P03 · Révéler ce qui appartient à chaque objet |  |
| LOGI | P12 · Donner une fonction à un état intermédiaire |  |
| LP85 | P07 · Conserver l’information quand la grille revient au départ |  |
| LS19 | P13 · Réserver ce que la suite devra consommer |  |
| LS20 | P08 · Retrouver une fonction quand son apparence ou sa place change |  |
| M0R0 | P14 · Transmettre une obligation de maintien |  |
| MEMO | P08 · Retrouver une fonction quand son apparence ou sa place change |  |
| MIND | P01 · Choisir l’essai qui départage les hypothèses |  |
| MOTO | P25 · Attribuer un effet différé à sa cause |  |
| ONDE | P08 · Retrouver une fonction quand son apparence ou sa place change | P07 |
| PIPE | P17 · Composer les effets seulement si leurs conditions persistent |  |
| POLA | P16 · Compter les effets collatéraux d’une correction |  |
| PORT | P11 · Préserver l’accès à la suite |  |
| PRTL | P17 · Composer les effets seulement si leurs conditions persistent |  |
| R11L | P16 · Compter les effets collatéraux d’une correction |  |
| RE86 | P12 · Donner une fonction à un état intermédiaire |  |
| RECR | P02 · Agir sur ce que les hypothèses autorisent en commun | P23 |
| REGN | P04 · Reconstituer le contexte d’un essai | P20, P24 |
| REWI | P04 · Reconstituer le contexte d’un essai |  |
| RLAI | P13 · Réserver ce que la suite devra consommer | P01 |
| RSRV | P13 · Réserver ce que la suite devra consommer | P01 |
| RSWP | P13 · Réserver ce que la suite devra consommer |  |
| S5I5 | P18 · Vérifier les contraintes conjointement |  |
| SB26 | P09 · Distinguer sélection, préparation et exécution | P19 |
| SC25 | P24 · Détecter une préparation invisible | P04 |
| SELE | P17 · Composer les effets seulement si leurs conditions persistent |  |
| SEQN | P16 · Compter les effets collatéraux d’une correction |  |
| SERI | P02 · Agir sur ce que les hypothèses autorisent en commun |  |
| SIGN | P21 · Utiliser un détour pour atteindre le bon instant | P24 |
| SK48 | P11 · Préserver l’accès à la suite |  |
| SKBN | P15 · Préparer la position depuis laquelle agir | P05, P11 |
| SMLP | P22 · Synchroniser des conditions qui évoluent séparément | P21 |
| SNAR | P13 · Réserver ce que la suite devra consommer |  |
| SP80 | P09 · Distinguer sélection, préparation et exécution | P19, P25 |
| SPOR | P19 · Vérifier l’effet attendu sur le destinataire |  |
| SS01 | P15 · Préparer la position depuis laquelle agir | P19 |
| SS02 | P15 · Préparer la position depuis laquelle agir |  |
| SS03 | P12 · Donner une fonction à un état intermédiaire |  |
| SS04 | P14 · Transmettre une obligation de maintien | P06 |
| SS05 | P14 · Transmettre une obligation de maintien |  |
| SS06 | P15 · Préparer la position depuis laquelle agir | P18 |
| SS07 | P09 · Distinguer sélection, préparation et exécution |  |
| SS08 | P14 · Transmettre une obligation de maintien |  |
| SS09 | P15 · Préparer la position depuis laquelle agir | P16 |
| STCK | P02 · Agir sur ce que les hypothèses autorisent en commun |  |
| SU15 | P13 · Réserver ce que la suite devra consommer |  |
| SWCH | P19 · Vérifier l’effet attendu sur le destinataire | P09 |
| SYME | P02 · Agir sur ce que les hypothèses autorisent en commun | P05 |
| TEQU | P18 · Vérifier les contraintes conjointement |  |
| THER | P18 · Vérifier les contraintes conjointement |  |
| TICT | P23 · Anticiper la réaction provoquée |  |
| TN36 | P04 · Reconstituer le contexte d’un essai |  |
| TR87 | P08 · Retrouver une fonction quand son apparence ou sa place change | P17 |
| TRCP | P16 · Compter les effets collatéraux d’une correction |  |
| TRIA | P17 · Composer les effets seulement si leurs conditions persistent |  |
| TU93 | P22 · Synchroniser des conditions qui évoluent séparément |  |
| UPST | P07 · Conserver l’information quand la grille revient au départ | P06, P08, P20, P22 |
| VALV | P16 · Compter les effets collatéraux d’une correction |  |
| VC33 | P16 · Compter les effets collatéraux d’une correction |  |
| VOIS | P11 · Préserver l’accès à la suite |  |
| WA30 | P15 · Préparer la position depuis laquelle agir |  |
| WEAV | P25 · Attribuer un effet différé à sa cause | P03 |
| ZIPP | P11 · Préserver l’accès à la suite |  |
