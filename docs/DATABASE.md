# 🗄️ GUIDE DE GESTION DE LA BASE DE DONNÉES

## 📋 Table des Matières

1. [Configuration SQLite (Développement)](#sqlite-dev)
2. [Configuration PostgreSQL (Production)](#postgresql-prod)
3. [Switch entre SQLite et PostgreSQL](#switch)
4. [Commandes Prisma](#commandes)
5. [Troubleshooting](#troubleshooting)

---

## 🔧 Configuration SQLite (Développement) {#sqlite-dev}

### **Pourquoi SQLite en développement ?**

✅ **Zero configuration** - Pas besoin de serveur de base de données  
✅ **Fichier local** - Base de données dans un fichier `.db`  
✅ **Rapide** - Parfait pour le développement  
✅ **Portable** - Facile à partager entre développeurs  
✅ **Gratuit** - Aucun coût

### **Configuration actuelle**

Le projet est configuré pour utiliser SQLite par défaut en développement.

**Fichier `.env.local` :**

```env
DATABASE_URL="file:./dev.db"
```

**Fichier `prisma/schema.prisma` :**

```prisma
datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}
```

### **Initialisation de la base SQLite**

```bash
# 1. Installer les dépendances
npm install

# 2. Générer le client Prisma
npm run db:generate

# 3. Créer la base de données et appliquer le schéma
npm run db:push

# 4. Peupler la base avec des données de test
npm run db:seed
```

### **Résultat**

Un fichier `dev.db` sera créé à la racine du projet contenant :

- 4 départements
- 4 types de projets
- 8 utilisateurs (1 admin, 2 team heads, 5 employés)
- 4 projets
- 6 tâches
- 2 absences
- 2 permissions
- 1 retard
- 2 rapports
- 2 logs

### **Identifiants de test**

| Rôle | Email | Mot de passe |
| :--- | :--- | :--- |
| **Admin** | `admin@planning.com` | `password123` |
| **Team Head** | `sophie.martin@planning.com` | `password123` |
| **Team Head** | `pierre.dubois@planning.com` | `password123` |
| **Employee** | `marie.dupont@planning.com` | `password123` |
| **Employee** | `jean.lefebvre@planning.com` | `password123` |

---

## 🐘 Configuration PostgreSQL (Production) {#postgresql-prod}

### **Pourquoi PostgreSQL en production ?**

✅ **Scalable** - Support de milliers d'utilisateurs  
✅ **Robuste** - Transactions ACID, intégrité des données  
✅ **Features avancées** - JSON, full-text search, etc.  
✅ **Managed** - Supabase gère les backups, mises à jour  
✅ **Gratuit** - Supabase offre 500 MB gratuits

### **Étapes de migration vers PostgreSQL**

#### **1. Créer un compte Supabase**

1. Aller sur [supabase.com](https://supabase.com)
2. Créer un compte gratuit
3. Créer un nouveau projet
4. Noter les informations de connexion

#### **2. Récupérer l'URL de connexion**

Dans votre projet Supabase :

1. Aller dans **Settings** → **Database**
2. Copier la **Connection String** (mode "Transaction")
3. Format : `postgresql://postgres:[PASSWORD]@[HOST]:[PORT]/postgres`

#### **3. Modifier le schema Prisma**

**Fichier `prisma/schema.prisma` :**

```prisma
datasource db {
  provider = "postgresql"  // ← Changer de "sqlite" à "postgresql"
  url      = env("DATABASE_URL")
}
```

#### **4. Configurer les variables d'environnement**

**Fichier `.env` (production) :**

```env
# PostgreSQL (Supabase)
DATABASE_URL="postgresql://postgres:[PASSWORD]@[HOST]:[PORT]/postgres"

# NextAuth
NEXTAUTH_SECRET="votre-secret-production-super-securise"
NEXTAUTH_URL="https://votre-domaine.com"

# Supabase
NEXT_PUBLIC_SUPABASE_URL="https://[PROJECT_ID].supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="votre-anon-key"
```

#### **5. Créer et appliquer les migrations**

```bash
# Créer une migration initiale
npm run db:migrate

# Appliquer le seed (optionnel en production)
npm run db:seed
```

---

## 🔄 Switch entre SQLite et PostgreSQL {#switch}

### **Développement (SQLite) → Production (PostgreSQL)**

```bash
# 1. Modifier prisma/schema.prisma
# Changer provider de "sqlite" à "postgresql"

# 2. Mettre à jour DATABASE_URL
# Dans .env ou .env.production

# 3. Générer le client Prisma
npm run db:generate

# 4. Créer les migrations
npm run db:migrate

# 5. (Optionnel) Seed
npm run db:seed
```

### **Production (PostgreSQL) → Développement (SQLite)**

```bash
# 1. Modifier prisma/schema.prisma
# Changer provider de "postgresql" à "sqlite"

# 2. Mettre à jour DATABASE_URL
# Dans .env.local : DATABASE_URL="file:./dev.db"

# 3. Générer le client Prisma
npm run db:generate

# 4. Push le schéma
npm run db:push

# 5. Seed
npm run db:seed
```

### **⚠️ Différences SQLite vs PostgreSQL**

| Feature | SQLite | PostgreSQL |
| :--- | :--- | :--- |
| **Types de données** | Moins stricts | Plus stricts |
| **UUID** | ❌ Non supporté | ✅ Supporté |
| **JSON** | ⚠️ Limité | ✅ Complet |
| **Full-text search** | ⚠️ Basique | ✅ Avancé |
| **Concurrent writes** | ⚠️ Limité | ✅ Excellent |
| **Taille max** | ~140 TB | Illimité |

### **Compatibilité du schéma**

Notre schéma Prisma actuel est **compatible avec les deux** :

- ✅ Pas d'UUID
- ✅ Pas de types PostgreSQL-only
- ✅ Pas de JSON complexe
- ✅ Relations simples

---

## 🛠️ Commandes Prisma {#commandes}

### **Développement**

```bash
# Générer le client Prisma (après modification du schema)
npm run db:generate

# Push le schéma vers la DB (sans migration)
npm run db:push

# Créer une migration
npm run db:migrate

# Appliquer le seed
npm run db:seed

# Ouvrir Prisma Studio (GUI)
npm run db:studio

# Reset complet de la DB
npm run db:reset
```

### **Production**

```bash
# Générer le client (dans le build)
npm run build

# Appliquer les migrations
npx prisma migrate deploy

# Vérifier le statut des migrations
npx prisma migrate status
```

---

## 🔍 Prisma Studio

Interface graphique pour visualiser et éditer les données.

```bash
npm run db:studio
```

Ouvre automatiquement : `http://localhost:5555`

**Fonctionnalités :**

- ✅ Visualiser toutes les tables
- ✅ Ajouter/Modifier/Supprimer des enregistrements
- ✅ Filtrer et rechercher
- ✅ Voir les relations

---

## 🐛 Troubleshooting {#troubleshooting}

### **Erreur : "Can't reach database server"**

**SQLite :**

```bash
# Vérifier que DATABASE_URL pointe vers un fichier
echo $DATABASE_URL  # Doit être "file:./dev.db"

# Recréer la DB
rm dev.db
npm run db:push
npm run db:seed
```

**PostgreSQL :**

```bash
# Vérifier la connexion
npx prisma db pull

# Vérifier les credentials
# DATABASE_URL doit être correct
```

### **Erreur : "Migration failed"**

```bash
# Reset complet (⚠️ SUPPRIME TOUTES LES DONNÉES)
npm run db:reset

# Ou manuellement :
rm -rf prisma/migrations
rm dev.db
npm run db:push
npm run db:seed
```

### **Erreur : "Prisma Client not generated"**

```bash
npm run db:generate
```

### **Erreur : "Table already exists"**

```bash
# Avec SQLite
rm dev.db
npm run db:push

# Avec PostgreSQL
npm run db:reset
```

### **Erreur : "Cannot find module '@prisma/client'"**

```bash
npm install
npm run db:generate
```

### **Performances lentes (SQLite)**

SQLite peut être lent avec beaucoup de données. Solutions :

1. Limiter les données de seed
2. Utiliser `db:push` au lieu de `db:migrate` en dev
3. Passer à PostgreSQL

---

## 📊 Schéma de Base de Données

### **Modèles Principaux**

```text
User (Utilisateur)
├── Departement (1:N)
├── Absence[] (1:N)
├── Permission[] (1:N)
├── Retard[] (1:N)
├── Rapport[] (1:N)
├── Log[] (1:N)
├── Tache[] (1:N)
└── Projet[] (1:N - chef de projet)

Projet
├── TypeProjet (N:1)
├── Departement (N:1)
├── User (N:1 - chef)
└── Tache[] (1:N)

Tache
├── User (N:1)
├── Projet (N:1)
└── Departement (N:1)
```

---

## 🚀 Workflow Recommandé

### **Développement Local**

1. **Première fois :**

   ```bash
   npm install
   npm run db:generate
   npm run db:push
   npm run db:seed
   npm run dev
   ```

2. **Après modification du schema :**

   ```bash
   npm run db:generate
   npm run db:push
   # Optionnel : npm run db:seed
   ```

3. **Visualiser les données :**

   ```bash
   npm run db:studio
   ```

### **Déploiement Production**

1. **Préparer la migration :**

    ```bash
    # Modifier schema.prisma (provider = "postgresql")
    npm run db:migrate
    git add prisma/migrations
    git commit -m "Add migration"
    ```

2. **Configurer Vercel :**
    - Ajouter `DATABASE_URL` dans les variables d'environnement
    - Ajouter `NEXTAUTH_SECRET` et `NEXTAUTH_URL`

3. **Déployer :**

    ```bash
    git push
    # Vercel déploie automatiquement
    # Les migrations sont appliquées automatiquement
    ```

---

## 📝 Bonnes Pratiques

### **✅ À FAIRE**

- Toujours générer le client après modification du schema
- Utiliser `db:push` en dev, `db:migrate` en prod
- Commiter les migrations dans Git
- Tester les migrations sur une DB de staging
- Faire des backups avant migration en prod

### **❌ À ÉVITER**

- Ne jamais éditer les migrations manuellement
- Ne pas commiter `dev.db` dans Git
- Ne pas utiliser `db:reset` en production
- Ne pas partager les credentials de production

---

## 🔐 Sécurité

### **Variables d'Environnement**

**Ne JAMAIS commiter :**

- `.env`
- `.env.local`
- `.env.production`

**Ajouter dans `.gitignore` :**

```gitignore
.env
.env.local
.env.production
.env.*.local
dev.db
dev.db-journal
```

### **Credentials Production**

- Utiliser des secrets forts
- Changer les passwords par défaut
- Activer SSL pour PostgreSQL
- Utiliser les variables d'environnement de Vercel

---

## 📚 Ressources

- [Prisma Documentation](https://www.prisma.io/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [SQLite Documentation](https://www.sqlite.org/docs.html)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

---

**Dernière mise à jour :** 2026-01-08  
**Version :** 1.0
