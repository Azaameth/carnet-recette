# carnet-recette

Un carnet de recettes web public, consulté surtout sur téléphone. Deux sections : **Rapide / classique** (le soir ou le week-end, avec du frais) et **Batch cooking** (lots de 4 à 10 portions à conserver). Chaque recette est une carte : portions ajustables, kcal et protéines par portion (estimations), conservation. Des tags (protéine, légume, féculent, conservation : congélateur, frigo, à consommer frais) et une recherche par nom ou ingrédient permettent de trouver la bonne recette selon la situation. Claude peut ajouter une recette depuis n'importe quel chat, par une PR que Maxime fusionne.

## Démarrage

```sh
git clone https://github.com/Azaameth/carnet-recette.git
cd carnet-recette
git config core.hooksPath .githooks   # active le contrôle des secrets avant chaque commit
node scripts/verifier.mjs             # vérification complète
```

Page en local (à partir du bloc 1.2) :

```sh
node scripts/recettes.mjs   # valide les recettes et génère l'index
npx serve .                 # puis ouvrir l'adresse affichée
```

## Documentation

- [`docs/plan-projet.md`](docs/plan-projet.md) : sprints, blocs, décisions, journal ;
- [`docs/backlog.md`](docs/backlog.md) : backlog détaillé par épopée ;
- [`docs/stack.md`](docs/stack.md) : stack technique et ses raisons ;
- [`docs/kit.md`](docs/kit.md) : outillage Claude (kit-dev) ;
- [`CLAUDE.md`](CLAUDE.md) : passation pour les sessions de Claude Code.
