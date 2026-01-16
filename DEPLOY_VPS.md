# Déploiement sur VPS (Ubuntu 24.04)

Ce guide détaille les étapes pour déployer l'application GesPerf sur votre VPS Ubuntu avec une base de données PostgreSQL.

## Prérequis sur le VPS

Assurez-vous que les éléments suivants sont installés sur votre VPS (il semble que vous ayez déjà Ubuntu et Node.js) :

- Node.js (v18 ou supérieur recommandé)
- npm
- PostgreSQL
- Git
- PM2 (pour gérer le processus) : `npm install -g pm2`

## 1. Préparation de la Base de Données (PostgreSQL)

Vous avez déjà créé la base de données et l'utilisateur avec les commandes suivantes (RAPPEL) :

```sql
sudo -u postgres psql
```

```sql
CREATE DATABASE gesperf;
CREATE USER gesperf_user WITH PASSWORD 'Gesperf2025!';
ALTER DATABASE gesperf OWNER TO gesperf_user;
GRANT ALL PRIVILEGES ON DATABASE gesperf TO gesperf_user;
\q
```

## 2. Récupération du Code

Connectez-vous à votre VPS et clonez le dépôt (ou faites un `git pull` si déjà cloné).

```bash
cd /root/gesperf
git pull origin main
```

## 3. Configuration des Variables d'Environnement

Créez ou modifiez le fichier `.env` à la racine du projet :

```bash
nano .env
```

Ajoutez le contenu suivant (adaptez si besoin) :

```env
# Connexion à la base de données PostgreSQL
# Format : postgresql://USER:PASSWORD@HOST:PORT/DATABASE
DATABASE_URL="postgresql://gesperf_user:Gesperf2025!@localhost:5432/gesperf"

# Configuration NextAuth (indispensable pour la sécurité)
# Générez une chaîne aléatoire pour le secret (ex: openssl rand -base64 32)
NEXTAUTH_SECRET="votre-secret-tres-long-et-securise"
NEXTAUTH_URL="https://alphatek.fr/gesperf"

# Note : L'application est configurée pour fonctionner sur le sous-chemin /gesperf
```

## 4. Configuration du Serveur Web (Nginx)

Pour que Gesperf soit accessible via `https://alphatek.fr/gesperf`, vous devez configurer un reverse proxy sur votre serveur (souvent Nginx).

Modifiez votre fichier de configuration Nginx (ex: `/etc/nginx/sites-available/default` ou `alphatek.fr`) :

```nginx
location /gesperf {
    proxy_pass http://localhost:3000/gesperf;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
    
    # Pour gérer les gros uploads si nécessaire
    client_max_body_size 50M;
}
```

Après avoir modifié la configuration, testez et redémarrez Nginx :

```bash
sudo nginx -t
sudo systemctl restart nginx
```

## 5. Installation et Migration

Installez les dépendances et mettez à jour la base de données :

```bash
# Installer les paquets
npm install

# Générer le client Prisma (indispensable après changement de provider)
npx prisma generate

# Synchroniser le schéma avec la base de données
# Nous utilisons db push car cela évite les conflits avec les anciennes migrations SQLite
npx prisma db push

# (Optionnel) Si vous voulez initialiser des données de base (admin, etc.)
# npm run db:seed  <-- Seulement si vous avez configuré un seed

```

## 5. Construction et Lancement

Compilez l'application Next.js :

```bash
npm run build
```

Lancez l'application avec PM2 pour qu'elle tourne en arrière-plan :

```bash
pm2 start npm --name "gesperf" -- start
```

Sauvegardez la configuration PM2 pour le redémarrage automatique :

```bash
pm2 save
pm2 startup
```

## 6. Vérification

L'application devrait être accessible sur `http://<VOTRE_IP_VPS>:3000`.

Si vous avez un pare-feu (UFW), autorisez le port 3000 :

```bash
ufw allow 3000
```

## Résolution de problèmes courants

- **Erreur de connexion DB** : Vérifiez le mot de passe et l'URL dans `.env`.
- **Erruer Prisma Client** : Lancez `npx prisma generate`.
- **Logs** : Vérifiez les logs avec `pm2 logs gesperf`.
