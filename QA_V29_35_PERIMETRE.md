# Obslide V29.35.0 — Ligne de périmètre sur les slides

Chaque slide reliée aux données (Observatoire, Google Sheet, tableau collé ; bilan Excel exclu) porte en bas une ligne discrète, reprise dans les exports PNG, SVG et PPTX / Google Slides :

`Périmètre · Source : … · données du JJ/MM/AAAA · dernière date observée JJ/MM/AAAA · Année (création) : … · Référentiel : … · [Mentions · Maître d’ouvrage · Statut, si filtrés] · [Filtres Observatoire] · N opérations · panel EMPREINTE`

- Années : « 2019 à 2025 » si continues, liste jusqu’à 4 valeurs, sinon « N valeurs ». Dernière date observée = date de création ou de décision de certification la plus récente, non future.
- Empreinte = celle du compteur de la barre de filtres (liste triée des opérations) ; « anonymisé » en mode anonymisé.
- Slides « Évolution des mentions et labels » : pied de page détaillé déjà présent, pas de ligne en plus.
- Relue par TotalRecoll › Contrôle des chiffres, qui recalcule chaque chiffre de la présentation reprise dans Google Slides.

Contrôles (Suivi du 30/11, local) : 22 slides sur 26 portent la ligne (couverture, panier moyen, tertiaire, vierge : non reliées) ; aucun chevauchement de texte ; aucune erreur. Panel recalculé par TotalRecoll identique (empreinte) sur toutes les slides, y compris filtrées.

Point relevé par le contrôle (non corrigé, à valider) : la slide « Taux d’abandon » lit « annulé / abandonné » dans le statut de l’évaluation, alors que Salesforce porte l’annulation sur le statut du contrat : elle affiche 0 % (ex. « 0 / 4 742 » en Logement Neuf, alors que le statut du contrat donne 14,8 %).
