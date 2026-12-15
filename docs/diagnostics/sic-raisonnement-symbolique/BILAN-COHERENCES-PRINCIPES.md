# Bilan RS au 15 décembre 2026 · 28 cohérences et 32 principes

**[Pause RS-11I · Rapport transversal](rs11i/RAPPORT-AVANCEMENT.md)** · [Matrice par cohérence et principe](rs11i/MATRICE-28-32.md). Pour l’état à la pause, lire ces deux synthèses en premier. Les décomptes plus bas décrivent leurs étapes historiques.

**[GSR · Les 28 cohérences et les 32 principes sur les 111 jeux en RS-10T](rs10t/BILAN.md)** · [Gestes et crédits](rs10t/README.md) · [Conditions de réutilisation des tests](rs10t/LIVRAISON.md)

**[RS-11H · Attribution des rôles](rs11h/README.md)** · Sur [HDL3 L3](rs11h/impact.json), onze cohérences et P18, P24, P26 ont un effet local. Les rôles simultanés obligent à distinguer les porteurs. Le retrait du transfert EBG raccourcit deux prévisions. Sur [le détour de L2](rs11h/recovery.json), le retrait de C17 ou P27 fait préférer le tour à Undo, celui de C24 empêche la décision, celui de P07 empêche de reprendre la relation. Les [six vues de SS05](rs11h/outside.json) vérifient la seule condition de disponibilité de deux ressources sur archive.

**[RS-11G · Deux crédits supplémentaires](rs11g/README.md)** · [HDL3 L2](rs11g/impact.json) et [HDL2 L7](rs11g/team-impact.json) mobilisent chacun neuf cohérences sensibles au retrait local, treize distinctes au total. P24 et P26 ont un effet sur les deux niveaux. P27 préfère un Undo à trois activations dans le [détour provoqué](rs11g/recovery.json). Les deux parties natives gagnent sans annulation. La couverture du catalogue reste celle de la campagne dédiée.

**[RS-11F · HDL3 L1 en 29 gestes](rs11f/README.md)** · C01, C09, C11, C13, C22, C24 et C27 changent au moins une proposition ou sa validation. P24 et P26 sont sensibles au retrait parmi les cinq principes instrumentés. Les [retraits durables](rs11f/impact.json) distinguent la direction, l’activation et la continuité du transfert EBG. P27 constate une égalité sur [deux retours comparés hors ligne](rs11f/return.json). Le niveau 2 reste ouvert.

**[RS-11E · Six niveaux de HDL2](rs11e/README.md)** · Au L6, 12 cohérences ont un effet local. Une treizième, C23, change le plan plus tard. P24 conserve deux sens de rotation compatibles et P26 contrôle les réponses. Sur les cinq principes instrumentés, ces deux-là affectent le L6. Le contrôle EBG de RS-11D n’est pas sollicité au L6. [Mesures par niveau](rs11e/TABLEAU.md) · [Première divergence](rs11e/persistent.json) · [Superposition encore mal lue au geste 33](rs11e/stale.json).

**[RS-11D · Cinq niveaux de HDL2](rs11d/README.md)** · Dix cohérences affectent une phase du L5. Les retraits locaux de P18, P26 et P29 modifient respectivement 17, 7 et 5 phases. Les cinq effets du retrait de la vérification EBG recoupent ceux de P29. La seule suppression de la mémoire du L2 permet de retrouver la traversée. Le transfert croisé avec SS15 porte sur les justifications et quatre gestes de HDL2. [28 cohérences et 32 principes par niveau](rs11d/TABLEAU.md) · [Retraits](rs11d/impact.json) · [Comparaisons et contradictions](rs11d/verification.json) · [Variantes](rs11d/transfers.json).

**[RS-11C · Quatre niveaux de HDL2](rs11c/README.md)** · Huit cohérences affectent le L4 et treize au moins une phase du parcours complet. P18 répartit trois charges. P26 change 21 validations au retrait sur les niveaux 2 à 4, dont les deux transferts du L4. Les retraits locaux du L4 bloquent des étapes sans choisir de trajet alternatif. Le lecteur commun retrouve huit verdicts sur les deux portes de SS15 L5. [Retraits](rs11c/impact.json) · [Prévisions](rs11c/verification.json) · [Autre famille](rs11c/outside.json).

**[RS-11B · Mesure locale sur les trois premiers niveaux de HDL2](rs11b/README.md)** · 13 cohérences sensibles au retrait sur ce parcours. Quatre donnent lieu à une commande différente au L2. Les autres retraits bloquent une proposition ou sa validation. P18, P29 et P30 influencent les décisions. P26 est comparé hors ligne. [Retraits détaillés](rs11b/impact.json).

Pour l’ensemble des 111 jeux, le tableau de RS-10T reste une mesure sur la révision de cette campagne. Les mesures locales ultérieures ne mettent pas à jour les nombres du catalogue.

[Chantier commun](CHANTIER-COMMUN.md) · [Catalogue BCA](rs04/catalogue.json) · [Architecture des principes](../sic-causal-111/architecture/README.md) · [Dernière mesure des 111 jeux](rs10g/BILAN.md) · [Référence antérieure](rs06m/jeux.csv) · [Parcours expérimentaux](rs05y/niveaux.csv)

Une cohérence ouvre une question à partir de faits visibles. Un principe indique comment y répondre ou comment agir. Inner Voice compare les suites, rattache les preuves à la proposition et révise le choix. Le résumé doit restituer ces faits sans servir de preuve à lui seul.

## Priorité aux 28 présuppositions

**[Présuppositions et principes sur le même moteur](rs10g/BILAN.md)** · Sur les 111 jeux de 10G, 25 questions ouvertes avant décision, 10 cohérences liées à des commandes et 5 sensibles au retrait local. 30 calculs communs rencontrés sur 32. Les colonnes plus bas conservent leur version de référence.

**[Les 28 cas concrets et les questions qu’ils déclenchent](rs07d/README.md)** · [Témoins vérifiables hors ligne](rs07d/temoins.json). Le lecteur retrouve les 28 questions avec leurs arguments et prévisions. Les 75 retraits d’une condition ferment la question correspondante. Les versions et les périmètres diffèrent. L’effet de chaque cohérence sur les crédits reste à démontrer.

**[Tableau des 28 conditions, des cas observés et des limites](rs06y/TABLEAU.md)** · [RS-06Y](rs06y/README.md) confronte le calcul commun aux paires de prédictions conservées et reprend deux lecteurs de C02 et C20.

[RS-06T](rs06t/README.md) ouvre une hypothèse dès que ses relations minimales sont disponibles. Les 28 conditions sont vérifiées sur des exemples symboliques et 75 retraits. Le premier lot relie C03, C10 et C27 au lecteur de correction. Le suivi historique M reste figé. Les [lots suivants](rs06t/LOTS.md) ciblent les relations à extraire des observations.

[RS-06U](rs06u/README.md) ajoute C09, C21, C26 et C28 sur cinq jeux. [RS-06V](rs06v/README.md) ajoute C04, C06, C18 et C19 sur trois jeux. [RS-06W](rs06w/README.md) ajoute C05, C16, C17 et C22. [RS-06X](rs06x/README.md) couvre les cinq autres. Les vingt présuppositions hors suivi M disposent désormais de cas ciblés dans T à X. Les huit suivies par M sont en cours de comparaison avec le mécanisme commun. Les mesures proviennent de versions et de périmètres différents. Ce décompte ne mesure ni les changements de décision ni les gains sur les 111 jeux.

[RS-06Z](rs06z/README.md) corrige l’attribution historique. Les retraits M sur ONDE ne démontrent plus C08 et C25. La décision locale est rattachée à C11, C24 et C13. Les 84 expériences de COMB et TEQU ont des paires vérifiables, sans comparaison du geste de repli global. Les chiffres de J à M ci-dessous décrivent les anciennes conventions.

[RS-07A](rs07a/README.md) rattache C08 et C25 aux plaques et à la porte de SS10 L2. L’activation de la question précède son évaluation par Inner Voice. Les 61 gestes sont conservés, 85 avec le détour imposé. Les anciens chiffres des 111 jeux restent historiques.

[RS-07B](rs07b/README.md) transfère C08 et C25 à SS05 avec une commande libérée directement. Les deux ordres de découverte conduisent au crédit dans les tests guidés. La seconde fermeture ne fait l’objet d’aucune attribution rétroactive.

[RS-07C](rs07c/README.md) contrôle les recouvrements des 28 conditions ensemble. Les journaux retenus couvrent 23 identifiants avec leurs arguments. Deux familles de recouvrements sont observées, C01/C08 et C21/C28.

[RS-07E](rs07e/README.md) vérifie le repli effectivement exécuté. L’arbitrage avec C02 et C13 économise 21 gestes sur CONN L1, celui avec C20 et C13 économise un geste sur UPST L1. Les témoins directs enrichis historiques obtenaient les mêmes coûts que le moteur complet.

[RS-07F](rs07f/README.md) retire la préparation liée à C21 et C28. Les contrôles L1 sur TEQU et HOLE coûtent 49 et 1 gestes de plus que les références archivées. Sur HOLE, une autre stratégie assure la sélection et son effet n’est pas repris immédiatement.

[RS-07G](rs07g/README.md) corrige le geste répété de HOLE. Avec la préparation habituelle suspendue, le relais revient à 5 gestes au lieu de 6. Le parcours normal garde ses 5 gestes. Le témoin en miroir contrôle aussi le rejet des sélections ambiguës ou périmées.

[RS-07H](rs07h/README.md) · C01, C09 et C24 participent ensemble à une comparaison au geste 11 de SPOR. Une intervention indépendante départage question et priorité. Sur CATR cinq questions restent sans priorité. Les trois retraits de prémisses sont testés localement et le gain d’un geste sur SPOR est collectif.

[RS-07I](rs07i/README.md) · C11 et C13 ouvrent une nouvelle comparaison après une prédiction démentie sur SPOR L1. Deux gestes sont économisés depuis M avec H et I. Sur les deux décisions, une règle directe informée fait aussi bien.

[RS-07J](rs07j/README.md) · La réflexion de C03 est utilisée sur deux chemins de SYME. Son retrait commun fait perdre le crédit L1. C10 et C27 influencent le regroupement ou la stratégie retenue sur les cas examinés, à nombre de gestes constant.

[RS-07K](rs07k/README.md) · Le lecteur des correspondances et celui des corrections partagent la question C03. Elle peut partir de l’une ou l’autre des deux positions réfléchies. Les 137 gestes de SYME et DNOI sont conservés.

[RS-07L](rs07l/README.md) · Retirer C04 du premier lecteur change la stratégie, à commandes identiques sur HANO L1. Le bilan précise la portée des contrôles C06, C18 et C19 sur les ressources.

[RS-07M](rs07m/README.md) · Les deux stratégies de transfert partagent la recherche et la prévision C04. Cette mutualisation conserve les 60 gestes de HANO et le repli à six gestes au premier niveau.

[RS-07N](rs07n/README.md) · C06 et C19 déterminent ensemble quel contact préserver sur HANO aux gestes 21 et 51. Les recherches se raccourcissent de quatre états au total. Les commandes restent identiques.

[RS-07O](rs07o/README.md) retire les prémisses de quatre relations. Deux décisions changent, dont une avec un coût de repli d’un geste sur SKBN.

[RS-07P](rs07p/README.md) distingue l’ouverture d’une question et la possibilité de tester un retour. Le classement des gestes reste inchangé.

[RS-07Q](rs07q/README.md) distingue les preuves de chaque paire et la préparation du groupe entier. Retirer la cadence C12 fait perdre SMLP L3, la règle directe retrouve la même durée de base.

[RS-07R](rs07r/README.md) compare les prévisions temporelles sur SMLP et EVAS, sans nouvelle exécution ni gain de crédit.

[RS-07S](rs07s/README.md) sépare projection compatible et deux témoins de C12. Le contexte seul ne remplace pas le contrôle de périodicité.

[RS-07T](rs07t/README.md) remplace le calcul spécifique du cycle d’exposition à commandes et crédits égaux sur EVAS. Les deux témoins de C12 restent une condition distincte.

[RS-07U](rs07u/README.md) · MIND conserve les 93 gestes sans ses 18 accords C15. CATL perd le L1 après la perte d’une prédiction obligatoire. Les deux premiers clics sont pourtant identiques.

[RS-07V](rs07v/README.md) · Après le premier clic d’un autre lecteur, la progression vérifiée permet de reprendre CATL dès le deuxième geste. Six niveaux en 48 gestes avec et sans retrait.

[RS-07W](rs07w/README.md) · CATL conserve six crédits en 48 gestes. Les 40 paires équivalentes comptent chacune pour une seule loi dans le choix et la justification composée.

[RS-07X](rs07x/README.md) · SYME présente 42 groupes redondants. DNOI présente 27 accords distincts. Au geste 59, le premier modèle seul coûte deux gestes. Le lecteur de secours retrouve le bon clic sans surcoût.

[RS-07Y](rs07y/README.md) · Le repli de SYME garde L1 en 9 gestes avec un seul appui et celui de DNOI garde L6 en 59 gestes avec quatre appuis au dernier choix. Deux grilles transformées vérifient le cas où un seul modèle sur trois peut répondre.

[RS-07Z](rs07z/README.md) · Chaque condition minimale est reliée à une scène et à une question ouverte avant réponse. Le tableau sépare l’effet sur le raisonnement, le geste et le crédit et identifie les contributions conjointes.

[RS-08A](rs08a/README.md) · Sur SB26 et RECR, C18 prévoit les deux quantités avant le placement. 64 prévisions confirmées, 11 indéterminées. Les 23 décisions à plusieurs options donnent des bilans identiques. Les 14 niveaux conservent leurs 177 gestes.

[RS-08B](rs08b/README.md) · TRCP conserve les 240 gestes de ses six niveaux. C26 couvre aussi les 54 premiers clics. Sur KEYD, retirer un lien laisse passer l’acteur par une autre stratégie, puis la mémoire d’inventaire devient périmée.

[RS-08C](rs08c/README.md) · Sous le même retrait C26, KEYD retrouve le L3 en 70 gestes. Le parcours intact garde les six crédits en 153 gestes. Les marches successives utilisent désormais la dernière réserve vérifiée et les reprises passent de 135 à 90.

[RS-08D](rs08d/README.md) · Depuis L1, SIC actif seul retrouve 19 des 31 crédits des pilotes sur SS10 à SS15 et PRSM. Les 19 trajectoires créditées coïncident. Sur SS14, erreur de persistance après 188 commandes au L1 et 56 au L2. Sur SS13 et SS15, aucune comparaison C13 au premier choix. À prévisions identiques hors jeu, Inner Voice et la règle directe retrouvent le premier essai. Les huit crédits manquants de ces deux jeux restent à transférer.

[RS-08E](rs08e/README.md) · SS14 retrouve le L1 en 188 gestes et reprend la commande 245. Les 428 commandes et la trajectoire physique coïncident avec le pilote. Le L2 atteint son plafond de 240 actions. Les dépendances C08 restent représentables sans appui ni retrait établi.

[RS-08F](rs08f/README.md) · Le calcul commun réutilise les transitions du planificateur. Depuis les scènes initiales seules, il retrouve les 28 prévisions de mouvement de SS15 et les deux de projection de SS13. Il suspend le jugement en cas d’égalité. La comparaison directe aussi informée retrouve le même essai. Aucun choix de partie modifié à cette étape.

[RS-08G](rs08g/README.md) · Depuis L1, SS15 crédite un niveau en 45 gestes et SS13 deux en 49 puis 115 gestes. Retirer C13 ou C14 modifie le premier choix sur les deux scènes. Avec les mêmes prévisions, la comparaison directe reproduit les deux L1 à l’identique. Les trois crédits existaient dans les pilotes. Le L2 de SS13 relève des stratégies existantes.

[RS-08H](rs08h/README.md) · SS15 gagne son L2 en 31 gestes, soit 76 depuis L1. Le retrait de C08 ou d’une preuve de rôle retire la proposition initiale du nouveau lecteur. SS13 garde ses deux niveaux en 164 gestes. Les deux L3 atteignent le plafond.

[RS-08I](rs08i/README.md) · SS15 et SS13 retrouvent leur L3 en 79 et 85 gestes. Cinq relâchements observés, dont le premier de chaque série est suspendu si C25 manque. Les L4 atteignent le plafond.

[RS-08J](rs08j/README.md) · Depuis L1, SS15 atteint trois crédits en 144 gestes et SS13 en 248, soit 11 et 1 de moins. Le classement intégré est équivalent à celui testé. Les deux jeux appartiennent à la même famille.

[RS-08K](rs08k/README.md) · SS13 atteint le L4 en 280 gestes cumulés. Sur SS15, le premier passage est franchi et quatre hypothèses restent ouvertes pour le second. HDLE plafonne au L1 sur le témoin 08J.

[RS-08L](rs08l/README.md) · HDLE passe de zéro à un crédit. L1 en 82 commandes, L2 au plafond de 240. Masquer le blocage change le choix au geste 5. Au L2, une prise change de côté au geste 138.

[RS-08M](rs08m/README.md) · HDLE L1 identique en 82 gestes puis L2 en 56. Le geste 5 révèle une rotation, le 12 une prise supplémentaire. Retirer la mémoire des mouvements, la rotation ou la cible change respectivement les gestes 1, 6 et 22.

[RS-08N](rs08n/README.md) · HDLE atteint le L4 en 208 gestes. Au L3, retirer la preuve du geste 2 change six choix du module. C07, C13 et C28 changent huit choix distincts. L’affectation locale est remplacée par celle des relais. Le transfert de la preuve entre familles reste à démontrer.

[RS-08O](rs08o/README.md) · Le même calcul par retrait isolé remplace le verdict privé du circuit et oriente les franchissements dans le lecteur de mouvement. Le schéma de SS10 L2 se réapplique hors ligne à SS15 L4. C07 et C28 changent cinq commandes en retrait local. C13 produit trois silences. Neuf crédits et les 798 gestes de SS10 L1–2, SS13 et SS15 L1–4 sont conservés. SS15 bloque au L4. P05 et P08 avancent, six principes partagés sur 32.

[RS-08P](rs08p/README.md) · Sur SS15 L4, C03, C24 et C13 participent à deux essais vérifiés. Le geste 45 réutilise une preuve d’échange du L1 et le retour de projection du geste 44. Dix retraits locaux font taire le lecteur. Le calcul de la diagonale est partagé avec le lecteur de supports. Les neuf crédits du panel sont conservés. Le L4 reste au plafond et le passage du rôle à un autre lecteur reste à démontrer.

[RS-08Q](rs08q/README.md) · Le relais de SS15 L4 change le geste 46 et projette la charge grâce à des preuves du L1 et du L4. Sur SS13 L1, la justification du geste 28 change seule. C20, C24 et C13 participent aux deux essais. Parité avec la règle directe aussi informée. Neuf crédits conservés. SS15 L4 reste au plafond avec quatre répétitions de plus.

[RS-08R](rs08r/README.md) · P08 devient le septième calcul partagé sur 32. Sur UPST, les gestes 16 et 17 réattribuent la commande à un autre rectangle à partir du retour précédent. Sur SS13 et SS15, le même calcul rattache la projection à un autre occupant. Quatre pièges de liaison sont évités en simulation. Parité avec le témoin direct enrichi. Huit crédits et 682 gestes identiques. SS15 L4 reste ouvert.

[RS-08S](rs08s/README.md) · P06 devient le huitième calcul partagé sur 32. Sur UPST, le ticket 18 réunit trois références pour éprouver la rencontre. Sur SS15 L4, le moteur mesure la direction avant de changer à nouveau d’acteur. Les répétitions passent de 44 à 43, les sélections restent à 71. Neuf crédits conservés en 455 gestes. Parité avec le témoin direct aussi informé.

[RS-08T](rs08t/README.md) · C13 et P32 conservent quatre sélections utiles sur SS15 L4 et une acquisition sur SS09 L2. Les sélections exploratoires tombent de 71 à 4 sur L4, les répétitions montent de 43 à 88. Cinq crédits conservés, aucun gain. La règle directe informée égale le choix. P11 reste partiel.

[RS-08U](rs08u/README.md) · Sur SS15 L4, C01, C04, C13, C24 et C27 soutiennent un trajet qui conserve deux appuis. La porte s’ouvre aux gestes 56 et 65. Les répétitions passent de 88 à 18. L4 reste au plafond de 240 gestes. La règle directe recevant le contact retrouve le trajet.

[RS-08V](rs08v/README.md) · SS15 L4, une charge relève l’acteur au geste 66 et les deux acteurs sont sur la rive intermédiaire au 91. Défaite au 109. La reprise répète 108 commandes avant de modifier le choix. Aucun nouveau crédit. P12 et P14 restent à éprouver au-delà du cas actuel.

[RS-08W](rs08w/README.md) · SS15 L4 crédité en 155 gestes sur le banc natif depuis L1. C20 et C28 changent la proposition au geste 92. Trois essais distincts vérifient les effets. Le témoin direct aussi informé retrouve le trajet. L5 reste à 240 actions avec douze défaites.

[RS-08X](rs08x/README.md) · SS15 L5 crédité en 53 gestes, soit 352 depuis L1. Les deux ouvertures sont prévues avant le premier essai conjoint. Après six gestes, parité sur les 47 commandes avec la table directe informée. L6 plafonne avec 192 répétitions.

[RS-08Y](rs08y/README.md) · SS15 L6 crédité en 58 gestes, soit 410 depuis L1. Le calcul commun du sens d’ouverture remplace trois comparaisons locales. Au 19, C22 et C24 conditionnent la transmission au miroir. L7 plafonne à 240 actions dont 225 répétitions.

[RS-08Z](rs08z/README.md) · La surface créée au 4 du L6 est reconnue au L7. Au 5, les prévisions mobile et fixe sont départagées. L’autre acteur traverse au 11. Les six crédits restent à 410 gestes, la garde du L6 évite une décision. L7 reste au plafond avec 73 répétitions contre 225. La charge est consommée au 35. Un essai guidé conserve la charge pour l’appui isolé et passe au L8 en 122 gestes, hors crédits autonomes.

[RS-09A](rs09a/README.md) · SS15 L7 crédité en 122 gestes, sept crédits en 532 gestes. La caisse est choisie au 17, la commande change au 21, la double projection est contrôlée au 39 et le relâchement au 48. L8 atteint le plafond avec un reset. Le retrait séparé de cinq cohérences modifie le geste 21 et deux autres conditionnent le 39.

[RS-09B](rs09b/README.md) · SS15 L8 crédité en 129 gestes, soit 661 en continu. Le rôle du L4 est repris en présence d’eau et les quatre hypothèses restantes partagent un appui sur l’autre rive. [Point scientifique sur les cinq axes](rs09b/POINT-SCIENTIFIQUE.md).

[RS-09C](rs09c/README.md) · P18 est le neuvième calcul partagé sur 32. SS15 reste à huit crédits en 661 gestes et LOGI à six en 30. C28 change le clic sur la scène réfléchie. Sur MIND, la comparaison des 34 ensembles est hors ligne.

[RS-09D](rs09d/README.md) · SS11 passe de cinq à sept crédits en 258 gestes depuis L1. L6 coûte 34 au lieu de 43 avec l’exclusivité des ressources. L7 coûte 44, à parité avec le pilote. Les deux sorties sont ouvertes après la relève. La continuité pendant les phases reste à qualifier. Le L8 est ouvert.

[RS-09E](rs09e/README.md) · P14 porte le décompte à dix calculs partagés sur 32. SS15 L4 conserve l’ouverture sur 227 images avant le passage. SS11 L7 laisse une phase indéterminée. Les 919 tickets de contrôle restent identiques.

[RS-09F](rs09f/README.md) · À la révision `a00b6012a`, SIC actif retrouve huit crédits de SS11 en 325 gestes. Les 258 premiers tickets restent identiques. Un essai réversible avance le premier résultat discriminant du geste 9 au 4. Le témoin direct termine en 323 gestes et identifie la dernière hypothèse deux commandes plus tôt. Sur les scènes reconstruites, le retrait de C13 retrouve ce témoin, C20 ne change que le domaine comparé et C28 conditionne la proposition. Résultats internes sur un niveau connu.

[RS-09G](rs09g/README.md) · SIC actif retrouve 29 des 31 crédits des pilotes (93,5 %) sur une même révision et 5 autres sur SS15. À niveaux communs, 1375 gestes contre 1358. Les écarts restants sont SS10 L8 et SS13 L5. Le générateur ouvre 23/28 cohérences sur ces sept parcours. Les calculs partagés restent à 10/32. Le calcul de relève distingue six interruptions sur les archives de HANO.

[RS-09H](rs09h/README.md) · SS10 retrouve huit crédits depuis L1 en 563 gestes. Les 410 premiers sont conservés. Au L8, 153 gestes dont 25 sélections et cinq dépôts contrôlés. Les deux premiers rendent chacun le suivant réalisable sans réduire la distance aux buts. La parité avec le pilote est obtenue sous 160, le plafond de 150 reste ouvert. Les versions successives couvrent 30 des 31 crédits historiques, le bilan figé de G en couvre 29.

[RS-09I](rs09i/README.md) · SS13 conserve 280 gestes puis retrouve le L5 en 38. C23 envisage l’occupation conjointe, C13 la départage au geste 5. C20 et C24 contribuent au choix. Retirer séparément chacune des quatre questions change la première proposition sur les trois présentations. Quatre tables logiques restent possibles. L6 ouvert. Sur les versions successives 31/31, mesure figée de G inchangée à 29/31.

[RS-09J](rs09j/README.md) · [28 cohérences et 32 principes](rs09j/INVENTAIRE.md). P09 distingue les phases de 38 gestes natifs sur SS13 L5 et de 153 gestes relus sur SS10 L8. P14 et C19 distinguent deux relèves et un seul maintien actif. Les cinq crédits de SS13 restent à 318 gestes. Le retrait local de C19 conserve le choix. Ceux de C13, C20, C23 et C24 le modifient sur les trois présentations.

[RS-09K](rs09k/README.md) · P02 passe au registre des calculs partagés, soit 11/32. La comparaison de toutes les directions utiles corrige trois abstentions sur cartes construites. Sur RSRV L3, un geste admis sous chaque hypothèse ne laisse aucune suite sélectionnable avec les observations disponibles. RLAI, RSRV et GMAP conservent 18 crédits en 103 gestes. C15 accompagne dix décisions, sans gain attribué.

[RS-09L](rs09l/README.md) · P22 devient le douzième calcul partagé. SMLP et SIGN gardent leurs douze crédits et les 330 gestes de référence. Parmi les 55 gestes liés à C12, huit sont des interventions. Retirer la seconde occurrence sur SIGN modifie le geste 132 et fait perdre le L4. La boucle de huit gestes du L6 est identifiée, le transfert de P21 reste ouvert.

[RS-09M](rs09m/README.md) · P21 rejoint les calculs partagés, soit 13/32. Sur EVAS, une attente de même durée est interrompue au L4 et coûte deux commandes supplémentaires au L5. Les 86 gestes sont conservés. Les 14 clics chronométrés passent sous six décisions. La continuité des séries entre dans le contrat, aucune activation de C12 attribuée.

[RS-09N](rs09n/README.md) · C16 ouvre 21 attentes sur GARE. Quatre sont testables, trois sont éprouvées. Les 56 gestes sont identiques. C16 et C13 changent le choix dans trois situations construites à coûts égaux. P23 reste à transférer.

[RS-09O](rs09o/README.md) · P23 est partagé entre les transferts et le déplacement d’une cible. Sur FUIT, le retrait de la préférence C13 ramène L1 de 40 à 48 gestes. Avec cette préférence, 182 gestes contre 190 de L1 à L6. Les 142 gestes après L1 sont conservés. Le geste 22 isole une question pour P26.

[RS-09P](rs09p/README.md) · C17 envisage l’inverse. P04 vérifie le retour fonctionnel. REGN retrouve six configurations et trois témoins après inversion. SKBN refuse trois restaurations de charge. Les 241 gestes sont inchangés.

[RS-09Q](rs09q/README.md) · P13 devient le seizième calcul partagé. SB26 garde 124 gestes pour huit niveaux et passe de 124 à 44 décisions. Le retrait local de C04 ou C18 supprime les 80 continuations et garde le premier clic. RECR retrouve le classement de 1 240 routes, six niveaux en 53 gestes.

[RS-09R](rs09r/README.md) · P26 relie les réponses C16 de GARE et la comparaison C13 de FUIT. À gestes égaux, le L1 de FUIT passe de 19 à 16 décisions, avec cinq écarts au lieu de sept. Le retrait de l’appui C13 de cette seule révision restaure le trajet de 09O.

[RS-09S](rs09s/README.md) · P09 et P19 partagent la vérification des étapes sur trois jeux. 107 réceptions sont observées, 96 départs vérifiés, onze quotas restent illisibles. C11 et C24 soutiennent les mêmes dix séries de SB26 que C04 et C18.

[RS-09T](rs09t/README.md) · Sur les cinq jeux, P05 conserve les 30 crédits et 240 gestes. Chacun des dix accords C15 repose sur une seule lecture. Dans les grilles, 27 retraits sur 192 font perdre la justification du réemploi et quatorze duplications auraient suffi à tromper l’ancien compteur.

[RS-09U](rs09u/README.md) · Le contrôle partagé P29 conserve les 134 gestes de SS10 jusqu’au L2 et les 352 de SS15 jusqu’au L5. Quatre relâchements C25 sont suivis de fermetures. Remplacer aussi l’occupant d’un autre appui invalide l’attribution. Le schéma de SS10 retrouve les deux nécessités de chaque porte de SS15 L5 en relecture.

[RS-09V](rs09v/README.md) · P11 vérifie les offres C07 sous un même but C14. Les 65 groupes observés conservent leurs affectations. HDLE et SMLP gardent neuf crédits en 267 gestes. Une énumération indépendante retrouve les mêmes solutions sur 328 210 cas construits.

[RS-09W](rs09w/README.md) · P16 est le 23e calcul partagé. HANO conserve ses quatre niveaux en 60 gestes et VOIS ses six en 196. C27 autorise 52 corrections. 22 prévoient un emprunt sous C10 et C18. Sur dix interruptions distinctes, six rétablissements sont visibles ensuite et quatre tombent à la frontière du niveau.

[RS-09X](rs09x/README.md) · P10 est le 24e calcul partagé. Sur les mêmes parcours de HANO et VOIS, dix besoins créés et dix rétablissements mesurés dont quatre sur la première image de fin. Sans réparation après la libération, la relation manque à l’échéance dans les dix cas. Sans les deux gestes la place reste occupée dans les six cas de VOIS mais aucun trajet ne finit.

[RS-09Y](rs09y/README.md) · P12 est le 25e calcul partagé. HANO et VOIS conservent leurs dix niveaux. C21 et C28 relient six préparations à cinq arrivées lues sous C09. La comparaison avec une solution préservant les acquis modifie VOIS au geste 151. Le L6 compte quatre sélections de moins mais huit décisions de plus.

[RS-09Z](rs09z/README.md) · P31 fait passer VOIS de 74 à 61 décisions pour 196 gestes. Les trois commandes modifiées de SS09 L1 sont isolées par retrait. Les 22 niveaux des trois jeux restent crédités sans gain de gestes.

[RS-10A](rs10a/README.md) · P20 est commun aux compteurs et aux tests de groupe. Sur DICO le retrait de C13 change 23 choix locaux. Dans le contrôle natif sans contraste, le niveau 5 atteint le plafond. Les trois parcours actifs conservent les 18 niveaux et les 86 gestes de la référence.

[RS-10B](rs10b/README.md) · P03 partage le contrôle d’appartenance. C01 départage les sites et C03 vérifie les points reflétés. CLRS conserve six niveaux en 84 gestes, R11L six en 97 et HDLE trois en 208. Trois retraits ciblés font perdre le premier crédit. Une preuve de mouvement contradictoire n’entre plus dans la mémoire.

[RS-10C](rs10c/README.md) · P07 contrôle la provenance C24 de vingt reprises. Après le même retour physique, oublier la réponse fait perdre 17 salles sur 19 et allonge de deux gestes les deux autres. Sur SS10 L2, le test forcé et l’annulation prennent 85 gestes avec mémoire. L’oubli conduit au plafond de 150. La sortie ordinaire garde ses 61 gestes.

[RS-10D](rs10d/README.md) · P27 et une règle directe informée retrouvent les mêmes coûts et choix sur les 622 décisions comparables de 640 simulations. Le service confirme 20 retours, chacun dépendant de C17 et C24. Sur SS10 L2, leur retrait conduit à la réparation en 114 gestes contre 85 avec retour et 61 en sortie directe. La reprise en cours de série est vérifiée au L5 de RSRV.

[RS-10E](rs10e/README.md) · P24 et C12 gardent les 330 gestes des douze niveaux de SIGN et SMLP. En conservant le rythme et en retirant la phase, les parcours s’arrêtent en L4 et L5.

[RS-10F](rs10f/README.md) · P25 porte à 32 le nombre de principes disposant d’un calcul partagé. Sur les deux parcours, le retrait d’une origine coûte cinq gestes sur MOTO et empêche de finir WEAV L2 dans le budget. Les douze niveaux gardent leurs 256 gestes avec les preuves.

[RS-10G](rs10g/README.md) · Les 720 crédits sont conservés en 19 558 gestes, dix de moins. Le lecteur ouvre 25 questions avant décision. Le registre relie 10 cohérences à des gestes, dont 8 ouvertes à la source du même plan. Cinq changent au moins un choix par retrait. Le [tableau](rs10g/BILAN.md) sépare ces indicateurs et les 30 calculs communs rencontrés sur 32.

[RS-10H](rs10h/README.md) · C08 et C25 donnent à P32 deux possibilités de retour. Sur SS10 L2, le maintien coûte 61 gestes et le retrait de l’indice de lien dans le calcul en coûte 85, annulation comprise. Deux transformations conservent les 61 gestes. Les 5 460 vérifications de préfixes sont à parité avec une règle informée.

[RS-10I](rs10i/README.md) · SS05 garde 8 crédits en 393 gestes. C08, C25 et C13 passent par le même calcul de libération que sur SS10. P15 vérifie si un autre accès subsiste. Retirer le lien en miroir coûte le crédit L1. La vue transposée reste bloquée à la première transformation.

[RS-10J](rs10j/README.md) · SS05 transposé obtient le crédit L1 en 38 gestes contre un arrêt à 44. C04, C08, C26, C17 et C24 déterminent ensemble ce retour. P13, P27 et P07 arbitrent et conservent la preuve. À undo constant, la mémoire change le coût de +1, −7 et −3 sur les trois variantes. Huit niveaux ordinaires inchangés.

[RS-10K](rs10k/README.md) · PRSM conserve les 28 gestes sur six niveaux. C01, C10, C13, C24 et C27 passent par P05, P16 et P20. Sans priorité à la mesure informative il faut 30 gestes. Retirer une preuve de la réponse coûte six gestes au L1. Ce témoin reste hors des 111 jeux.

[RS-10L](rs10l/README.md) · PRSM conserve les six crédits en 26 gestes contre 28. Sans départage des lecteurs par réfutation, 28 gestes. Sans rappel du rôle, 29. Sans les deux, 33. Miroir en 27 contre 30 et axes échangés en 26 contre 28. Vérification des deux observations pour 40 usages.

[RS-10M](rs10m/README.md) · SMLP passe de 59 à 34 gestes dans la vue ordinaire, L2 de 28 à 3. Le miroir et les axes échangés terminent aussi en 34 gestes. P08 réutilise le changement du L1. P11 et P22 comparent les contributions, P24 réutilise une réponse pour les mêmes histoires. Le premier essai sur les axes échangés avait dépassé le temps du L6. Le nouveau calcul respecte le même plafond.

[RS-10N](rs10n/README.md) · HANO conserve ses 4 crédits en 60 gestes sur trois vues. P11 prend la place de la recherche spécialisée des deux lecteurs d’appuis. C06 et C19 réduisent le calcul dans cinq des six remplacements observés, sans changement de geste au budget normal. C09 et C24 motivent le réemploi de la place. P14 confirme le rétablissement et réfute la continuité dans les six cas. Les 720 retraits locaux séparent admission, coût et explication.

[RS-10O](rs10o/README.md) · KEYD conserve 6 crédits en 153 gestes et passe de 91 à 76 décisions. P17 suit onze usages et deux expirations. C24 relie douze explications à leur origine. Sur les axes échangés, C01, C03 et P03 retrouvent le cadre malgré une fenêtre de transfert plus étroite. Deux crédits avant, six après. Trois vues finales, 459 gestes et 1 596 retraits locaux.

[RS-10P](rs10p/README.md) · HOLE conserve 6 crédits et 78 clics en 34 décisions au lieu de 78. P17 retrouve 46 usages et cinq effets simultanés. Sur trois parcours, retirer C20, C24 ou l’apprentissage de P08 écourte chacune des 78 séries transférées. C09 empêche de poursuivre sans accès vérifié.

[RS-10Q](rs10q/README.md) · P03 retrouve la légende de HOLE après échange des axes, 6 crédits en 78 clics. P08 rassemble deux nouvelles séries en reflet. Sur GARE, il retire neuf justifications erronées sans changer les huit points retenus. Six crédits en 56 gestes en vue ordinaire. Les deux reflets échouent au L1.

[RS-10R](rs10r/README.md) · Sur GARE, C13 et C15 interviennent dans 17 expériences de portée et changent 8 choix. Les deux reflets passent de zéro à six crédits. Le parcours ordinaire demande 55 gestes au lieu de 56. Sur la transposition réservée, le L3 reste en échec après deux crédits.

[RS-10S](rs10s/README.md) · Sur GARE, C05 relie les segments. P08 vérifie la marque et sa provenance avec C01 et C24. La transposition passe de deux à six crédits. L’alternance de repère entre niveaux conserve les six en 55 gestes. Les dix réponses de C16 confirment les prévisions de P23 sans modifier les commandes.

[RS-10T](rs10t/README.md) · 720 crédits en 19 532 gestes. GARE gagne un geste et SMLP en gagne 25. Les 109 autres trajectoires restent identiques. 27 cohérences ouvertes avant le geste, 21 liées à des commandes, 31 principes communs appelés. Les 532 retraits locaux sur 508 propositions reproduites distinguent dix cohérences qui changent une première commande. La livraison réutilise les preuves actives.

## Lecture rapide

- [RS-06M](rs06m/README.md) mesure les 28 conditions codées sur les 111 jeux. Le suivi historique de M rattache 8 cohérences à 137 gestes sur 10 jeux. Le retrait local modifie 42 choix distincts sur 43 comparés dans 6 jeux. Aucun gain individuel ne peut être déduit pour les 20 autres cohérences.
- Dans RS-05I, retirer C02, C08, C13, C20 ou C25 change au moins un geste. Les [22 décisions distinctes sur six jeux](rs06j/README.md) font toutes intervenir C13. Quinze dépendent de C13 seule parmi les retraits mesurés et sept de plusieurs règles. Ces effets ne s’additionnent pas.
- [RS-06K](rs06k/README.md) réunit huit identifiants dans le suivi de sept jeux, dont C20. Les 19 commandes modifiées au retrait sont distinctes des 84 commandes partagées sans retrait mesuré. La matrice couvre les 28 identifiants, les lecteurs restent partiels.
- **32 calculs partagés sur 32 principes** depuis [10F](rs10f/README.md). P25 relie un effet retardé aux contributions antérieures. L’usage transversal et les changements de décision demandent des mesures supplémentaires.
- Le [contrôle du bilan](bilan.mjs) rapproche noms, conditions, mesures historiques et identifiants sans relancer un jeu. La portée causale des expériences reste à examiner séparément.

## Où intervient la BCA ?

Les [28 prédicats natifs](../../../src/sic/coherence-library.ts) existent. Les [lecteurs spécialisés](rs05h/BCA.md) limitent encore les occasions de les examiner. Les colonnes suivantes distinguent trois protocoles.

- **P** indique les règles dont les applications apparaissent dans le [comparatif de référence](rs05p/README.md). Ces sept règles se recouvrent sur 84 expériences, 79 sur COMB et cinq sur TEQU. Le tiret signifie que le suivi commun ne mesure pas l’application de cette règle. Les 111 jeux conservent 720 crédits en 19 632 gestes par rapport à M.
- **I** donne le nombre de gestes changés dans les [retraits historiques](rs05i/coherences.csv). Les mêmes décisions peuvent être comptées plusieurs fois. Un tiret signale une absence de changement démontré par ce protocole. Les résultats de I ne mesurent pas le pilote de X.
- **M** donne les commandes attribuées, les comparaisons par retrait et les choix locaux différents dans la [matrice des 111 jeux](rs06m/matrice.csv). Le tiret signale zéro cas mesuré. Une même commande peut figurer sur plusieurs lignes. Une comparaison au plan fixe ne compte pas comme un retrait.
- La dernière colonne indique la portée des expériences. Une fonction observée dans un parcours ne prouve pas le déclenchement autonome de la règle correspondante.

| Cohérence | Condition minimale du catalogue | P | I | M exécutées | M retraits | M modifiées | Preuve ou limite |
|---|---|---|---|---:|---:|---:|---|
| C01 · Correspondance | Deux éléments distincts portent un même signe discriminant. | Oui | — | 84 | — | — | Très fréquente. 12 069 lectures positives sur 111 jeux en observation. La ressemblance seule sélectionne peu. [10B](rs10b/README.md) Le repérage du même signe est nécessaire à P03 sur CLRS et R11L. [10K](rs10k/README.md) Douze réponses de PRSM dépendent d’une correspondance unique. [10L](rs10l/README.md) PRSM, une seule marque peut justifier le rappel. [10M](rs10m/README.md) SMLP, reconnaître un passage fermé au L2. [10O](rs10o/README.md) Cadre retrouvé à trois entrées de niveau par vue. [10Q](rs10q/README.md) Deux sélections de HOLE prolongées et huit choix de GARE dépendants du motif exact. |
| C02 · Complétude | Un motif se répète et une place attendue de ce motif est visible et vide. | Oui | 3 | 87 | 3 | 3 | 90 lectures positives sur deux jeux. Le retrait historique change trois gestes sur CONN. Y vérifie les places vides avant les contraintes apprises. Aucun manque fonctionnel établi par le lecteur K.3 sur le catalogue. |
| C03 · Symétrie | Un axe est repérable et un élément se trouve hors de cet axe. | — | — | — | — | — | [T](rs06t/README.md) · Axes envisagés avant la lecture des couleurs. Un clic différent sur DNOI et 63 suspensions locales sur SYME au retrait. [10B](rs10b/README.md) Un point sans correspondant invalide le reflet. Retirer la symétrie dans P03 bloque R11L L1. [10O](rs10o/README.md) La largeur du membre ne détermine plus celle du cadre. [10Q](rs10q/README.md) Six dispositions de HOLE en colonne relues avec les axes des contrôles. |
| C04 · Conservation | Une grandeur mesurable est attachée à une entité qui peut être transformée. | — | — | — | — | — | V retrouve 30 largeurs sur HANO et 58 marques sur SB26 après déplacement. [08U](rs08u/README.md) exige un motif mesurable avant le contact et vérifie sa translation sur SS15 L4. [09Q](rs09q/README.md) lie la marque au stock requis pour terminer la suite. [10J](rs10j/README.md) La conservation du nombre de charges est démentie par la transformation. [10N](rs10n/README.md) Largeur liée à trente transferts par vue. |
| C05 · Continuité | Deux segments distincts présentent des extrémités en contact et compatibles. | — | — | — | — | — | W remplace le calcul direct sur les rails. Mêmes 1 060 options sur GARE. O change le choix du train en retirant une jonction. [10N](rs10n/README.md) Sans le raccordement, le jugement de continuité est suspendu. [10S](rs10s/README.md) Sur GARE, 160 propositions de déplacement suspendues sans continuité. |
| C06 · Exclusivité | Deux candidats distincts visent la même ressource délimitée. | — | — | — | — | — | Sur SS15 L1, retirer la réservation coûte 26 gestes dans le pilote M. Gain ciblé. V relève 36 opérations visant une ressource disputée sur trois jeux. [09V](rs09v/README.md) douze comparaisons sur quatre décisions de destination de HDLE. [10N](rs10n/README.md) Le conflit délimite six priorités de remplacement. |
| C07 · Complémentarité | Un résultat a deux composantes distinctes et deux contributions disponibles couvrent ces composantes. | — | — | — | — | — | Interventions appariées simulées. X observe une conjonction complète sur SS15. 06X ouvre C07 sur 31 observations de SMLP. La comparabilité des interventions reste ouverte. 07Q change le statut au geste 50 de SMLP. [09V](rs09v/README.md) 65 groupes et 200 retraits d’offre. Une affectation commune est exigée pour ces rôles simultanés. [10M](rs10m/README.md) SMLP, deux autres commandes au L2 si la preuve collective disparaît. |
| C08 · Dépendance | Une commande variable et un élément à deux états partagent un indice. | Oui | 1 | 85 | 1 | 1 | Retrait historique sur ONDE. X retrouve une dépendance à deux entrées sur SS15 et deux modèles compatibles sur SS13. [08Y](rs08y/README.md) le premier appui puis le relâchement confirment une fermeture sur commande. [09U](rs09u/README.md) sépare les propositions d’appui des comparaisons à autre occupant conservé. [10H](rs10h/README.md) Deux poses de caisse attestées au L2 de SS10. [10I](rs10i/README.md) Sélection d’une marque et vérification du passage au geste 3. |
| C09 · Utilité fonctionnelle | Un élément devient accessible et offre une interaction possible. | — | — | — | — | — | U distingue 40 suites et une impasse sur ETAG. 08S utilise C09 sur UPST et SS15. Sur ce dernier, la première divergence apparaît au geste 48 du L4. [09Y](rs09y/README.md) Sept décisions d’usage portent sur cinq arrivées effectivement observées dans HANO et VOIS. [10N](rs10n/README.md) Trois réceptions suspendues par vue au retrait. [10O](rs10o/README.md) Le créneau libéré au geste 8 est réutilisé au 24. [10P](rs10p/README.md) HOLE, 28 séries closes avant application sans l’accès attesté. |
| C10 · Progression | Un acquis est observable et il reste une obligation ouverte du même but. | — | — | — | — | — | [T](rs06t/README.md) · Masquer un acquis bloque 32 continuations. [08V](rs08v/README.md) rattache une nouvelle proposition à la préservation de deux passages ouverts. Le retrait local la suspend au geste 66 de SS15 L4. [09W](rs09w/README.md) Avec P16, 22 approbations de perte temporaire dépendent du maintien de la progression. [09Z](rs09z/README.md) Treize continuations de placement dépendent du maintien de l’acquis. [10K](rs10k/README.md) Sept mesures visent un manque en conservant un acquis. |
| C11 · Cohérence causale | Une intervention datée précède un changement observable dans le même intervalle. | Oui | — | 84 | — | — | Prédiction et retour liés. Sur X, les autres causes possibles restent à écarter. [09S](rs09s/README.md) exige un changement dans l’intervalle avant de réutiliser une opération. [09X](rs09x/README.md) Dix pertes sont rattachées au geste intervenu dans le même intervalle. Sans ce geste, la relation reste présente sur les dix comparaisons immédiates. [10F](rs10f/README.md) Le geste de préparation et le retour de son utilisation restent distincts. [10L](rs10l/README.md) PRSM, une séparation peut être attestée malgré un échec de la lecture. [10M](rs10m/README.md) SMLP, distinguer la fermeture du L1 et l’ouverture essayée au L2. |
| C12 · Cohérence temporelle | Une même transition de phase est observée deux fois à intervalles comparables. | — | — | — | — | — | 06X prévoit dix intervalles suivants sur SMLP et relève deux écarts sur 187 intervalles ultérieurs. 07Q perd le L3 au retrait de la preuve de cadence. 07R retrouve les mêmes deux erreurs avec la majorité. [09L](rs09l/README.md) fait dépendre SIGN L4 du second témoin au geste 132. [10E](rs10e/README.md) Le retrait de la phase suffit à interrompre deux parcours. [10M](rs10m/README.md) SMLP, 24 gestes temporisés, même plafond. [10T](rs10t/README.md) Huit gestes liés, ouverture au retour. Aucune ouverture avant le geste dans le catalogue. |
| C13 · Cohérence informationnelle | Deux modèles compatibles prédisent des observations différentes pour le même essai disponible. | Oui | 22 | 137 | 43 | 42 | 22 gestes modifiés par retrait dans I. [06F](rs06f/README.md) réunit deux critères. 23 choix locaux changent sur DICO au retrait. Y retrouve 53 paires et sépare les 84 attributions sans paire. Sur SS11 L8 la loi est identifiée au geste 4 au lieu de 9. Quatre gestes supplémentaires jusqu’au crédit. [09O](rs09o/README.md) mesure huit gestes de moins sur FUIT en ne retirant que la préférence C13 de P23 au L1. [09R](rs09r/README.md) isole son rôle dans la révision de la route au geste 23. [10A](rs10a/README.md) 23 changements locaux sur DICO. Le retrait dans P20 bloque au L5. [10I](rs10i/README.md) Le retrait du contraste change le plan de SS05 L1. [10K](rs10k/README.md) Seize choix distinguent une lecture nouvelle d’une répétition. [10R](rs10r/README.md) GARE, mesure sur une ligne encore inconnue et retrait sur 17 expériences. |
| C14 · Cohérence du but | Un but présumé présente au moins deux contraintes distinctes. | — | — | — | — | — | X conserve trois paires sur SS15 et distingue celle qui réapparaît. 06X présume un critère par mobile sur SMLP. But inconnu à confirmer. 07Q sépare paire et groupe au geste 44. [09V](rs09v/README.md) 200 retraits d’un critère sur SMLP et HDLE suspendent la justification globale du but. [10M](rs10m/README.md) SMLP, 33 suspensions locales et L2 en 28 gestes au retrait. |
| C15 · Consensus | Deux modèles encore possibles recommandent indépendamment le même geste. | — | — | — | — | — | [S](rs06s/README.md) · 18 accords de deux lois sur MIND, aucun choix différent. 06X retrouve les mêmes accords avec le calcul commun. Les 40 paires de CATL sont équivalentes. 07U conserve les 93 gestes de MIND sans les 18 accords. En 07X, le premier modèle isolé de DNOI coûte deux gestes de plus que l’accord. [09T](rs09t/README.md) relie dix accords à une seule lecture par décision. [10R](rs10r/README.md) Accord entre apport d’information et moindre portée. Huit changements de point avec C13. |
| C16 · Réciprocité | Un effet orienté de A vers B a été observé et B peut agir en retour. | — | — | — | — | — | W mesure trois échanges réciproques sur GARE, quatre absences de retour immédiat et un cas inconnu. O conserve les 56 gestes sans C16. P distingue trois tests confirmés et 18 attentes non éprouvées. [09N](rs09n/README.md) vérifie les deux destinataires et le coût des neuf commandes testables. [09R](rs09r/README.md) oppose les deux prévisions pour chacune des trois réponses observées. [10S](rs10s/README.md) Sur dix choix de GARE la réponse prévue se produit, son retrait conserve le geste. |
| C17 · Réversibilité | Une transition est attestée et une opération de sens opposé est disponible. | — | — | — | — | — | Retour testé sur SS10 et WA30. W mesure trois retours de l’acteur sans restauration des caisses sur SKBN. O conserve les 109 gestes sans C17. [09P](rs09p/README.md) distingue six retours compatibles et trois restaurations vérifiées sur REGN. [10D](rs10d/README.md) Retirer C17 dans P27 supprime vingt annulations utiles et oriente SS10 vers le trajet de réparation. [10J](rs10j/README.md) L’annulation de la transformation est vérifiée avant réemploi. |
| C18 · Compensation | Deux contributions jouent sur une même grandeur bornée et l’une peut varier. | — | — | — | — | — | [08A](rs08a/README.md) prévoit la compensation avant le choix. 58 confirmations sur SB26 et six sur RECR. Onze retours indéterminés. Les 23 cas à plusieurs options restent à égalité pour la dépense immédiate. [09Q](rs09q/README.md) perd 80 continuations de SB26 si C18 est retirée. Le premier clic est inchangé. [09S](rs09s/README.md) confirme 17 arrivées de RECR et seulement six débits. [09W](rs09w/README.md) Le retrait local suspend les mêmes 22 corrections que le retrait de C10. Sur dix interruptions distinctes, six sont rétablies dans une observation suivante. |
| C19 · Substitution | Un corps occupe un contact et un autre corps de gabarit compatible est visible. | — | — | — | — | — | V observe six substitutions sur HANO. Trois usages suivants distinguent les deux occupants dans le modèle. [08V](rs08v/README.md) une charge remplace l’acteur, la porte reste ouverte pendant les 26 gestes du trajet. [10N](rs10n/README.md) Relève mesurée sur deux contacts et trois vues. |
| C20 · Équivalence fonctionnelle | Deux formes différentes offrent la même interface observable. | — | 3 | 3 | 3 | 3 | SS15 L3 en 49 gestes. Sans extension à la charge, aucun trajet trouvé. Y compare les interfaces de commandes orientées. En 08Q, la place prise après échange motive un essai de projection par le relais. Une règle directe aussi informée égale le pilote. [08W](rs08w/README.md) le rapprochement de deux formes par leur interface motive une expérience d’échange. [10P](rs10p/README.md) HOLE, 28 séries fondées sur la diversité des formes des régions. [10Q](rs10q/README.md) Les formes identiques ne sont plus confondues avec des rôles de formes différentes. |
| C21 · Composition | La sortie possible d’une opération correspond à l’entrée d’une autre. | — | — | — | — | — | U retrouve 30 préparations dépendantes de C21 et C28 sur HOLE et TEQU. Deux usages envisagés pour une clé dans KEYD. [08V](rs08v/README.md) le déplacement du support prépare le franchissement. Sans C21 le trajet est écarté. [09Y](rs09y/README.md) P12 relie six préparations aux placements rendus possibles, dont deux ouvertures pour une même arrivée. [10N](rs10n/README.md) Quatre préparations suspendues par vue au retrait. [10O](rs10o/README.md) Onze propositions suspendues par vue au retrait. [10P](rs10p/README.md) HOLE, 29 propositions de sélection suspendues sans composition. |
| C22 · Propagation | Une impulsion est plausible et un chemin de contact prolonge sa direction vers une cible distincte. | — | — | — | — | — | La déviation est indispensable au premier échange de SS15 L3. W relève 37 déplacements mesurés après contact sur SKBN. O mesure un geste supplémentaire sans le premier contact de poussée. [08Y](rs08y/README.md) le retrait de C22 bloque au 19 la transmission de la porte au miroir par l’acteur. |
| C23 · Synchronisation | Deux conditions variables distinctes concernent le même événement. | — | — | — | — | — | Y teste deux occupations simultanées sur SS13 L5. 06X envisage la simultanéité sur SMLP. Une fenêtre temporelle reste à isoler. 07Q change le statut au geste 59. [08X](rs08x/README.md) les deux appuis sont mis en relation avant le premier essai conjoint. Retirer C23 suspend la reconstruction. [10M](rs10m/README.md) SMLP, deux choix et trois changements de stratégie isolés. |
| C24 · Provenance | Un fait a une source identifiée et une utilisation ultérieure est possible. | Oui | — | 84 | — | — | Retraits contrôlés sur LP85. Les preuves du geste 2 de V sont réinjectées dans le plan suivant. En 08Q, les quatre sources du relais de SS15 sont retirées séparément. [08X](rs08x/README.md) les preuves de L4 sont réutilisées dès le premier ticket de L5. [09S](rs09s/README.md) vérifie la provenance des sélections et des poses réutilisées en série. [09T](rs09t/README.md) distingue 27 retraits nécessaires sur 192 usages dans les décisions de grille. [09Z](rs09z/README.md) Trente-quatre confirmations sans gain dépendent de l’origine de la réponse. En SS09 la commande du geste 11 est encore reconnue au geste 739. [10C](rs10c/README.md) La suppression de la réponse dans P07 change le premier geste des vingt reprises. [10D](rs10d/README.md) Rendre le souvenir incertain avant de choisir supprime les vingt retours utiles. Le circuit permet aussi une réparation physique. [10F](rs10f/README.md) 94 retraits de source contrôlés et deux effets sur les parcours. [10J](rs10j/README.md) Retirer une des deux sources empêche le réemploi après retour. [10K](rs10k/README.md) Le retrait de l’origine de la première mesure coûte six gestes au L1. [10L](rs10l/README.md) PRSM, 80 retraits de preuve suspendent le rappel ou le départage attendu. [10M](rs10m/README.md) SMLP, 35 retraits de sources dans les essais complets. [10N](rs10n/README.md) Réemploi et phrase retirés sans changer le geste. [10O](rs10o/README.md) Onze prises et une libération citées. Gestes identiques au retrait. [10P](rs10p/README.md) HOLE, les trois observations sont nécessaires aux 28 séries. [10Q](rs10q/README.md) GARE, les huit points changent sans la provenance de la réception. [10S](rs10s/README.md) Seize premières utilisations de rail dépendent du transfert et de sa provenance. |
| C25 · Persistance conditionnelle | Un effet actif coexiste avec une condition active dont on peut provoquer la fin. | Oui | 1 | 85 | 1 | 1 | Retrait sur ONDE. Sur HOLE L4 et L6, le retrait de C25 suspend la préférence pour peindre avant de changer de couleur. [09U](rs09u/README.md) enregistre quatre relâchements suivis de fermeture sur SS15 L4. [10C](rs10c/README.md) Sur SS10, le test provoqué de la première plaque complète la comparaison. Sa reprise évite la répétition du retrait. [10H](rs10h/README.md) Retirer le lien de P32 entraîne un retrait au geste 134 de SS10 puis une annulation. [10I](rs10i/README.md) Le retrait du lien dans la vue miroir coûte le crédit de SS05 L1. |
| C26 · Déblocage | Un accès est indisponible et une commande modifiable porte un indice lié à cet accès. | — | — | — | — | — | En 08S, le passage unique d’UPST dépend de C26 en retrait local. Passage de SS13 L4 en 31 gestes. Retirer le passage épuise la recherche. [08B](rs08b/README.md) retrouve 234 ouvertures locales sur TRCP dont 19 avec toutes les sorties atteintes. [08C](rs08c/README.md) rétablit le L3 de KEYD après le retrait au geste 60. [10J](rs10j/README.md) Le besoin d’ouverture subsiste dans les trois franchissements envisagés. [10M](rs10m/README.md) SMLP, deux réglages du L2 remplacés par une mesure si la question manque. [10O](rs10o/README.md) Treize propositions d’entrée suspendues par vue au retrait. |
| C27 · Minimalité | Un même ensemble comporte une relation satisfaite et une relation insatisfaite. | — | — | — | — | — | [T](rs06t/README.md) · La préférence de préservation départage des corrections. Son retrait suspend trois propositions de DNOI. [08U](rs08u/README.md) conserve deux appuis pendant le trajet qui déclenche l’ouverture. Le retrait local de C27 ferme la proposition aux gestes 47 et 56. [09W](rs09w/README.md) Le retrait local suspend les 52 corrections soumises à P16. [10K](rs10k/README.md) Au geste 20, l’acquis est conservé et la cible reste à mesurer. [10N](rs10n/README.md) Dix-neuf décisions suspendues par vue au retrait. |
| C28 · Hiérarchie des contraintes | Une opération envisagée requiert une condition manquante qu’une autre opération pourrait produire. | — | — | — | — | — | R relève 46 usages sur HOLE. U suspend 29 préparations sur HOLE et une sur TEQU au retrait de C28. [08W](rs08w/README.md) le prérequis d’un support reliant deux régions conditionne la décision au 92. [09X](rs09x/README.md) Vingt décisions relient un besoin créé par un geste à la réparation prévue avant son échéance. Sans C28, les vingt reprises perdent cette autorisation. [09Y](rs09y/README.md) Six libérations dépendent du lien à une condition réellement absente. [10N](rs10n/README.md) Seize décisions suspendues par vue au retrait. [10O](rs10o/README.md) Dix absences mesurées par vue. Pas de présomption d’absence à la première prise. [10P](rs10p/README.md) HOLE, 29 sélections suspendues sans le prérequis manquant. |

Sources complémentaires · [Revue K.7](rs05k7/coherences.csv) · [Essais K.3](rs05k3/RESULTATS.md) · [Arbitrage M](rs05m/README.md) · [Réemploi O](rs05o/README.md) · [Usages R](rs05r/README.md) · [Hypothèses V](rs05v/README.md) · [Tables X](rs05x/README.md) · [Expérience Y](rs05y/README.md)

## Où en sont les principes ?

La [revue des opérations](rs05k7/operations.md) suit dix calculs communs et 22 opérations encore ouvertes. P08 a rejoint le premier groupe en 08R, P06 en 08S, P18 en 09C et P14 en 09E. Ce découpage décrit l’architecture. Il ne constitue pas un taux de réussite.

| Fonction et principes | Acquis observé | Ce qui reste à prouver |
|---|---|---|
| Attribuer et conserver · P03, P05, P24, P07 | [K.2](rs05k2/README.md) relie une décision à ses sources. [M](rs05m/README.md) perd trois crédits sans révision des rôles. [X](rs05x/README.md) conserve les modèles compatibles. | P08 lie une commande, un sujet et une zone dans deux familles. Vérifier les possibilités créées par le retour. |
| Expérimenter et corriger · P04, P26, P10, P20, P29 | LP85 change après retrait ciblé. [K.5](rs05k5/README.md) sépare le prix du test de celui du retour. [V](rs05v/README.md) suspend deux plans quand le retour manque. | Choisir puis exécuter un essai apparié automatiquement et montrer que l’information sert plus tard. |
| Préserver une suite possible · P11, P12, P13, P16 | [SS11 L7](rs05l/README.md) atteint en 258 gestes. [CGWL](rs05q/README.md) libère une ressource. [HOLE](rs05u/README.md) passe de 78 à 75 gestes. | À savoir égal le témoin direct atteint aussi 75. À parité, vérifier le transfert et mesurer la correction en cas d’échec. |
| Attribuer dans le temps · P09, P19, P22, P21, P23, P25 | Réception et préparation suivies jusqu’à leur usage dans [R](rs05r/README.md). | Isoler délai, fenêtre, réaction autonome et effet différé. C’est la famille la moins éprouvée en décision active. |
| Décider de l’utilité · P31, P02, P27 | Après le test sur SS10 L2, annuler économise 29 gestes face à la réparation. Le passage direct reste préférable. | Évaluer la pertinence du test avant de le payer et le progrès intermédiaire réel. |
| Calculs communs · P01, P06, P08, P14, P15, P17, P18, P28, P30, P32 | Départage, possibilité créée, transfert de rôle, relève, accès, composition, contraintes conjointes, interruption, qualification du retour, valeur de l’information. [P](rs05p/README.md), [Q](rs05q/README.md) et [T](rs05t/README.md) remplacent des calculs spécifiques. | Appliquer les mêmes responsabilités aux nouvelles scènes et mesurer les régressions avant retrait des adaptateurs. |

## Contrôles jusqu’au crédit

Les [expériences appariées](rs06a/README.md) de P29 et les révisions de P26 portent sur 404 cas lisibles parmi les 720 niveaux des 111 jeux. Sur neuf paires de DICO et HOLE, la préférence commune conserve mieux les deux effets que la règle simple. Sur ces neuf cas, [chaque ordre fixe garde sept crédits](rs06b/README.md). Les [22 retraits de 06C](rs06c/README.md) montrent pourquoi deux préparations doivent précéder leur usage et deux autres être différées. La règle informée choisit le même ordre. Les colonnes M reprennent le suivi unifié sur les parcours entiers. Les interventions sur les paires restent séparées.

[RS-06D](rs06d/README.md) éprouve P07 sur les deux jeux où SIC a exécuté des essais de cette famille. Mémoriser le groupe de la commande change 19 choix sur DICO et ramène le parcours de 71 à 56 gestes. LP85 reste à 154. Le remplacement du calcul de séparation est neutre. Ni le gain sur un second jeu ni une nouvelle activation autonome de la BCA ne sont établis.

[RS-06E](rs06e/README.md) relie P32 aux observations de L1. Sur DICO, 22 comparaisons et sept changements réduisent le parcours de 56 à 52 gestes. Les 66 retraits isolent les trois preuves. LP85 ne déclenche pas cette comparaison. La règle directe informée égale le choix sur ce cas.

[RS-06F](rs06f/README.md) éprouve C13 et P01 sur quatre jeux qui conservent 26 crédits en 240 gestes. Dans les 640 essais de laboratoire sur Les Relais et La Réserve, la projection des suites et la mémoire du modèle donnent 640 réussites. Sans projection conditionnelle, il en reste 605. Sans mémoire, 547. Le double retrait laisse 500 réussites. La parité avec le calcul spécialisé est vérifiée sur les 1 920 décisions du parcours adaptatif.

[RS-06G](rs06g/README.md) fait dépendre la priorité d’une stratégie du crédit précédent et des conditions visibles actuelles. LP85 L8 passe de 47 à 12 gestes. DICO est inchangé. Le test miroir échoue après la réfutation d’un modèle local. Ce résultat ne modifie pas les comptes historiques des 28 règles.

[RS-06H](rs06h/README.md) départage les essais sans modèle par la position des marques. Les deux vues intégrales de LP85 obtiennent huit crédits en 109 gestes. La proximité améliore le coût total et dégrade L3 et L4. Ce test de robustesse géométrique ne prouve pas l’activation de C03.

[RS-06I](rs06i/README.md) isole un cas où P26 devrait distinguer une observation inexpliquée d’une prédiction fausse. Sous l’ancien ordre, conserver la priorité quand le mouvement reste inexpliqué rétablit un crédit de laboratoire. Le maintien aveugle reste à départager. Le moteur conserve H.

[RS-06J](rs06j/README.md) vérifie ONDE sur le moteur de H. Le geste 11 dépend du rôle acquis et du déplacement visible. Le journal de la stratégie atteste un choix commun à C08, C13 et C25 malgré trois compteurs d’application à zéro dans le suivi commun. Le retrait local suspend la préférence et son rétablissement la restaure. Les six crédits en 32 gestes restent inchangés.

[RS-06K](rs06k/README.md) corrige ce défaut de mesure avec un bilan par commande. C08, C13 et C25 dépendent de deux sources sur ONDE. RECR réutilise deux commandes mesurées avant la frontière, dans trois décisions du niveau suivant. Ces mesures ne modifient pas le résultat historique des 111 jeux.

[RS-06L](rs06l/README.md) intègre les contrastes de C13 dans le suivi de chaque geste. DICO change 23 commandes sur 24 retraits. Les dix comparaisons au plan fixe de RLAI et RSRV conservent le même geste, y compris dans une série. Le plan fixe reste un témoin séparé.

[RS-06M](rs06m/README.md) conserve les 720 crédits sur les 111 jeux. DICO économise 19 gestes et LP85 en économise 45. Sur les 137 commandes attribuées, 84 sont communes à sept règles et dix ont un témoin à plan fixe. Les 43 retraits locaux restants changent 42 choix distincts qui impliquent tous C13. Les économies de gestes par jeu sont une mesure distincte.

[RS-06N](rs06n/README.md) intervient sur la preuve commune de P05. Sur COMB et TEQU, la retirer du lecteur sélectif change le premier geste proposé après cette observation et coûte respectivement cinq et treize commandes. Le résultat retrouve le gain historique de J. C08, C11, C13, C24 et C25 perdent ensemble leur appui. Le test ne détermine aucune économie individuelle pour ces cinq règles.

[RS-06O](rs06o/README.md) remplace la liste des prérequis de l’essai sélectif par un calcul des implications à partir des faits locaux. Les 84 essais de COMB et TEQU conservent leur trajectoire. Les retraits indépendants de C01, C08 ou C24 coûtent un geste chacun sur deux rangées synthétiques. Ces résultats restent hors des colonnes M.

[RS-06P](rs06p/README.md) applique P01 à de nouveaux essais dans une scène différente. Sur quatre dispositifs de laboratoire, une préférence fondée sur le changement isolé précédent permet de finir dans le budget. Le contrôle à cinq cases dépend de C24. La règle directe trouve le même clic final.

[RS-06Q](rs06q/README.md) étend la dépendance de C08 aux commandes décalées dans une même séquence. Le geste 2 change malgré une image identique. P32 ne trouve aucun bénéfice supplémentaire à une expérience payante dans le cas de deux historiques indiscernables étudié. Ces résultats de laboratoire ne changent pas la matrice M.

[RS-06R](rs06r/README.md) obtient cinq départages par C13 sur MIND. P01 s’applique à des gestes déjà choisis. Les 19 prédictions identiques ne prouvent pas le consensus de C15 sur la commande. Les 93 gestes restent identiques à M.

[RS-06S](rs06s/README.md) partage l’intersection des recommandations de P02 entre deux lecteurs. Sur [09K](rs09k/README.md), l’examen de toutes les recommandations rétablit un geste admissible dans trois cartes construites. Le veto par absence de suite sélectionnable est vérifié sur La Réserve L3. L’utilité causale de C15 sur le catalogue reste à établir.

## Critère de décision pour la suite

À connaissances et budget égaux, la parité suffit pour préférer une explication de portée plus générale. [08W](rs08w/README.md) atteint ce critère sur le trajet final de SS15 L4. La diversité des transferts et la couverture des usages à retirer restent des questions distinctes.

Sur SS13 L5, le dessin change au geste 5. La branche expérimentale continue sur retour positif et suspend la suite sur retour masqué ou contraire. Le témoin direct atteint aussi le crédit en 38 gestes. Sur SS15 L4, la première porte écarte les modèles à un seul contrôle. La seconde laisse 64 explications. Tester le même raisonnement après gel sur un autre jeu est nécessaire pour parler de transfert indépendant. Comparer au témoin direct à connaissances et budget égaux. Préférer le calcul commun à égalité vérifiée.
