---
name: reprendre
description: Reprendre le travail sur le projet — récupérer en une passe tout ce que Maxime a écrit ou décidé sur GitHub (commentaires, revues, cases cochées, issues et PR fermées ou fusionnées, messages de merge, alertes) et l'avancement du sprint en cours, puis dire par quoi continuer. À utiliser en début de session, ou quand il dit « regarde les issues », « j'ai répondu », « PR validée ».
---

# Reprendre

1. Lancer `node .claude/skills/reprendre/retours.mjs` (depuis le dernier passage marqué, sinon 48 h ;
   une date ISO en argument pour remonter plus loin).
2. Lire **toutes** les sections, y compris « Messages de commits sur main » : Maxime répond parfois dans
   la description d'un merge.
3. Pour chaque retour : agir ou répondre **dans le fil concerné** (texte signé, `--body-file`), et noter
   les décisions au Registre (`node scripts/plan.mjs decision …`).
4. Lire `docs/plan-projet.md` (🏃 Sprints et 📍 Suivi) et la section « Sprints en cours ».
5. Proposer la suite : le prochain bloc du sprint, ou, si le sprint est fini ou échu, sa clôture
   (revue + rétro, puis `node scripts/plan.mjs bilan S<n> "…"`).
6. Une fois tout traité : relancer avec `--marquer` pour fixer le point de départ du prochain passage.
