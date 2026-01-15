# Guide de Protection des Routes

## Vue d'ensemble

Ce guide explique comment protéger les pages de l'application avec le contrôle d'accès basé sur les rôles (RBAC).

## Composants disponibles

### 1. ProtectedRoute Component

Composant wrapper qui vérifie les autorisations avant d'afficher le contenu.

### 2. useAuth Hook

Hook personnalisé pour gérer l'authentification dans les composants.

## Comment protéger une page

### Méthode 1 : Utiliser ProtectedRoute (Recommandé)

```tsx
'use client';

import ProtectedRoute from '@/app/components/ProtectedRoute';

export default function AdminDashboard() {
  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <div>
        {/* Contenu de la page admin */}
        <h1>Dashboard Admin</h1>
      </div>
    </ProtectedRoute>
  );
}
```

### Méthode 2 : Utiliser le hook useAuth

```tsx
'use client';

import { useRequireAdmin } from '@/app/hooks/useAuth';

export default function AdminPage() {
  const { isLoading, isAuthenticated } = useRequireAdmin();

  if (isLoading) {
    return <div>Chargement...</div>;
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div>
      {/* Contenu de la page */}
    </div>
  );
}
```

## Rôles disponibles

- `admin` : Administrateur
- `resp` ou `teamHead` : Chef d'équipe
- `employee` ou `user` : Employé

## Pages à protéger

### Pages Admin (allowedRoles: ['admin'])

- `/admin` - Dashboard
- `/admin/users` - Gestion des utilisateurs
- `/admin/absence` - Gestion des absences
- `/admin/eval` - Évaluation des performances
- `/admin/planning` - Planning
- Toutes les autres pages sous `/admin/*`

### Pages TeamHead (allowedRoles: ['resp', 'teamHead'])

- `/TeamHead` - Dashboard
- `/TeamHead/agents` - Gestion des agents
- `/TeamHead/tasks` - Gestion des tâches
- Toutes les autres pages sous `/TeamHead/*`

### Pages Employee (allowedRoles: ['employee', 'user'])

- `/employees` - Dashboard
- `/employees/profile` - Profil
- `/employees/tasks` - Tâches
- `/employees/rapport` - Rapports
- Toutes les autres pages sous `/employees/*`

## Exemple complet

```tsx
'use client';

import ProtectedRoute from '@/app/components/ProtectedRoute';
import { useState, useEffect } from 'react';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <div className="p-6">
        <h1 className="text-2xl font-bold">Gestion des Utilisateurs</h1>
        {/* Reste du contenu */}
      </div>
    </ProtectedRoute>
  );
}
```

## Redirection automatique

Le composant `ProtectedRoute` redirige automatiquement les utilisateurs non autorisés vers leur dashboard approprié :

- Admin → `/admin`
- TeamHead/Resp → `/TeamHead`
- Employee/User → `/employees`
- Non authentifié → `/login`

## Notes importantes

1. **Toujours utiliser 'use client'** : Les pages protégées doivent être des Client Components
2. **Vérifier côté serveur aussi** : La protection côté client n'est pas suffisante, les APIs doivent aussi vérifier les autorisations
3. **Normalisation des rôles** : Les rôles sont normalisés en minuscules pour la comparaison
