# Administration IndustrialFlow

Espace de l'équipe qui gère les entreprises clientes : créations, modules, abonnements,
comptes administrateurs et accès de support. Il ne montre jamais les données métier.

```bash
npm install
npm run dev        # http://localhost:3100
npm run lint && npm run typecheck && npm run build
```

## État

**Démonstration.** L'API n'a pas encore de routes ni de comptes pour la plateforme : la
connexion n'est pas vérifiée, les entreprises sont inventées et les changements sont perdus au
rechargement. Ne pas mettre en ligne avec de vraies données avant ce branchement.

`src/lib/platform.ts` est le seul fichier qui lit et modifie les données : c'est là que l'API
se branchera. `src/lib/demo.ts` disparaîtra alors.
