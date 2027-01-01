# U851b — La séparation reproduit le témoin

[Protocole](U851-cloisonnement.md) · [Index HK](U850-distillation.md) · [Archive du lecteur seul](evidence/U851b-isolation.json.gz)

Les 40 processus indépendants ont reproduit les 40 trajectoires de U849b et les empreintes des **4 112 décisions ou abstentions**, y compris les prévisions, droits, débits et révisions. Tous les 4 087 gestes ont été rejoués. 24 premiers crédits, 15 jeux terminés et 119 niveaux sur 270. Chaque geste a été engagé avant le retour. Les contrôles supplémentaires d’accès, d’import, de démarrage et d’injection ont réussi. La frontière du lecteur est prête pour la première leçon. Le gain de ce contrôle est nul.

| Mesure | Médiane | P95 | Maximum |
|---|---:|---:|---:|
| Démarrage du processus et chargement en ms | 406,80 | 433,45 | 435,58 |
| Construction du lecteur en ms | 5,31 | 6,30 | 7,20 |
| Jusqu’au choix en ms | 4,15 | 8,37 | 1 437,75 |
| Choix, engagement et retour en ms | 8,08 | 15,57 | 1 437,75 |

Quatre travailleurs concurrents. CPU cumulé des élèves de 104,045 s jusqu’au dernier échange, dont 70,767 s mesurées dans le traitement des messages. Pic par processus de 344 484 Kio. Le temps des messages comprend la copie des preuves et la vérification avant réaction. Le pic de recherche mérite une analyse séparée. Coût logique identique au [bilan de référence](U849-resultats.md). L’isolement concerne le graphe réellement accessible à K. L’examinateur garde les droits de lire les comparaisons de développement hors décision.

## Vérifier

```powershell
node --max-old-space-size=8192 scripts/unified/transmission/audit.mjs
```

Le programme vérifie les archives réparties de U849b et les événements de U851b. La commande de génération est celle de [U851a](U851-cloisonnement.md), dans une copie propre de `9a7ed7847e9fcf9556a64385e0e9ce818ecc447f`. Empreinte du bilan `bb7786e7c6c4b9bc395d153f6479e07d6425a71aa136af76176a946b1aa1bd06`.
