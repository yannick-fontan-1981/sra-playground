# HID-02 · Une décision à la fois dans le chat

Pour commencer, dire « Ouvre HID sur CAVA » ou « Reprends HID ». Codex exécute le protocole et insère le plateau dans le fil. Yannick répond en langage courant, sans formulaire. Premier essai sur CAVA, niveau 2, geste 4. Utiliser le même journal en reprenant une séance.

## Conduite de l’échange

1. **Montrer.** Ouvrir une seule décision vérifiée. Afficher le PNG natif agrandi et ses coordonnées, origine en haut à gauche. En mode libre, laisser Yannick parler avant d’afficher le geste. En mode guidé, partir d'une des 50 situations du pilote. On peut aussi suivre chacun des 927 gestes, depuis le premier si demandé.
2. **Distinguer les sources.** Décrire brièvement les éléments visibles. Attribuer à GSA uniquement la commande, les attentes et les raisons effectivement consignées. Une stratégie, une action disponible ou une piste en attente ne suffisent pas à expliquer un choix. Si nécessaire, dire « raison non consignée ». Introduire les interprétations de Codex comme hypothèses. Ne pas lire les résultats, la suite des traces ni les notes de solution pour préparer la question.
3. **Écouter et s’arrêter.** « Est-ce tout ce que tu vois ? Que ferais-tu autrement, et à quoi t’attendrais-tu ? » Une réponse naturelle suffit. Accepter « rien à ajouter », « je ne sais pas », « passe », « montre le geste précédent » et « entoure cette zone ». Une mention ambiguë appelle une clarification courte. Une image intermédiaire ne crée pas une nouvelle décision.
4. **Conserver les mots.** Écrire le message initial à l’identique dans le journal local. Relier, si utile, une région, une décision déjà consultée ou une correction. Une reformulation de Codex reste séparée. Demander confirmation seulement si elle change le sens, l’attente ou le test. Ne jamais attribuer à Yannick une déduction de Codex.
5. **Préparer une épreuve.** Si une attente est exprimée, identifier ce qui devrait être observable et quand. Si un principe est proposé, préciser dans quelles conditions l’appliquer. Proposer un deuxième contexte et un contre-exemple, puis inviter Yannick à en proposer un autre. Conserver séparément les hypothèses rivales et ce qui les départagerait. Les candidats restent pour HID-03. Aucun texte n’agit sur le pilote.
6. **Révéler sur demande.** Enregistrer la réponse ou la demande explicite de passer avant de montrer le retour. Comparer ce qui était attendu à ce que les pixels et la trace permettent de conclure. L’effet d’un autre geste reste inconnu sans rejeu distinct. Répondre « suite » ouvre la décision suivante. Revenir en arrière ne rétablit pas l’ignorance du résultat.

Si le résultat a déjà été discuté ailleurs, consigner cette exposition et exclure la contribution des prévisions aveugles. Le journal mesure seulement l’exposition dans cette séance. CAVA est un contrôle pédagogique connu. Une réponse de l’enseignant n’établit ni une preuve physique ni une généralisation.

## Aide pour Codex

Depuis la racine de la branche, utiliser Node 24. Exécuter la [capture HID-01](README.md) si le dossier temporaire n’existe plus ou s’il manque `verified.json`. Définir `HID_CAPTURE` sur le dossier vérifié et `HID_JOURNAL` sur un fichier JSONL privé hors du dépôt, dans un dossier existant. Un seul processus écrit à la fois. Le journal est déjà au format d’export, sans import des annotations d’AN216b. Garder les fichiers personnels hors de Git.

Le lecteur prend une instruction JSON sur l’entrée standard UTF-8. Pour un PNG, rendre le module `sharp` accessible à Node (disponible dans le runtime Codex via `NODE_PATH`). La sortie SVG fonctionne sans dépendance. Utiliser un nom de fichier distinct pour chaque instant, afin de préserver les images du fil.

```powershell
'{"op":"show","id":"CAVA/2/4"}' | node scripts/hid/chat.mjs ../CAVA-L2-04.png
'{"op":"resume"}' | node scripts/hid/chat.mjs ../reprise.svg
node --test tests/hid/*.test.mjs
```

| Opération | Usage |
| --- | --- |
| `show`, `next`, `previous` | Ouvrir un identifiant ou avancer d’un geste dans le même jeu. Ajouter `"free":true` pour le plateau seul. `read` donne la trace courante. |
| `resume`, `history` | Revoir la décision en cours, ou consulter séparément les contributions liées. Le retour reste masqué à la reprise. |
| `note`, `nothing`, `unsure`, `skip` | Fournir `id` et `text` exact. Ne pas inventer de réponse. Une abstention ne compte pas comme validation. |
| `codex`, `correct`, `agree` | Ajouter une version avec son texte et l’identifiant `parent` de la contribution concernée. Une suggestion autonome de Codex peut rester sans parent. |
| `reveal`, `frame` | Fournir `id`. Pour une image intermédiaire, ajouter `frame` à partir de 1 après révélation. |

Pour souligner une région sur le rendu, passer par exemple `"boxes":[[35,8,40,13]]`. Pour enregistrer une référence, utiliser `"zones":[{"id":"CAVA/2/4","side":"before","box":[35,8,40,13]}]` dans la note. Les coins sont inclus. Un point répète les mêmes coordonnées. Pour deux instants, ajouter `link` avec l’autre identifiant déjà consulté et une zone par instant. Conserver la description originale même si une région reste à préciser.

Le lecteur contrôle l’intégrité des projections locales et la chronologie des réponses. Il n’isole pas les archives d’un opérateur disposant d’un accès au disque. Le retour est inaccessible par la commande de dialogue avant une intervention humaine. Toute consultation d’une décision ultérieure classe les précédentes du même parcours comme déjà exposées.
