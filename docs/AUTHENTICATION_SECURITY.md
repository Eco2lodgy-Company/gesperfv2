# 🔐 Système d'Authentification et de Protection des Routes

## 📋 Résumé des Modifications

Ce document décrit les améliorations de sécurité apportées au projet Planning Pro pour garantir que seuls les utilisateurs authentifiés avec les bons rôles peuvent accéder aux différentes parties de l'application.

---

## ✅ Fichiers Créés

### 1. **`src/app/utils/auth.ts`**

Utilitaire d'authentification côté serveur pour les API routes.

**Fonctionnalités :**

- `getSession()` : Récupère la session utilisateur depuis le cookie
- `hasRole()` : Vérifie si l'utilisateur a le rôle requis
- `requireAuth()` : Middleware pour protéger les routes API
- `createSessionCookie()` : Crée un cookie de session sécurisé

### 2. **`src/app/hooks/useAuth.ts`**

Hook React personnalisé pour l'authentification côté client.

**Hooks disponibles :**

- `useAuth(options)` : Hook générique avec options personnalisables
- `useRequireAuth()` : Vérifie simplement l'authentification
- `useRequireAdmin()` : Vérifie le rôle admin
- `useRequireTeamHead()` : Vérifie le rôle responsable d'équipe
- `useRequireEmployee()` : Vérifie le rôle employé

### 3. **`src/app/api/auth/verify/route.ts`**

API endpoint pour vérifier la session utilisateur.

**Endpoint :** `GET /api/auth/verify`
**Retourne :** Informations de session (userId, role, email)

### 4. **`docs/api-protection-template.js`**

Template et documentation pour protéger les routes API.

---

## 🔧 Fichiers Modifiés

### 1. **`src/middleware.ts`**

**Améliorations :**

- ✅ Validation stricte des données de session
- ✅ Suppression automatique des cookies invalides/corrompus
- ✅ Protection par rôle pour toutes les routes :
  - `/admin/*` → Réservé aux admins
  - `/TeamHead/*` → Réservé aux responsables
  - `/employees/*` → Réservé aux employés
- ✅ Logs détaillés pour le débogage
- ✅ Redirection automatique vers le dashboard approprié si déjà connecté

### 2. **`src/app/api/auth/login/route.ts`**

**Améliorations :**

- ✅ Création d'un cookie de session HTTP-only sécurisé
- ✅ Cookie avec durée de vie de 7 jours
- ✅ Protection CSRF avec sameSite='lax'
- ✅ Cookie sécurisé en production (HTTPS)

### 3. **`src/app/employees/page.js`**

**Améliorations :**

- ✅ Utilisation du hook `useRequireEmployee()`
- ✅ Écran de chargement pendant la vérification d'authentification
- ✅ Utilisation de `authUserId` au lieu de `localStorage`
- ✅ Redirection automatique vers login si non authentifié

### 4. **`src/app/TeamHead/page.js`**

**Améliorations :**

- ✅ Utilisation du hook `useRequireTeamHead()`
- ✅ Écran de chargement pendant la vérification d'authentification
- ✅ Utilisation de `authUserId` au lieu de `localStorage`
- ✅ Nom du composant corrigé : `TeamHeadDashboard`

### 5. **`src/app/admin/page.js`**

**Améliorations :**

- ✅ Utilisation du hook `useRequireAdmin()`
- ✅ Écran de chargement pendant la vérification d'authentification
- ✅ Protection stricte pour les administrateurs uniquement

### 6. **`src/app/api/userSide/tasks/progress/[userId]/route.js`**

**Exemple de protection API :**

- ✅ Vérification de l'authentification avec `requireAuth()`
- ✅ Vérification que l'utilisateur accède à ses propres données
- ✅ Retour d'erreur 401 si non authentifié
- ✅ Retour d'erreur 403 si accès non autorisé

### 7. **`src/app/components/sidebar.tsx`**

**Correction :**

- ✅ Ajout du type `HTMLElement | null` pour `sidebarRef`
- ✅ Résolution de l'erreur TypeScript "Property 'contains' does not exist on type 'never'"

---

## 🔒 Niveaux de Protection

### Niveau 1 : Middleware (Protection côté serveur)

- Vérifie la présence du cookie de session
- Valide le rôle de l'utilisateur
- Redirige vers `/login` si non authentifié
- Redirige vers le dashboard approprié si déjà connecté

### Niveau 2 : Hooks React (Protection côté client)

- Vérifie la session via l'API `/api/auth/verify`
- Redirige automatiquement si session invalide
- Affiche un écran de chargement pendant la vérification
- Fournit les informations utilisateur aux composants

### Niveau 3 : Protection des APIs

- Vérifie l'authentification avec `requireAuth()`
- Valide que l'utilisateur accède à ses propres données
- Retourne des erreurs HTTP appropriées (401, 403)

---

## 🚀 Comment Protéger une Nouvelle Page

### Pour une page React

```javascript
'use client';
import { useRequireEmployee } from '@/app/hooks/useAuth';
// ou useRequireAdmin, useRequireTeamHead selon le rôle

export default function MaPage() {
  const { isAuthenticated, isLoading, userId } = useRequireEmployee();

  if (isLoading) {
    return <div>Chargement...</div>;
  }

  // Votre contenu de page ici
  return <div>Contenu protégé</div>;
}
```

### Pour une API route

```javascript
import { NextResponse } from 'next/server';
import { requireAuth } from '@/app/utils/auth';

export async function GET(req, { params }) {
  // Vérifier l'authentification
  const authResult = await requireAuth(req, ['employee']); // ou ['admin'], ['resp']
  
  if (authResult instanceof NextResponse) {
    return authResult; // Retourne l'erreur d'auth
  }

  const { session } = authResult;
  
  // Vérifier que l'utilisateur accède à ses propres données
  if (session.userId !== params.userId) {
    return NextResponse.json(
      { error: 'Accès refusé' },
      { status: 403 }
    );
  }

  // Votre logique API ici
}
```

---

## 📝 TODO : APIs à Protéger

Les APIs suivantes doivent encore être protégées avec `requireAuth()` :

### APIs UserSide (Employee)

- ✅ `/api/userSide/tasks/progress/[userId]` - **PROTÉGÉ**
- ⚠️ `/api/userSide/tasks/done/[userId]` - À protéger
- ⚠️ `/api/userSide/tasks/late/[userId]` - À protéger
- ⚠️ `/api/userSide/tasks/list/[userId]` - À protéger
- ⚠️ `/api/userSide/tasks/pending/[userId]` - À protéger
- ⚠️ `/api/userSide/tasks/tasks/[userId]` - À protéger

### APIs HeadSide (TeamHead)

- ⚠️ `/api/headside/absences/[userId]` - À protéger
- ⚠️ `/api/headside/agents/[userId]` - À protéger
- ⚠️ `/api/headside/permissions/[userId]` - À protéger
- ⚠️ `/api/headside/projets/listes/[userId]` - À protéger
- ⚠️ Toutes les autres routes headside

### APIs Admin

- ⚠️ `/api/dashboardAdmin/*` - À protéger
- ⚠️ `/api/departement/*` - À protéger
- ⚠️ `/api/projectType/*` - À protéger
- ⚠️ `/api/projects/*` - À protéger
- ⚠️ `/api/users/*` - À protéger
- ⚠️ Toutes les autres routes admin

---

## 🎯 Avantages de cette Implémentation

1. **Sécurité renforcée** : Triple protection (middleware + hooks + API)
2. **Expérience utilisateur améliorée** : Redirections automatiques et écrans de chargement
3. **Code maintenable** : Hooks réutilisables et utilitaires centralisés
4. **Type-safe** : TypeScript pour éviter les erreurs
5. **Cookies HTTP-only** : Protection contre les attaques XSS
6. **Validation stricte** : Vérification des rôles à chaque niveau

---

## 🔍 Vérification de l'Implémentation

Pour tester que tout fonctionne correctement :

1. **Test de déconnexion** : Se déconnecter et essayer d'accéder à une page protégée → Redirection vers `/login`
2. **Test de rôle** : Se connecter en tant qu'employé et essayer d'accéder à `/admin` → Redirection vers `/login`
3. **Test de session expirée** : Supprimer le cookie manuellement → Redirection vers `/login`
4. **Test d'API** : Appeler une API protégée sans authentification → Erreur 401
5. **Test de données** : Essayer d'accéder aux données d'un autre utilisateur → Erreur 403

---

## 📚 Ressources

- Template de protection API : `docs/api-protection-template.js`
- Utilitaires d'auth : `src/app/utils/auth.ts`
- Hooks d'auth : `src/app/hooks/useAuth.ts`

---

**Date de mise à jour** : 12 janvier 2026
**Version** : 1.0.0
