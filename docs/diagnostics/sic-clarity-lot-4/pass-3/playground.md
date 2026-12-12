# Repères de lecture dans Playground

Ouvrir **Resolution Summary → Full timeline** sur la source de chaque jeu. Depuis le début de L1, choisir l’action globale A puis vérifier son niveau L et son rang local. Les trois caractères se lisent dans l’ordre **Why, Check, Observed**. B signifie blanc et O orange avec « Prewritten explanation ». Écran reprend les champs effectivement rendus dans Chromium. Revue décrit la décision proposée sur la même action. Le code de couleur de l’écran peut changer lors de la qualification commune.

[Comparer les textes anglais](examples.md) · [Justification des décisions](review.md) · [Résultats du navigateur](viewer.json)

Les huit sauts contrôlés mènent aux preuves antérieures. Dans GRIL, partir de L6 A40/1, A41/2, A42/3 vers L5 A29/3, A32/6, A35/9 puis de L6 A72/33 vers A61/22. Dans PIPE, partir de L5 A49/8, A50/9, A51/10 vers A42/1 et de L6 A84/24 vers A61/1. Le témoin SK48 L2 A52/33 est exclu du tableau.

## GRIL

[Source 59a57c18](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633819752/job/149465005391) · [Matrice](GRIL.json.gz)

| Niveau | A globale | Locale | Écran | Revue | Observations préalables citées¹ |
|---|---:|---:|:---:|:---:|---|
| L1 | A2 | 2 | OOO | BBO | A1 |
| L2 | A7 | 2 | OOO | BBO | A6, A1, A3, A4, A5 |
| L3 | A12 | 2 | OOO | BBO | A11, A5, A6, A9, A10 |
| L3 | A18 | 8 | OOO | BOO | A17, A13, A14, A15, A16 |
| L4 | A20 | 2 | OOO | BBO | A19, A11, A16, A17, A18 |
| L4 | A26 | 8 | OOO | BOO | A25, A21, A22, A23, A24 |
| L5 | A28 | 2 | OOO | BBO | A27, A19, A24, A25, A26 |
| L5 | A29 | 3 | OOO | OBB | A28, A24, A25, A26, A27 |
| L5 | A32 | 6 | OOO | OBB | A31, A27, A28, A29, A30 |
| L5 | A34 | 8 | OOO | BBO | A33, A29, A30, A31, A32 |
| L5 | A35 | 9 | OOO | OBB | A34, A30, A31, A32, A33 |
| L5 | A37 | 11 | OOO | BBO | A36, A32, A33, A34, A35 |
| L5 | A39 | 13 | OOO | BOO | A38, A34, A35, A36, A37 |
| L6 | A40 | 1 | OOO | BBB | A39, A28, A29 |
| L6 | A41 | 2 | OOO | BBB | A40, A31, A32 |
| L6 | A42 | 3 | OOO | BBB | A41, A34, A35 |
| L6 | A43 | 4 | OOO | BBB | A42 |
| L6 | A47 | 8 | OOO | OBO | A46, A43, A44, A45 |
| L6 | A57 | 18 | OOO | BBB | A56, A50, A51, A52, A53, A54, A55 |
| L6 | A58 | 19 | OOO | BBB | A57, A51, A52, A53, A54, A55, A56 |
| L6 | A60 | 21 | OOO | BBB | A59, A53, A54, A55, A56, A57, A58 |
| L6 | A61 | 22 | OOO | BBB | A60, A54, A55, A56, A57, A58, A59 |
| L6 | A63 | 24 | OOO | BBB | A62, A56, A57, A58, A59, A60, A61 |
| L6 | A64 | 25 | OOO | BBB | A63, A57, A58, A59, A60, A61, A62 |
| L6 | A65 | 26 | OOO | BBB | A64, A58, A59, A60, A61, A62, A63 |
| L6 | A72 | 33 | OOO | BBB | A71, A65, A66, A67, A68, A69, A70, A60, A61 |
| L6 | A74 | 35 | OOO | BBO | A73, A67, A68, A69, A70, A71, A72, A46, A47 |

## GARE

[Source 59a57c18](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633819752/job/149465005431) · [Matrice](GARE.json.gz)

| Niveau | A globale | Locale | Écran | Revue | Observations préalables citées¹ |
|---|---:|---:|:---:|:---:|---|
| L1 | A1 | 1 | OOO | BOO | Initiale |
| L1 | A2 | 2 | OOO | BOO | A1 |
| L1 | A3 | 3 | OOO | OBO | A2 |
| L1 | A4 | 4 | OOO | OBO | A3, A2, A1 |
| L1 | A5 | 5 | OOO | OBO | A4, A2, A3 |
| L1 | A6 | 6 | OOO | BBO | A5, A2, A3 |
| L1 | A7 | 7 | OOO | OBB | A6, A2, A3, A1, A4 |
| L2 | A8 | 1 | OOO | BOO | A7 |
| L2 | A9 | 2 | OOO | BOO | A8 |
| L2 | A10 | 3 | OOO | OBO | A9 |
| L2 | A11 | 4 | OOO | BOO | A10 |
| L2 | A12 | 5 | OOO | OBO | A11, A8 |
| L2 | A13 | 6 | OOO | BBO | A12, A8, A11 |
| L2 | A14 | 7 | OOO | OBO | A13, A8, A9, A10 |
| L2 | A15 | 8 | OOO | BBO | A14, A13, A8, A12, A11 |
| L2 | A16 | 9 | OOO | OBB | A15, A13, A8, A9, A14, A10 |
| L5 | A39 | 5 | OOO | BBB | A38, A34, A35, A36, A37 |
| L5 | A40 | 6 | OOO | BBB | A39, A35, A36, A37, A38 |
| L5 | A41 | 7 | OOO | BBB | A40, A36, A37, A38, A39 |
| L5 | A42 | 8 | OOO | BOB | A41, A37, A38, A39, A40 |
| L5 | A43 | 9 | OOO | BBB | A42, A38, A39, A40, A41 |
| L5 | A44 | 10 | OOO | BBB | A43, A39, A40, A41, A42 |
| L5 | A45 | 11 | OOO | OBB | A44, A40, A41, A42, A43 |
| L5 | A46 | 12 | OOO | BBB | A45, A41, A42, A43, A44 |
| L5 | A47 | 13 | OOO | BBB | A46, A42, A43, A44, A45 |
| L5 | A48 | 14 | OOO | BBB | A47, A43, A44, A45, A46 |
| L5 | A49 | 15 | OOO | BBB | A48, A44, A45, A46, A47 |
| L5 | A50 | 16 | OOO | BOB | A49, A45, A46, A47, A48 |
| L6 | A52 | 2 | OOO | OBB | A51, A48, A49, A50 |
| L6 | A53 | 3 | OOO | OOB | A52, A49, A50, A51 |
| L6 | A54 | 4 | OOO | BBB | A53, A49, A50, A51, A52 |

## PIPE

[Source 59a57c18](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633819752/job/149465005391) · [Matrice](PIPE.json.gz)

| Niveau | A globale | Locale | Écran | Revue | Observations préalables citées¹ |
|---|---:|---:|:---:|:---:|---|
| L3 | A13 | 1 | OOO | OOO | A12 |
| L3 | A14 | 2 | BBO | BBB | A13 |
| L3 | A15 | 3 | OOO | BBB | A14 |
| L5 | A42 | 1 | BBO | BBB | A41 |
| L5 | A49 | 8 | OOO | BBB | A48, A44, A45, A46, A47, A42 |
| L5 | A50 | 9 | OOO | BBB | A48, A44, A45, A46, A47, A42 |
| L5 | A51 | 10 | OOO | BBB | A48, A44, A45, A46, A47, A42 |
| L5 | A52 | 11 | OOO | BBB | A51, A47, A48, A49, A50, A42 |
| L6 | A61 | 1 | BBO | BBB | A60 |
| L6 | A84 | 24 | OOO | BBB | A83, A79, A80, A81, A82, A61 |

## AS66

[Source 59a57c18](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633819752/job/149465005404) · [Matrice](AS66.json.gz)

| Niveau | A globale | Locale | Écran | Revue | Observations préalables citées¹ |
|---|---:|---:|:---:|:---:|---|
| L6 | A91 | 12 | OOO | OBB | A90, A84, A85, A86, A87, A88, A89 |
| L6 | A95 | 16 | OOO | OBB | A94, A92, A87, A93 |
| L6 | A99 | 20 | OOO | OBB | A98, A95, A87, A96, A97 |
| L6 | A103 | 24 | OOO | OBB | A102, A87, A95, A99, A100, A101 |
| L6 | A110 | 31 | OOO | OBB | A109, A99, A103, A104, A105, A106, A107 |
| L7 | A126 | 10 | OOO | OOB | A125 |
| L7 | A127 | 11 | OOO | BBB | A126, A119, A120, A121, A122, A123, A124 |
| L9 | A147 | 1 | OOO | OBO | A146 |
| L9 | A153 | 7 | OOO | BBO | A152, A147, A148, A149, A150, A151 |
| L9 | A157 | 11 | OOO | BBO | A156, A151, A152, A153, A154, A155 |
| L9 | A160 | 14 | OOO | OBO | A159, A154, A155, A156, A157, A158 |
| L9 | A161 | 15 | OOO | BBO | A160, A155, A156, A157, A158, A159 |

## CN04

[Source 4767bfb8](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634209862/job/149466680716) · [Matrice](CN04.json.gz)

| Niveau | A globale | Locale | Écran | Revue | Observations préalables citées¹ |
|---|---:|---:|:---:|:---:|---|
| L3 | A92 | 31 | BBO | BBB | A91, A88, A89, A90 |
| L3 | A93 | 32 | BBO | BBB | A92, A89, A90, A91 |
| L5 | A137 | 1 | BBO | BBB | A136, A133, A134, A135 |
| L5 | A138 | 2 | BBO | BBB | A137, A133, A134, A135 |
| L5 | A139 | 3 | BBO | BBB | A138, A134, A135, A137 |
| L5 | A140 | 4 | BBO | BBB | A139, A135, A137, A138 |
| L5 | A153 | 17 | BBO | BBB | A152, A149, A150, A151 |
| L5 | A168 | 32 | OBO | OBB | A167, A164, A165, A166, A153 |
| L5 | A169 | 33 | OBO | OBB | A168, A165, A166, A167, A153 |
| L5 | A170 | 34 | OBO | OBB | A169, A166, A167, A168, A153 |
| L6 | A202 | 11 | BBO | BBB | A201, A194, A195, A196 |
| L6 | A203 | 12 | BBO | BBB | A202, A195, A196, A201 |
| L6 | A204 | 13 | BBO | BBB | A203, A196, A201, A202 |
| L6 | A205 | 14 | BBO | BBB | A204, A201, A202, A203 |
| L6 | A206 | 15 | BBO | BBB | A205, A202, A203, A204 |
| L6 | A209 | 18 | BBO | BBB | A208, A205, A206, A207 |
| L6 | A210 | 19 | BBO | BBB | A209, A206, A207, A208 |
| L6 | A211 | 20 | BBO | BBB | A210, A207, A208, A209 |

## CRAF

[Source 4767bfb8](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634209862/job/149466680842) · [Matrice](CRAF.json.gz)

| Niveau | A globale | Locale | Écran | Revue | Observations préalables citées¹ |
|---|---:|---:|:---:|:---:|---|
| L1 | A1 | 1 | OOO | BBB | Initiale |
| L1 | A2 | 2 | OOO | BBB | A1 |
| L1 | A5 | 5 | BBO | BBO | A4, A1, A2, A3 |
| L1 | A7 | 7 | BBO | BBB | A6, A2, A3, A4, A5 |
| L1 | A9 | 9 | BBO | BBB | A8, A4, A5, A6, A7 |
| L2 | A11 | 2 | BBO | BBB | A10, A3, A6, A8, A2, A4, A5, A7, A9 |
| L2 | A13 | 4 | BBO | BBB | A12, A10, A11, A3, A6, A8, A2, A4, A5, A7, A9 |
| L3 | A22 | 2 | BBO | BBB | A21, A3, A6, A8, A2, A4, A5, A7, A9 |
| L3 | A32 | 12 | BBO | BBB | A31, A27, A28, A29, A30, A3, A6, A8, A2, A4, A5, A7, A9 |
| L3 | A34 | 14 | BBO | BBB | A33, A29, A30, A31, A32, A3, A6, A8, A2, A4, A5, A7, A9 |
| L4 | A38 | 2 | BBO | BBB | A37, A3, A6, A8, A2, A4, A5, A7, A9 |
| L4 | A40 | 4 | BBO | BBB | A39, A37, A38, A3, A6, A8, A2, A4, A5, A7, A9 |
| L4 | A48 | 12 | BBO | BBB | A47, A43, A44, A45, A46, A3, A6, A8, A2, A4, A5, A7, A9 |
| L5 | A57 | 2 | BBO | BBB | A56, A3, A6, A8, A2, A4, A5, A7, A9 |
| L5 | A67 | 12 | BBO | BBB | A66, A62, A63, A64, A65, A3, A6, A8, A2, A4, A5, A7, A9 |
| L6 | A81 | 2 | BBO | BBB | A80, A3, A6, A8, A2, A4, A5, A7, A9 |
| L6 | A86 | 7 | BBO | BBB | A85, A81, A82, A83, A84, A3, A6, A8, A2, A4, A5, A7, A9 |
| L6 | A91 | 12 | BBO | BBB | A90, A86, A87, A88, A89, A3, A6, A8, A2, A4, A5, A7, A9 |
| L6 | A94 | 15 | BBO | BBB | A93, A89, A90, A91, A92, A3, A6, A8, A2, A4, A5, A7, A9 |
| L6 | A99 | 20 | BBO | BBB | A98, A94, A95, A96, A97, A3, A6, A8, A2, A4, A5, A7, A9 |
| L6 | A104 | 25 | BBO | BBB | A103, A99, A100, A101, A102, A3, A6, A8, A2, A4, A5, A7, A9 |
| L6 | A106 | 27 | BBO | BBB | A105, A101, A102, A103, A104, A3, A6, A8, A2, A4, A5, A7, A9 |

## FOGW

[Source 4767bfb8](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634209862/job/149466680842) · [Matrice](FOGW.json.gz)

| Niveau | A globale | Locale | Écran | Revue | Observations préalables citées¹ |
|---|---:|---:|:---:|:---:|---|
| L5 | A73 | 1 | OOO | BBB | A72, A68, A69, A70, A71 |
| L5 | A86 | 14 | OOO | BBO | A85, A80, A81, A82, A83, A84 |
| L5 | A93 | 21 | OOO | BBB | A92, A87, A88, A89, A90, A91 |
| L6 | A135 | 25 | OOO | BBB | A134, A129, A130, A131, A132, A133 |
| L6 | A136 | 26 | OOO | BBB | A135, A130, A131, A132, A133, A134 |
| L6 | A137 | 27 | OOO | BBB | A136, A131, A132, A133, A134, A135 |
| L6 | A138 | 28 | OOO | BBB | A137, A132, A133, A134, A135, A136, A110 |
| L6 | A156 | 46 | OOO | BBB | A155, A150, A151, A152, A153, A154, A137 |

## GABA

[Source 59a57c18](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633819752/job/149465005431) · [Matrice](GABA.json.gz)

| Niveau | A globale | Locale | Écran | Revue | Observations préalables citées¹ |
|---|---:|---:|:---:|:---:|---|
| L1 | A1 | 1 | OBO | OBB | Initiale |
| L1 | A2 | 2 | OBO | OBB | A1 |
| L1 | A3 | 3 | OBO | OBB | A2, A1 |
| L1 | A4 | 4 | OBO | OBB | A2, A1 |
| L1 | A5 | 5 | OBO | OBB | A2, A1 |
| L1 | A6 | 6 | OBO | OBB | A2, A1 |
| L1 | A7 | 7 | OBO | OBB | A2, A1 |
| L1 | A8 | 8 | OBO | OBB | A2, A1 |
| L1 | A9 | 9 | BBO | BBB | A8, A3, A4, A5, A6, A7 |
| L1 | A10 | 10 | OBO | OBB | A9, A4, A5, A6, A7, A8, A1, A2 |
| L1 | A11 | 11 | OBO | OBB | A9, A4, A5, A6, A7, A8, A1, A2 |
| L1 | A25 | 25 | BBO | BBB | A14, A9, A10, A11, A12, A13, A1, A2 |
| L2 | A64 | 17 | BBO | BBB | A63, A58, A59, A60, A61, A62, A13, A14 |
| L3 | A104 | 20 | OBO | OBB | A100, A95, A96, A97, A98, A99, A1, A2 |
| L3 | A137 | 53 | BBO | BBB | A132, A127, A128, A129, A130, A131, A1, A2 |
| L4 | A215 | 64 | BBO | BBB | A199, A194, A195, A196, A197, A198, A1, A2 |
| L5 | A254 | 15 | BBO | BBB | A239, A235, A236, A237, A238, A1, A2 |
| L5 | A281 | 42 | BBO | BBB | A271, A266, A267, A268, A269, A270, A8, A9 |
| L5 | A336 | 97 | OBO | OBB | A335, A330, A331, A332, A333, A334, A1, A2 |
| L6 | A356 | 11 | OBO | OBB | A347, A341, A342, A343, A344, A345, Initiale, A1 |
| L6 | A357 | 12 | BBO | BBB | A356, A351, A352, A353, A354, A355, A1, A2 |
| L6 | A358 | 13 | OBO | OBB | A356, A351, A352, A353, A354, A355, A1, A2 |
| L6 | A381 | 36 | BBO | BBB | A372, A367, A368, A369, A370, A371, A13, A14 |
| L6 | A400 | 55 | BBO | BBB | A388, A383, A384, A385, A386, A387, A1, A2 |
| L6 | A439 | 94 | OBO | OBB | A436, A431, A432, A433, A434, A435, A1, A2 |

## HANO

[Source 4767bfb8](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634209862/job/149466680797) · [Matrice](HANO.json.gz)

| Niveau | A globale | Locale | Écran | Revue | Observations préalables citées¹ |
|---|---:|---:|:---:|:---:|---|
| L1 | A1 | 1 | OOO | BBB | Initiale |
| L1 | A2 | 2 | OOO | BBB | Initiale |
| L1 | A6 | 6 | OOO | BBB | A4 |
| L2 | A8 | 2 | OOO | BBB | A6 |
| L2 | A13 | 7 | OOO | BBB | A12 |
| L2 | A14 | 8 | OOO | BBB | A12 |
| L2 | A15 | 9 | OOO | BBB | A14 |
| L2 | A16 | 10 | OOO | BBB | A14 |
| L3 | A17 | 1 | OOO | BBB | A16 |
| L4 | A37 | 7 | OOO | BBB | A36 |
| L4 | A38 | 8 | OOO | BBB | A36 |
| L4 | A39 | 9 | OOO | BBB | A38 |
| L4 | A40 | 10 | OOO | BBB | A38 |
| L4 | A41 | 11 | OOO | BBB | A40 |
| L4 | A42 | 12 | OOO | BBB | A40 |
| L4 | A44 | 14 | OOO | BBB | A42 |
| L4 | A52 | 22 | OOO | BBB | A50 |
| L4 | A60 | 30 | OOO | BBB | A58 |

## HPDL

[Source 4767bfb8](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634209862/job/149466680842) · [Matrice](HPDL.json.gz)

| Niveau | A globale | Locale | Écran | Revue | Observations préalables citées¹ |
|---|---:|---:|:---:|:---:|---|
| L1 | A1 | 1 | OOO | BBB | Initiale |
| L3 | A10 | 1 | OOO | BBB | A9 |
| L5 | A24 | 1 | OOO | BBB | A23 |
| L5 | A25 | 2 | OOO | BBB | A24 |
| L5 | A26 | 3 | OOO | BBB | A25, A24 |
| L5 | A32 | 9 | OOO | BBB | A31, A27, A28, A29, A30 |
| L5 | A33 | 10 | OOO | BBB | A32, A28, A29, A30, A31 |
| L6 | A35 | 1 | OOO | BBB | A34 |
| L6 | A36 | 2 | OOO | BBB | A35 |
| L6 | A44 | 10 | OOO | BBB | A43, A39, A40, A41, A42 |
| L6 | A45 | 11 | OOO | BBB | A44, A40, A41, A42, A43 |
| L6 | A48 | 14 | OOO | BBB | A47, A43, A44, A45, A46 |
| L6 | A49 | 15 | OOO | BBB | A48, A44, A45, A46, A47 |
| L6 | A54 | 20 | BBO | BBO | A53, A49, A50, A51, A52 |

## LS19

[Source 59a57c18](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633819752/job/149465005404) · [Matrice](LS19.json.gz)

| Niveau | A globale | Locale | Écran | Revue | Observations préalables citées¹ |
|---|---:|---:|:---:|:---:|---|
| L3 | A66 | 30 | OOO | OBB | A65, A60, A61, A62, A63, A64 |
| L3 | A71 | 35 | OOO | OBB | A65, A60, A61, A62, A63, A64 |
| L6 | A174 | 1 | OOO | OOB | A173 |
| L6 | A175 | 2 | OOO | OBB | A174, A173 |
| L6 | A204 | 31 | OOO | BBB | A203, A198, A199, A200, A201, A202 |
| L7 | A225 | 5 | OOO | BBB | A224, A220, A221, A222, A223 |
| L7 | A227 | 7 | OOO | BBB | A226, A221, A222, A223, A224, A225 |
| L8 | A317 | 39 | OOO | OBB | A316, A309, A310, A311, A312, A313, A314, A315 |
| L8 | A320 | 42 | OOO | OOO | A319, A312, A313, A314, A315, A316, A317, A318, A278 |

## MIND

[Source 4767bfb8](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634209862/job/149466680797) · [Matrice](MIND.json.gz)

| Niveau | A globale | Locale | Écran | Revue | Observations préalables citées¹ |
|---|---:|---:|:---:|:---:|---|
| L1 | A1 | 1 | OOO | BBB | Initiale |
| L1 | A4 | 4 | BBO | BBB | A3, A1, A2 |
| L1 | A5 | 5 | OOO | BBB | A4, A1, A2, A3 |
| L1 | A8 | 8 | OOO | BBB | A7, A2, A3, A4, A5, A6 |
| L2 | A9 | 1 | OOO | BBB | A8, A4, A5, A6, A7 |
| L2 | A10 | 2 | OOO | BBB | A9, A4, A5, A6, A7, A8 |
| L2 | A11 | 3 | OOO | BBB | A10, A5, A6, A7, A8, A9 |
| L2 | A12 | 4 | OOO | BBB | A11, A6, A7, A8, A9, A10 |
| L2 | A13 | 5 | OOO | BBB | A12, A7, A8, A9, A10, A11 |
| L4 | A32 | 1 | OOO | BBB | A31, A27, A28, A29, A30 |
| L4 | A33 | 2 | OOO | BBB | A32, A27, A28, A29, A30, A31 |
| L4 | A34 | 3 | OOO | BBB | A33, A28, A29, A30, A31, A32 |
| L4 | A35 | 4 | OOO | BBB | A34, A29, A30, A31, A32, A33 |
| L4 | A36 | 5 | OOO | BBB | A35, A30, A31, A32, A33, A34 |
| L4 | A37 | 6 | OOO | BBB | A36, A31, A32, A33, A34, A35 |
| L6 | A72 | 3 | OOO | BBB | A71, A66, A67, A68, A69, A70 |
| L6 | A75 | 6 | OOO | BBB | A74, A69, A70, A71, A72, A73, A68 |
| L6 | A81 | 12 | OOO | BBB | A80, A75, A76, A77, A78, A79, A74 |
| L6 | A87 | 18 | OOO | BBB | A86, A81, A82, A83, A84, A85, A80 |
| L6 | A93 | 24 | OOO | BBB | A92, A87, A88, A89, A90, A91, A86 |

## PORT

[Source 4767bfb8](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634209862/job/149466680704) · [Matrice](PORT.json.gz)

| Niveau | A globale | Locale | Écran | Revue | Observations préalables citées¹ |
|---|---:|---:|:---:|:---:|---|
| L2 | A26 | 10 | BBO | BBB | A25, A20, A21, A22, A23, A24 |
| L2 | A27 | 11 | BBO | BBB | A26, A21, A22, A23, A24, A25 |
| L4 | A61 | 1 | OOO | BBO | A60, A48, A49 |
| L4 | A62 | 2 | OOO | BBO | A61, A54, A55 |
| L4 | A67 | 7 | BBO | BBB | A66, A54, A58, A63, A64, A65 |
| L4 | A68 | 8 | BBO | BBB | A67, A58, A63, A64, A65, A66 |
| L4 | A71 | 11 | BBO | BBB | A70, A65, A66, A67, A68, A69 |
| L6 | A101 | 3 | BBO | BBB | A100, A98, A85, A87, A91 |
| L6 | A102 | 4 | BBO | BBB | A100, A98, A85, A87, A91 |
| L6 | A103 | 5 | BBO | BBB | A100, A98, A85, A87, A91 |
| L6 | A104 | 6 | BBO | BBB | A103, A85, A87, A91, A101, A102 |
| L6 | A105 | 7 | BBO | BBB | A104, A87, A91, A101, A102, A103 |
| L6 | A107 | 9 | BBO | BBB | A106, A101, A102, A103, A104, A105 |
| L6 | A116 | 18 | BBO | BBB | A113, A108, A109, A110, A111, A112 |

## S5I5

[Source e80fcf39](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48641289155/job/149491325906) · [Matrice](S5I5.json.gz)

| Niveau | A globale | Locale | Écran | Revue | Observations préalables citées¹ |
|---|---:|---:|:---:|:---:|---|
| L2 | A17 | 4 | BBO | BBB | A16, A15 |
| L2 | A26 | 13 | OOO | BBO | A25, A15, A16, A18, A19, A21, A22, A24 |
| L2 | A42 | 29 | OOO | BBO | A41, A15, A16, A18, A19, A21, A22, A24, A25 |
| L3 | A69 | 18 | OOO | BBB | A68, A15, A16, A18, A19, A21, A22, A24, A25, A51, A64, A65, A66, A67 |
| L4 | A108 | 20 | BBO | BBB | A107, A19, A21, A22, A24, A25, A51, A88, A103, A104, A105, A106 |
| L5 | A145 | 27 | OOO | BBB | A144, A21, A22, A24, A25, A51, A88, A118, A140, A141, A142, A143 |
| L6 | A160 | 14 | OOO | BBB | A147, A22, A24, A25, A51, A88, A118, A146 |
| L7 | A173 | 2 | BBO | BBB | A172, A24, A25, A51, A88, A118, A146, A171 |
| L7 | A194 | 23 | OOO | BBB | A189, A24, A25, A51, A88, A118, A146, A171, A181, A182, A183, A184, A185, A186, A187, A188, A173 |
| L7 | A195 | 24 | OOO | BBB | A189, A24, A25, A51, A88, A118, A146, A171, A181, A182, A183, A184, A185, A186, A187, A188, A173 |
| L7 | A196 | 25 | BBO | BBB | A189, A24, A25, A51, A88, A118, A146, A171, A181, A182, A183, A184, A185, A186, A187, A188 |
| L7 | A202 | 31 | OOO | BBB | A189, A24, A25, A51, A88, A118, A146, A171, A181, A182, A183, A184, A185, A186, A187, A188 |
| L7 | A214 | 43 | OOO | BBB | A205, A24, A25, A51, A88, A118, A146, A171, A197, A198, A199, A200, A201, A202, A203, A204, A173 |
| L7 | A216 | 45 | OOO | BBB | A205, A24, A25, A51, A88, A118, A146, A171, A197, A198, A199, A200, A201, A202, A203, A204 |
| L8 | A218 | 2 | BBO | BBB | A217, A25, A51, A88, A118, A146, A171, A216 |
| L8 | A219 | 3 | BBO | BBB | A218, A25, A51, A88, A118, A146, A171, A216, A217 |

## SC25

[Source 4767bfb8](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634209862/job/149466680716) · [Matrice](SC25.json.gz)

| Niveau | A globale | Locale | Écran | Revue | Observations préalables citées¹ |
|---|---:|---:|:---:|:---:|---|
| L5 | A64 | 3 | BBO | BBB | A63, A33, A34, A18, A19, A20, A55, A56, A57, A58, A59, A60, A62 |
| L5 | A65 | 4 | BBO | BBB | A64, A34, A18, A19, A20, A55, A56, A57, A58, A59, A60, A62, A63 |
| L5 | A71 | 10 | BBO | BBB | A70, A57, A58, A59, A60, A62, A63, A64, A65, A66, A67, A68, A69 |
| L5 | A72 | 11 | BBO | BBB | A71, A58, A59, A60, A62, A63, A64, A65, A66, A67, A68, A69, A70 |
| L5 | A73 | 12 | BBO | BBB | A72, A59, A60, A62, A63, A64, A65, A66, A67, A68, A69, A70, A71 |
| L5 | A74 | 13 | BBO | BBB | A73, A60, A62, A63, A64, A65, A66, A67, A68, A69, A70, A71, A72 |
| L5 | A75 | 14 | BBO | BBB | A74, A62, A63, A64, A65, A66, A67, A68, A69, A70, A71, A72, A73 |
| L5 | A76 | 15 | BBO | BBB | A75, A63, A64, A65, A66, A67, A68, A69, A70, A71, A72, A73, A74 |
| L5 | A77 | 16 | BBO | BBB | A76, A64, A65, A66, A67, A68, A69, A70, A71, A72, A73, A74, A75 |
| L5 | A96 | 35 | BBO | BBB | A95, A83, A84, A85, A86, A87, A88, A89, A90, A91, A92, A93, A94, A81 |
| L6 | A122 | 16 | BBO | BBB | A121, A109, A110, A111, A112, A113, A114, A115, A116, A117, A118, A119, A120 |
| L6 | A139 | 33 | BBO | BBB | A138, A126, A127, A128, A129, A130, A131, A132, A133, A134, A135, A136, A137, A122 |
| L6 | A152 | 46 | OOO | OBO | A151 |
| L6 | A153 | 47 | OOO | OBO | A152, A105, A106 |

## SERI

[Source 59a57c18](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633819752/job/149465005391) · [Matrice](SERI.json.gz)

| Niveau | A globale | Locale | Écran | Revue | Observations préalables citées¹ |
|---|---:|---:|:---:|:---:|---|
| L5 | A18 | 2 | OOO | BBB | A17 |
| L6 | A29 | 9 | OOO | BBB | A28 |
| L6 | A54 | 34 | OBO | OBO | A53 |

## SKBN

[Source 59a57c18](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633819752/job/149465005457) · [Matrice](SKBN.json.gz)

| Niveau | A globale | Locale | Écran | Revue | Observations préalables citées¹ |
|---|---:|---:|:---:|:---:|---|
| L2 | A23 | 1 | OOO | BBB | A22 |
| L2 | A24 | 2 | OOO | BBB | A23 |
| L2 | A25 | 3 | OOO | BBB | A23 |
| L2 | A26 | 4 | OOO | BBB | A23 |
| L2 | A27 | 5 | OOO | BBB | A23 |
| L2 | A28 | 6 | OOO | BBB | A23 |
| L2 | A32 | 10 | OOO | BBO | A23 |
| L5 | A89 | 20 | OOO | BBB | A88, A87, A70, A72, A71, A79, A77 |
| L5 | A90 | 21 | OOO | BBO | A89, A88, A70, A72, A71, A79, A77 |

## SS02

[Source 59a57c18](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48633819752/job/149465005406) · [Matrice](SS02.json.gz)

| Niveau | A globale | Locale | Écran | Revue | Observations préalables citées¹ |
|---|---:|---:|:---:|:---:|---|
| L5 | A226 | 40 | OOO | BBB | A223, A186, A10, A39, A1, A3, A2, A4, A11, A13, A33 |
| L5 | A227 | 41 | OOO | BBB | A226, A186, A10, A39, A1, A3, A2, A4, A11, A13, A33 |
| L5 | A242 | 56 | OOO | BBO | A226, A186, A10, A39, A1, A3, A2, A4, A11, A13, A33 |
| L5 | A243 | 57 | OOO | BBO | A242, A186, A10, A39, A1, A3, A2, A4, A11, A13, A33 |
| L5 | A252 | 66 | OOO | OBB | A242, A186, A10, A39, A1, A3, A2, A4, A11, A13, A33 |
| L8 | A525 | 63 | OOO | BBB | A521, A462, A10, A39, A1, A3, A2, A4, A11, A13, A33 |
| L8 | A526 | 64 | OOO | OBB | A525, A462, A10, A39, A1, A3, A2, A4, A11, A13, A33 |

## TICT

[Source 4767bfb8](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634209862/job/149466680704) · [Matrice](TICT.json.gz)

| Niveau | A globale | Locale | Écran | Revue | Observations préalables citées¹ |
|---|---:|---:|:---:|:---:|---|
| L3 | A19 | 4 | BBO | BBB | A18, A15, A16, A17 |
| L4 | A23 | 1 | OOO | BOO | A22, A18, A19 |
| L4 | A24 | 2 | OOO | BOO | A23, A18, A19 |
| L4 | A25 | 3 | OOO | BOO | A24, A18, A19 |
| L4 | A26 | 4 | OOO | BOO | A25, A18, A19 |
| L5 | A34 | 2 | BBO | BBB | A33, A32, A29, A30, A31 |
| L5 | A40 | 8 | BBO | BBB | A39, A32, A35, A36, A37, A38 |
| L6 | A48 | 4 | BBO | BBB | A47, A44, A45, A46 |
| L6 | A49 | 5 | BBO | BBB | A48, A44, A45, A46, A47 |
| L6 | A58 | 14 | OBO | OBB | A57, A44, A53, A54, A55, A56 |

## WA30

[Source 097824bf](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48636337796/job/149476376356) · [Matrice](WA30.json.gz)

| Niveau | A globale | Locale | Écran | Revue | Observations préalables citées¹ |
|---|---:|---:|:---:|:---:|---|
| L2 | A71 | 45 | OOO | OOO | A70 |
| L2 | A72 | 46 | OOO | OOO | A71 |
| L2 | A73 | 47 | OOO | OOO | A72 |
| L2 | A81 | 55 | OBO | OBO | A80, A65, A66, A67, A68, A69, A70, A33, A32, A49, A50, A51 |
| L7 | A379 | 9 | BBO | BBO | A378, A373, A374, A375, A376, A377, A33, A338, A32, A326, A327, A347, A348, A349 |
| L7 | A380 | 10 | BBO | BBB | A379, A374, A375, A376, A377, A378, A33, A338, A32, A326, A327, A347, A348, A349 |
| L7 | A381 | 11 | BBO | BBO | A380, A375, A376, A377, A378, A379, A33, A338, A32, A326, A327, A347, A348, A349 |
| L7 | A403 | 33 | BBO | OBB | A402, A397, A398, A399, A400, A401, A33, A381, A387, A32, A326, A327, A392, A393, A394 |
| L8 | A451 | 39 | BBO | BBB | A450, A445, A446, A447, A448, A449, A33, A381, A32, A326, A327, A392, A393, A394 |
| L8 | A452 | 40 | BBO | BBB | A451, A446, A447, A448, A449, A450, A33, A381, A32, A326, A327, A392, A393, A394 |
| L8 | A487 | 75 | OBO | OBB | A486, A481, A482, A483, A484, A485, A33, A381, A32, A326, A327, A392, A393, A394 |
| L8 | A512 | 100 | BBO | BBB | A510, A505, A506, A507, A508, A509, A33, A381, A32, A326, A327, A392, A393, A394 |
| L8 | A513 | 101 | BBO | BBB | A512, A507, A508, A509, A510, A511, A33, A381, A32, A326, A327 |
| L9 | A557 | 10 | BBO | BBB | A556, A551, A552, A553, A554, A555, A33, A381, A32, A326, A327, A509, A510, A511 |
| L9 | A558 | 11 | BBO | BBB | A557, A552, A553, A554, A555, A556, A33, A381, A32, A326, A327, A509, A510, A511 |
| L9 | A559 | 12 | BBO | BBB | A558, A553, A554, A555, A556, A557, A33, A381, A32, A326, A327, A509, A510, A511 |
| L9 | A612 | 65 | OOO | OOB | A610, A605, A606, A607, A608, A609, A33, A596, A32, A326, A327 |
| L9 | A613 | 66 | OOO | OOO | A610, A605, A606, A607, A608, A609, A33, A596, A32, A326, A327 |

## ZIPP

[Source 4767bfb8](https://github.com/yannick-fontan-1981/sra-playground/actions/runs/48634209862/job/149466680704) · [Matrice](ZIPP.json.gz)

| Niveau | A globale | Locale | Écran | Revue | Observations préalables citées¹ |
|---|---:|---:|:---:|:---:|---|
| L1 | A1 | 1 | BBO | BBB | Initiale |
| L3 | A24 | 1 | OOO | BOO | A23, A8, A9 |
| L5 | A69 | 16 | BBO | BBB | A55, A54 |
| L6 | A83 | 6 | BBO | BBB | A79, A78 |
| L6 | A101 | 24 | BBO | BBB | A95, A92, A93, A94 |

¹ Un numéro dans la dernière colonne repère le retour disponible après cette action. Le choix courant doit toujours précéder son propre retour. Le détail des commandes et les empreintes de chaque preuve figurent dans les fichiers de comparaison et les reçus natifs associés.
