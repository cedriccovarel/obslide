# V29.57 — « Volume de contrats par référentiel » (11/12/2026)

Demande : dupliquer « Décisions de certification par référentiel » pour obtenir le volume de contrats par référentiel, avec tous les filtres.

- Nouvelle slide `focusContractRefs` (focused-slides.js, kind `contractRefs`), placée juste après « Décisions de certification par référentiel » dans le catalogue « Ajouter des slides ».
- Population : contrats uniques (n° de contrat ; un contrat sur plusieurs lignes bâtiment compté une fois), **tous statuts par défaut**.
- Réglage « Contrats comptés » : Tous les statuts · Actifs (soldés et en cours) · Soldés · En cours · Préliminaires · Annulés et abandonnés (statut du contrat).
- Tous les filtres de slide habituels s'appliquent (Données : année, référentiel, mentions, MOA, statut d'évaluation ; Observatoire : année de certification / création, programme, groupe, avancement, MOA, région, département, profil, zonage).
- Contrats sans référentiel : écartés et listés en note (n° de contrat).
- La slide d'origine n'est pas modifiée.

Vérifications : banc fictif (scratchpad obs/cref.mjs) — 8 contrats, 6 réglages, comptes attendus ; « Soldés » = mêmes valeurs que la slide d'origine ; rendu SVG ; application réelle (catalogue → ajout → onglet + réglage), aucune erreur.
