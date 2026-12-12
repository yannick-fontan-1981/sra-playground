# Reprendre Inner Voice · IV-08

[Bilan IV-07](iv07/README.md) · [Preuve SS11](iv07/ss11.md) · [Qualification](iv07/verification.md) · [Prompt IV-08](PROMPT-IV-08.md) · [Reprise IV-07 archivée](https://github.com/yannick-fontan-1981/sra-playground/blob/db11dae04ec24b5fb6e4cb117518147ee1603148/docs/diagnostics/inner-voice/REPRISE.md)

Branche docs/inner-voice-20261211 du dépôt yannick-fontan-1981/sra-playground. Bilan poussé 5d2aa547a0d40316c34a95a2eb57b48eeaf77892 suivi de cette reprise. Code du banc qualifié 90e11bc0c7cf4332599f7436567bd5727a81fd85, [run 48995347452](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48995347452). Lecteur dcf577e5355f389d2ba4bc94c18ccc8d602ab72c. Gel initial e74803e5b3e189911ee6250bb0c112c1394cfb9a, supplément 5db16da891f88b8af13520604bd2973fe55b6435. Dernier main contrôlé 405f7fb9a28a0383ff344d6c6210d88adfc98b79. Le spécialiste et les admissions ont changé sur main. Relever à nouveau les deux têtes, comparer et garder les branches séparées. Pas de fusion ni de déploiement IV-07.

## Contrôles depuis la racine

Node 24, npm ci, Python 3, NumPy, Pydantic 2, Playwright, Chromium installé ou variable CHROMIUM_PATH. Le premier script rejoue l'ensemble de la reprise IV-07, continuité SIC incluse sur les lots archivés. Préserver les reçus, aucune option d'écriture. Le script manuel utilise Vite sur une boucle locale. L'export SS04 exige l'archive native dans sic-clarity-lot-1. Le lecteur et les parcours du site sont distincts.

```bash
set -e
D=docs/diagnostics/inner-voice
P=$D/iv07
bash "$P/controls-resume.sh"
node "$P/controls-parent.mjs"
node "$P/controls-native.mjs"
python3 -B "$D/iv06/browser-verify.py" "$P/controls-browser.json"
node "$P/verify-passive.mjs"
python3 -B "$P/native.py"
python3 -B "$P/reserve.py" | diff - "$P/reserve.json"
node "$P/transfer.mjs"
node "$P/compare.mjs"
node "$P/frames.mjs"
python3 -B "$P/reader.py"
python3 -B "$P/manual.py"
```

Pour vérifier les 23 relevés à la source, extraire l'artefact iv07-results 16625119466 puis passer son dossier à compare.mjs. S'il n'est plus disponible, les commandes de rejeu figurent dans [verification.md](iv07/verification.md). Ne pas remplacer les chronométrages d'origine. Les témoins sur Slate et Zephyr sont consommés comme les quatre mondes précédents.

## Première lecture

A53 apprend l'échange avec le motif, A54 consomme la preuve, A59 déplace le motif dans l'axe du contrôle, A62 rouvre le passage et A70 échange les deux acteurs. Sans poursuite de la priorité, A71 annule ce second échange. A78 dépose le motif sur le contrôle avec quatre coins mal prédits. A82 obtient le crédit. Dans le bras perméable, A66 ne transpose pas les deux acteurs à travers le passage fermé et A73 les transpose après ouverture depuis une autre position. Deux modèles rivaux finissent à 88 malgré leurs erreurs. Le résultat principal exige des trajets supplémentaires et un modèle de planification fourni. Aucun transfert autonome démontré.
