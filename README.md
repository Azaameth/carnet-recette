# {{NOM_PROJET}}

{{VISION}}

## Démarrage

```sh
git clone https://github.com/Azaameth/{{NOM_PROJET}}.git
cd {{NOM_PROJET}}
git config core.hooksPath .githooks   # active le contrôle des secrets avant chaque commit
node scripts/verifier.mjs             # vérification complète
```

{{DEMARRAGE}}

## Documentation

- [`docs/plan-projet.md`](docs/plan-projet.md) : sprints, blocs, décisions, journal ;
- [`docs/stack.md`](docs/stack.md) : stack technique et ses raisons ;
- [`docs/kit.md`](docs/kit.md) : outillage Claude (kit-dev) ;
- [`CLAUDE.md`](CLAUDE.md) : passation pour les sessions de Claude Code.
