# 📅 Système de Gestion de Planning (GesPerf)

> **Dernière mise à jour :** 15 Janvier 2026
> **Statut :** 🚧 En développement / Audit de Sécurité en cours

---

## 🚨 RAPPORT D'AUDIT DE SÉCURITÉ (CRITIQUE)

**Date de l'audit :** 15 Janvier 2026

Une analyse du code a révélé une **vulnérabilité critique** dans le système d'authentification actuel.

### 🔴 Faille de Sécurité : Manipulation de Session

- **Localisation :** `src/app/api/auth/login/route.ts` et `src/middleware.ts`
- **Description :** Le cookie de session `user_session` stocke les informations utilisateur (ID, Rôle) sous forme d'objet JSON simple **non signé** et **non chiffré**.
- **Impact :** **Élévation de privilèges (Privilege Escalation)**.
  Un utilisateur malveillant peut modifier manuellement la valeur du cookie (ex: changer `"role":"employee"` en `"role":"admin"`) pour obtenir un accès administrateur complet sans authentification valide.
- **Preuve de concept (Théorique) :**
  Décodage URI du cookie -> Modification du JSON -> Encodage URI -> Injection dans le navigateur.
- **Recommandation Immédiate :**
  1. Ne jamais faire confiance aux cookies côté client pour l'autorisation sans vérification cryptographique.
  2. Utiliser **JWT (JSON Web Tokens)** signés avec une clé secrète (`NEXTAUTH_SECRET`).
  3. Vérifier la signature du token dans le `middleware.ts` avant d'accepter le rôle.
  4. Migration recommandée vers `NextAuth.js` standard (actuellement installé mais partiellement contourné).

### ✅ Points de Sécurité Validés

- **Mots de passe :** Hashés avec `bcrypt` dans la base de données.
- **Protection Brute-Force :** Système de blocage après 5 tentatives échouées implémenté (`failedLoginAttempts`, `isBlocked`).
- **Structure :** Les fichiers sensibles (`.env`) sont correctement ignorés par git.

---

## 📋 Vue d'ensemble du Projet

Application web complète de gestion de planning pour entreprises avec gestion des projets, tâches, absences, permissions et rapports.

### 👥 Gestion Multi-Rôles

- **Admin** : Gestion complète du système, utilisateurs, départements.
- **Chef d'équipe (TeamHead)** : Gestion de son équipe et projets.
- **Employé** : Gestion de ses tâches et demandes (congés, etc.).

### 🛠️ Stack Technique

- **Frontend/Backend** : Next.js 14 (App Router)
- **Langage** : TypeScript 5
- **Base de données** :
  - Dev: SQLite (`dev.db`)
  - Prod: PostgreSQL (Supabase) via Prisma ORM
- **Styling** : Tailwind CSS, Shadcn/UI
- **Auth** : Custom (Vulnérable -> À migrer vers NextAuth complet)
- **Outils** : FullCalendar, Recharts, React Hook Form, Zod

---

## 🚀 Guide d'Installation et Démarrage

### Prérequis

- **Node.js** : v20.11.0 LTS ou supérieur ([Télécharger](https://nodejs.org))
- **npm** : v10.x ou supérieur

### Installation

1. **Cloner le projet**

    ```bash
    git clone <votre-repo-url>
    cd gesperf
    ```

2. **Installer les dépendances**

    ```bash
    npm install
    ```

3. **Configurer la base de données (SQLite)**

    ```bash
    # Générer le client Prisma
    npm run db:generate

    # Pousser le schéma vers la DB (crée dev.db)
    npm run db:push

    # Initialiser avec des données de test (Seed)
    npm run db:seed
    ```

    *Le seed crée automatiquement des comptes admin, teamhead et employés.*

4. **Lancer le serveur de développement**

    ```bash
    npm run dev
    ```

    L'application sera accessible sur [http://localhost:3000](http://localhost:3000).

### Identifiants de Démonstration (Seed)

---

## 🔐 Documentation Sécurité

### Protection des Routes (RBAC)

Le fichier `middleware.ts` assure la protection des routes.

- **Admin** : Accès à `/admin/*`
- **TeamHead** : Accès à `/TeamHead/*`
- **Employee** : Accès à `/employees/*`

#### Comment protéger une nouvelle page ?

**Méthode 1 : Composant `ProtectedRoute` (Client)**

```tsx
import ProtectedRoute from '@/app/components/ProtectedRoute';

export default function Page() {
  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <h1>Contenu Admin</h1>
    </ProtectedRoute>
  );
}
```

**Méthode 2 : Middleware (Serveur)**
Ajouter le chemin dans `middleware.ts` (déjà configuré pour les dossiers principaux).

### Système de Login & Blocage

Le système inclut une protection contre les attaques par force brute :

- **5 tentatives** autorisées.
- Blocage automatique du compte.
- Déblocage manuel par l'administrateur ou automatique (si configuré).
- Messages d'erreur détaillés (ex: "Il vous reste 2 tentatives").

---

## 📈 Roadmap et Tâches (État actuel)

<details>
<summary><strong>Cliquez pour voir le détail des phases</strong></summary>

### Phase 0 : Préparation & Migration SQLite (✅ Validée)

- [x] Config SQLite & Prisma
- [x] Script de seed
- [x] Documentation initiale

### Phase 1 : Fusion & Migration UI (En cours)

- [ ] Migration des composants (TaskCard, WeekView...)
- [ ] Adaptation des Hooks

### Phase 2 : Authentification & Sécurité (⚠️ CRITIQUE)

- [ ] **CORRIGER LA FAILLE DE SESSION (PRIORITÉ 1)**
- [ ] Configuration NextAuth complète
- [ ] Renforcer le Middleware

### Phase 3 : Modules Fonctionnels

- [ ] Module Projets (Membres, Fichiers)
- [ ] Module Tâches (Sous-tâches, Time tracking)
- [ ] Module Planning (Drag & Drop, Export PDF)

### Phase 4 : Nouvelles Fonctionnalités

- [ ] Système de Notifications
- [ ] Rapports Avancés (Excel/PDF)
- [ ] Dashboard Personnalisable

</details>

*Pour voir la liste complète des 126 tâches, consultez les archives de documentation.*

---

## 🗄️ Structure du Projet

```
planning/
├── src/
│   ├── app/                    # Pages (App Router)
│   ├── api/                    # API Endpoints
│   ├── components/             # Composants React
│   ├── lib/                    # Utilitaires (Auth, Prisma)
│   └── middleware.ts           # Protection des routes
├── prisma/
│   ├── schema.prisma           # Schéma DB
│   └── seed.ts                 # Données de test
├── public/                     # Assets statiques
└── docs/                       # Archives documentation
```

---

## 📝 Commandes Utiles

```bash
# Lancer en dev
npm run dev

# Studio Prisma (Interface GUI pour la DB)
npm run db:studio

# Reset complet de la DB
npm run db:reset
```

> **Note :** Les anciens fichiers de documentation (.md) ont été archivés dans le dossier `docs/archive` pour garder la racine propre.
