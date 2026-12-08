# Restomatic – The Post

Plan de table + réservations (Bistrot / Véranda), mobile & PC.

- `npm start` (Node ≥ 22.13, zéro dépendance, base SQLite dans `data/`)
- Accès uniquement avec un compte : écran de connexion, aucune donnée visible sans être connecté.
- Compte admin initial : `admin` / `admin` — le changement du mot de passe est exigé à la première connexion.
- L'admin crée les comptes (⚙ Paramètres → Équipe et accès) et coche les droits de chacun : voir plan / liste / timeline / statistiques / numéros, créer / modifier / installer-terminer / supprimer des réservations.
- Plan, paramètres et comptes réservés à l'admin. 5 mauvais mots de passe = blocage 5 minutes.
- Docker : `docker build -t restomatic . && docker run -p 3000:3000 -v rdata:/data restomatic`
- Saisie rapide : `Dupont 4 20h30 0612345678`

Pages : la page statique est dans `docs/` (Settings → Pages → branch `main`, dossier `/docs`) et appelle le serveur défini dans `docs/config.js`.

Note : GitHub Pages seul ne peut pas exécuter le serveur (comptes + données partagées) ; hébergez via le Dockerfile (Render/Railway/Fly/VPS).
