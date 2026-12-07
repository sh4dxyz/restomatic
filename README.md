# Restomatic – The Post

Plan de table + réservations (Bistrot / Véranda), mobile & PC.

- `npm start` (Node ≥ 22.13, zéro dépendance, base SQLite dans `data/`)
- Compte admin initial : `admin` / `admin` (à changer via 👤 → mot de passe)
- Lecture libre pour tous, édition après connexion ; plan, paramètres et comptes réservés à l'admin.
- Docker : `docker build -t restomatic . && docker run -p 3000:3000 -v rdata:/data restomatic`
- Saisie rapide : `Dupont 4 20h30 0612345678`

Note : GitHub Pages ne peut pas exécuter le serveur (comptes + données partagées) ; hébergez via le Dockerfile (Render/Railway/Fly/VPS).
