# [Mobile] Shared — Erreur globale (plantage)

**Statut :** 🟢 Design final (Claude Design)
**Designer :** @abois15
**Derniere mise a jour :** 2026-11-26
**Lien Figma :** —

## Objectif
Ecran de secours affiche par l'ErrorBoundary racine (`src/app/_layout.tsx`) quand un ecran plante au rendu, au lieu d'un ecran blanc.

## Persona
Tout utilisateur (coach ou athlete) qui rencontre un bug imprevu

## Elements cles
- Carte avec bande d'accent et pastille icone neutre
- Titre et message rassurants
- Bouton principal « Reessayer »
- Bouton ghost « Retour a l'accueil »
- Variante dev : bloc repliable « Details techniques » (message, stack trace, copier)

## Fichiers
- `cadence-erreur-globale.html` : production
- `cadence-erreur-globale-dev.html` : developpement (`__DEV__`)

Theme via `data-theme` sur `<body>` : `signal` (defaut) ou `pulse`.

## Flow
N'importe quel ecran plante → cette page → Reessayer (meme ecran) ou Retour a l'accueil (`/`)

## Notes
- Remplace tout l'ecran : pas de bottom nav, aucune donnee utilisateur.
- Les jetons `--textSub` / `--textMuted` de la maquette ont ete ajustes pour le contraste AA ; a l'implementation, utiliser les tokens de l'app (`global.css` / `tokens.ts`).
