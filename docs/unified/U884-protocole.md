# U884a · Distinguer le point demandé, le contact et l’arrivée

[HK](U850-distillation.md) · [Cours précédent](U882-resultats.md) · [Matrice](U878-fecondite.md) · [Croissance](U880-croissance.md) · [Apprentissage](U860-apprentissage.md) · [Niveaux](GSA-trois-niveaux-enrichissement-intellectuel.md)

## Diagnostic en développement

DAME est déjà ouvert. K U882b s'arrête après deux gestes, sans opérateur ancré. H termine en 59 commandes. Le retrait historique de la proposition `lineContact` déplace le premier clic et ramène H de six niveaux à zéro en douze gestes. Parmi les 59 prévisions de H, 23 portent sur la sélection, 36 sur un déplacement qui réduit la population. Sur deux déplacements le site visé diffère de la position finale. Un autre exige une plus grande portée. Les propositions auxiliaires comptent 25 erreurs de changement au seul point adressé. [Dossier antérieur aux gestes](evidence/U884a-cohorts.json.gz).

Le [cours](instruction/cohorts.json) ajoute trois possibilités enseignées aux 31 antérieures. Comparer l'effectif visible à un registre, décomposer un changement lors d'un passage et envisager qu'une propriété soit acquise au contact d'un support. Les motifs et les gestes concrets du professeur sont exclus. Le concepteur fournit également les opérations pour retrouver des translations, distinguer registre et objectif, comparer des portées et chercher des états de moindre désaccord. L’auto-invention de ces primitives n’est pas en jeu.

Un même calcul de consommation et déplacement intervient désormais dans les programmes réciproques de U882 et dans les mouvements à contact. Le rôle de la personne et la phase d’occupation diffèrent. Le maintien d’une capacité positive peut empêcher le retour sur la place touchée. Un essai de développement a révélé que cet empêchement laissait à tort une opération de portée courte inspecter la suite du trajet. La correction et son contre-exemple précèdent le gel. La mesure de portée variable, la distinction de positions appariées et les correspondances restent des hypothèses à vérifier publiquement.

## Comparaisons

Sur A+B, K vide contemporain, K instruit, lecture passive, liaison retirée et redémarrage avec le même cours. Comparaison à [U882b](U882-resultats.md) ligne à ligne. Sur les quatre départs déjà étudiés STCK, DAME, CONN et SEQN, 24 bras avec ou sans les prémisses communes, le déplacement et la consommation, portée uniforme, axes de l'image, inversions et premier parcours, lecture et intervention séparées, retrait des prévisions, calcul direct et comparaison à plat. Le croisement entre le registre et le contact teste la construction de la question commune. Un refus par manque de prémisse ne prouve pas un transfert spontané.

Les 59 gestes du premier essai de développement retrouvent les choix de H. La condition inversant l’ordre des transitions et celle qui conserve le premier projet complet vérifient si d’autres parcours sont réalisables. Aucun score de développement n’est ajouté à un autre avant le rejeu cumulatif. Les crédits terminaux sans nouvelle image ne certifient aucune autre propriété du dernier geste.

Node 24, dans deux copies propres au même gel pour les deux séries finales. L’examen du cours et les tests fonctionnent depuis les pièces publiées.

```sh
node scripts/unified/transmission/cohort-teaching.mjs
node --test --test-concurrency=1 tests/unified/serial-exchange.test.mjs tests/unified/cohort-exchange.test.mjs tests/unified/composed-services.test.mjs
node scripts/unified/transmission/cohorts.mjs ../u-lab/U884-paired empty,active,passive,unlinked,restart 4
node scripts/unified/transmission/cohorts.mjs ../u-lab/U884-contrast previous,neither,record,movement,combined,plain,flat,noorigin,nomark,common,long,noexit,static,unused,noregister,noresponse,single,earliest,unfocused,reversed,nospan,onlyloss,onlypush,nocommon 3
```

Plafonds natifs inchangés. Aucun recours aux exemples ou à la mémoire en C. H et U447z préservés, AC en pause, D et les confirmations fermés, pilote courant et site inchangés.
