# 📋 FICHIER DE SUIVI DES TÂCHES - Projet Planning

**Date:** 2026-01-08  
**Base:** planning2  
**Migration:** planning1 → planning2  
**DB Locale:** SQLite  
**DB Prod:** PostgreSQL/Supabase

---

## 🎯 LÉGENDE

**Priorité:** 🔴 Haute | 🟡 Moyenne | 🔵 Basse  
**Statut:** ⬜ À faire | 🟦 En cours | ✅ Fait | ⚠️ Bloqué

---

## PHASE 0: PRÉPARATION & MIGRATION SQLITE (PRIORITAIRE)

### P0.1 - Configuration SQLite Locale

| ID | Tâche | Fichiers | Priorité | Statut | Validation |
|----|-------|----------|----------|--------|------------|

| P0.1.1 | Modifier schema.prisma pour SQLite | `prisma/schema.prisma` | 🔴 | ✅ | Build réussi |
| P0.1.2 | Créer .env.local avec DATABASE_URL SQLite | `.env.local` | 🔴 | ✅ | Connexion OK |
| P0.1.3 | Générer client Prisma pour SQLite | `node_modules/.prisma` | 🔴 | ✅ | `prisma generate` OK |
| P0.1.4 | Créer migration initiale SQLite | `prisma/migrations/` | 🔴 | ✅ | `db:push` OK |
| P0.1.5 | Créer script seed avec données test | `prisma/seed.ts` | 🔴 | ✅ | Données insérées |
| P0.1.6 | Générer fichier dev.db | `dev.db` | 🔴 | ✅ | Fichier créé |
| P0.1.7 | Documenter switch SQLite/PostgreSQL | `docs/DATABASE.md` | 🔴 | ✅ | Doc claire |

**Dépendances:** Aucune  
**Critère de succès:** Application démarre avec SQLite

---

## PHASE 1: FUSION PLANNING1 → PLANNING2

### P1.1 - Audit et Inventaire

| ID | Tâche | Fichiers | Priorité | Statut | Validation |
|----|-------|----------|----------|--------|------------|
| P1.1.1 | Lister composants planning1 à migrer | `MIGRATION_MAP.md` | 🔴 | ⬜ | Liste complète |
| P1.1.2 | Identifier redondances planning1/planning2 | `MIGRATION_MAP.md` | 🔴 | ⬜ | Mapping clair |
| P1.1.3 | Analyser dépendances entre composants | `MIGRATION_MAP.md` | 🟡 | ⬜ | Graph dépendances |

### P1.2 - Migration Composants UI

| ID | Tâche | Fichiers | Priorité | Statut | Validation |
|----|-------|----------|----------|--------|------------|
| P1.2.1 | Migrer TaskCard.tsx | `src/components/tasks/TaskCard.tsx` | 🔴 | ⬜ | Affichage OK |
| P1.2.2 | Migrer TaskModal.tsx | `src/components/tasks/TaskModal.tsx` | 🔴 | ⬜ | CRUD tâches OK |
| P1.2.3 | Migrer WeekView.tsx | `src/components/calendar/WeekView.tsx` | 🟡 | ⬜ | Vue semaine OK |
| P1.2.4 | Migrer EmployeeList.tsx | `src/components/employees/EmployeeList.tsx` | 🟡 | ⬜ | Liste employés OK |
| P1.2.5 | Migrer MonthFilter.tsx | `src/components/filters/MonthFilter.tsx` | 🟡 | ⬜ | Filtre mois OK |
| P1.2.6 | Migrer ExportButton.tsx | `src/components/export/ExportButton.tsx` | 🟡 | ⬜ | Export fonctionne |

### P1.3 - Migration Hooks

| ID | Tâche | Fichiers | Priorité | Statut | Validation |
|----|-------|----------|----------|--------|------------|
| P1.3.1 | Migrer useTaskData.ts | `src/hooks/useTaskData.ts` | 🔴 | ⬜ | Hook fonctionne |
| P1.3.2 | Migrer useToast.tsx | `src/hooks/useToast.tsx` | 🟡 | ⬜ | Toasts OK |

### P1.4 - Adaptation Prisma

| ID | Tâche | Fichiers | Priorité | Statut | Validation |
|----|-------|----------|----------|--------|------------|
| P1.4.1 | Adapter TaskCard à Prisma types | `src/components/tasks/TaskCard.tsx` | 🔴 | ⬜ | Types corrects |
| P1.4.2 | Adapter TaskModal aux APIs Prisma | `src/components/tasks/TaskModal.tsx` | 🔴 | ⬜ | CRUD fonctionne |
| P1.4.3 | Adapter tous composants migrés | Tous fichiers migrés | 🔴 | ⬜ | Pas d'erreur TS |

**Dépendances:** P0 terminée  
**Critère de succès:** Tous composants migrés fonctionnent avec Prisma

---

## PHASE 2: AUTHENTIFICATION & SÉCURITÉ

### P2.1 - NextAuth Configuration

| ID | Tâche | Fichiers | Priorité | Statut | Validation |
|----|-------|----------|----------|--------|------------|
| P2.1.1 | Configurer NextAuth avec Prisma Adapter | `src/app/api/auth/[...nextauth]/route.ts` | 🔴 | ⬜ | Auth fonctionne |
| P2.1.2 | Créer provider Credentials | `src/app/api/auth/[...nextauth]/route.ts` | 🔴 | ⬜ | Login OK |
| P2.1.3 | Configurer callbacks JWT/session | `src/app/api/auth/[...nextauth]/route.ts` | 🔴 | ⬜ | Session OK |
| P2.1.4 | Ajouter gestion refresh token | `src/lib/auth.ts` | 🟡 | ⬜ | Token refresh |
| P2.1.5 | Créer helpers auth | `src/lib/auth-helpers.ts` | 🔴 | ⬜ | Helpers OK |

### P2.2 - Pages Authentification

| ID | Tâche | Fichiers | Priorité | Statut | Validation |
|----|-------|----------|----------|--------|------------|
| P2.2.1 | Améliorer page login | `src/app/login/page.tsx` | 🔴 | ⬜ | UI + validation |
| P2.2.2 | Créer page forgot-password | `src/app/forgot-password/page.tsx` | 🟡 | ⬜ | Email envoyé |
| P2.2.3 | Créer page reset-password | `src/app/reset-password/page.tsx` | 🟡 | ⬜ | Reset OK |
| P2.2.4 | Ajouter validation Zod | Toutes pages auth | 🔴 | ⬜ | Validation OK |

### P2.3 - Protection Routes

| ID | Tâche | Fichiers | Priorité | Statut | Validation |
|----|-------|----------|----------|--------|------------|
| P2.3.1 | Améliorer middleware.ts | `src/middleware.ts` | 🔴 | ⬜ | Routes protégées |
| P2.3.2 | Créer ProtectedRoute component | `src/components/auth/ProtectedRoute.tsx` | 🔴 | ⬜ | Redirect OK |
| P2.3.3 | Protéger toutes API routes | `src/app/api/**/route.ts` | 🔴 | ⬜ | 401 si non auth |
| P2.3.4 | Créer hook useAuth | `src/hooks/useAuth.ts` | 🔴 | ⬜ | Hook fonctionne |
| P2.3.5 | Créer hook usePermission | `src/hooks/usePermission.ts` | 🟡 | ⬜ | Permissions OK |

### P2.4 - RBAC (Role-Based Access Control)

| ID | Tâche | Fichiers | Priorité | Statut | Validation |
|----|-------|----------|----------|--------|------------|
| P2.4.1 | Définir permissions par rôle | `src/lib/permissions.ts` | 🔴 | ⬜ | Config complète |
| P2.4.2 | Implémenter vérification permissions | `src/lib/permissions.ts` | 🔴 | ⬜ | Vérif OK |
| P2.4.3 | Appliquer RBAC dans UI | Tous composants | 🔴 | ⬜ | UI adaptée |

**Dépendances:** P0, P1  
**Critère de succès:** Auth complète, routes protégées, RBAC fonctionnel

---

## PHASE 3: AMÉLIORATION MODULES EXISTANTS

### P3.1 - Module Utilisateurs

| ID | Tâche | Fichiers | Priorité | Statut | Validation |
|----|-------|----------|----------|--------|------------|
| P3.1.1 | Implémenter upload photo profil | `src/app/api/profile/upload-photo/route.ts` | 🟡 | ⬜ | Upload OK |
| P3.1.2 | Créer composant PhotoUpload | `src/components/profile/PhotoUpload.tsx` | 🟡 | ⬜ | UI fonctionne |
| P3.1.3 | Implémenter changement password | `src/app/api/profile/change-password/route.ts` | 🔴 | ⬜ | Password changé |
| P3.1.4 | Créer page profil utilisateur | `src/app/profile/page.tsx` | 🔴 | ⬜ | Profil complet |
| P3.1.5 | Ajouter gestion statuts users | `src/app/api/users/status/route.ts` | 🟡 | ⬜ | Statuts OK |

### P3.2 - Module Projets

| ID | Tâche | Fichiers | Priorité | Statut | Validation |
|----|-------|----------|----------|--------|------------|
| P3.2.1 | Ajouter model ProjectMember | `prisma/schema.prisma` | 🔴 | ⬜ | Model créé |
| P3.2.2 | API gestion membres projet | `src/app/api/projects/members/route.ts` | 🔴 | ⬜ | CRUD membres |
| P3.2.3 | Composant MemberManager | `src/components/projects/MemberManager.tsx` | 🔴 | ⬜ | UI fonctionne |
| P3.2.4 | Calcul progression auto | `src/lib/project-utils.ts` | 🟡 | ⬜ | % correct |
| P3.2.5 | Ajouter model ProjectFile | `prisma/schema.prisma` | 🟡 | ⬜ | Model créé |
| P3.2.6 | API upload fichiers projet | `src/app/api/projects/files/route.ts` | 🟡 | ⬜ | Upload OK |
| P3.2.7 | Composant FileUpload | `src/components/projects/FileUpload.tsx` | 🟡 | ⬜ | UI fonctionne |

### P3.3 - Module Tâches

| ID | Tâche | Fichiers | Priorité | Statut | Validation |
|----|-------|----------|----------|--------|------------|
| P3.3.1 | Ajouter model Subtask | `prisma/schema.prisma` | 🟡 | ⬜ | Model créé |
| P3.3.2 | API sous-tâches | `src/app/api/tasks/subtasks/route.ts` | 🟡 | ⬜ | CRUD OK |
| P3.3.3 | Composant SubtaskList | `src/components/tasks/SubtaskList.tsx` | 🟡 | ⬜ | UI fonctionne |
| P3.3.4 | Ajouter model TimeEntry | `prisma/schema.prisma` | 🟡 | ⬜ | Model créé |
| P3.3.5 | API time tracking | `src/app/api/tasks/time-tracking/route.ts` | 🟡 | ⬜ | Tracking OK |
| P3.3.6 | Composant TimeTracker | `src/components/tasks/TimeTracker.tsx` | 🟡 | ⬜ | Timer OK |

### P3.4 - Module Planning

| ID | Tâche | Fichiers | Priorité | Statut | Validation |
|----|-------|----------|----------|--------|------------|
| P3.4.1 | Améliorer FullCalendar config | `src/components/calendar/FullCalendarWrapper.tsx` | 🔴 | ⬜ | Toutes vues OK |
| P3.4.2 | Implémenter drag & drop | `src/components/calendar/FullCalendarWrapper.tsx` | 🟡 | ⬜ | D&D fonctionne |
| P3.4.3 | API update événements | `src/app/api/planning/events/route.ts` | 🔴 | ⬜ | Update OK |
| P3.4.4 | Export PDF planning | `src/app/api/planning/export/route.ts` | 🟡 | ⬜ | PDF généré |

**Dépendances:** P2  
**Critère de succès:** Modules enrichis et fonctionnels

---

## PHASE 4: NOUVELLES FONCTIONNALITÉS

### P4.1 - Système Notifications

| ID | Tâche | Fichiers | Priorité | Statut | Validation |
|----|-------|----------|----------|--------|------------|
| P4.1.1 | Ajouter model Notification | `prisma/schema.prisma` | 🟡 | ⬜ | Model créé |
| P4.1.2 | API notifications | `src/app/api/notifications/route.ts` | 🟡 | ⬜ | CRUD OK |
| P4.1.3 | Service notifications | `src/lib/notification-service.ts` | 🟡 | ⬜ | Service OK |
| P4.1.4 | Composant NotificationBell | `src/components/notifications/NotificationBell.tsx` | 🟡 | ⬜ | UI fonctionne |
| P4.1.5 | Centre de notifications | `src/components/notifications/NotificationCenter.tsx` | 🟡 | ⬜ | Liste OK |

### P4.2 - Rapports Avancés

| ID | Tâche | Fichiers | Priorité | Statut | Validation |
|----|-------|----------|----------|--------|------------|
| P4.2.1 | Service génération PDF | `src/lib/pdf-generator.ts` | 🟡 | ⬜ | PDF créé |
| P4.2.2 | API génération PDF | `src/app/api/reports/generate-pdf/route.ts` | 🟡 | ⬜ | Endpoint OK |
| P4.2.3 | Service génération Excel | `src/lib/excel-generator.ts` | 🟡 | ⬜ | Excel créé |
| P4.2.4 | API génération Excel | `src/app/api/reports/generate-excel/route.ts` | 🟡 | ⬜ | Endpoint OK |
| P4.2.5 | Composant ReportBuilder | `src/components/reports/ReportBuilder.tsx` | 🟡 | ⬜ | UI fonctionne |

### P4.3 - Dashboard Amélioré

| ID | Tâche | Fichiers | Priorité | Statut | Validation |
|----|-------|----------|----------|--------|------------|
| P4.3.1 | Créer widgets personnalisables | `src/components/dashboard/widgets/*` | 🔵 | ⬜ | Widgets OK |
| P4.3.2 | Système drag & drop widgets | `src/components/dashboard/WidgetGrid.tsx` | 🔵 | ⬜ | D&D OK |
| P4.3.3 | API KPIs temps réel | `src/app/api/dashboard/kpis/route.ts` | 🟡 | ⬜ | KPIs OK |

**Dépendances:** P3  
**Critère de succès:** Notifications + Rapports fonctionnels

---

## PHASE 5: UX/UI & PERFORMANCE

### P5.1 - Design System

| ID | Tâche | Fichiers | Priorité | Statut | Validation |
|----|-------|----------|----------|--------|------------|
| P5.1.1 | Créer design tokens | `src/styles/design-tokens.css` | 🔴 | ⬜ | Tokens définis |
| P5.1.2 | Unifier palette couleurs | `tailwind.config.ts` | 🔴 | ⬜ | Palette cohérente |
| P5.1.3 | Standardiser composants UI | `src/components/ui/*` | 🔴 | ⬜ | Composants OK |
| P5.1.4 | Améliorer animations | Tous composants | 🟡 | ⬜ | Animations fluides |

### P5.2 - Responsive Design

| ID | Tâche | Fichiers | Priorité | Statut | Validation |
|----|-------|----------|----------|--------|------------|
| P5.2.1 | Optimiser mobile admin | `src/app/admin/**` | 🔴 | ⬜ | Mobile OK |
| P5.2.2 | Optimiser mobile TeamHead | `src/app/TeamHead/**` | 🔴 | ⬜ | Mobile OK |
| P5.2.3 | Optimiser mobile Employee | `src/app/employees/**` | 🔴 | ⬜ | Mobile OK |
| P5.2.4 | Menu hamburger fonctionnel | `src/components/sidebar.tsx` | 🔴 | ⬜ | Menu OK |

### P5.3 - Performance

| ID | Tâche | Fichiers | Priorité | Statut | Validation |
|----|-------|----------|----------|--------|------------|
| P5.3.1 | Implémenter pagination | Tous composants listes | 🔴 | ⬜ | Pagination OK |
| P5.3.2 | Optimiser requêtes Prisma | `src/app/api/**` | 🔴 | ⬜ | Requêtes rapides |
| P5.3.3 | Lazy loading composants | Tous composants lourds | 🟡 | ⬜ | Lazy OK |
| P5.3.4 | Optimiser images | Toutes images | 🟡 | ⬜ | Images optimisées |

### P5.4 - Gestion Erreurs

| ID | Tâche | Fichiers | Priorité | Statut | Validation |
|----|-------|----------|----------|--------|------------|
| P5.4.1 | Créer Error Boundary | `src/components/ErrorBoundary.tsx` | 🔴 | ⬜ | Erreurs catchées |
| P5.4.2 | Créer pages erreur | `src/app/error.tsx`, `src/app/not-found.tsx` | 🔴 | ⬜ | Pages OK |
| P5.4.3 | Schémas validation Zod | `src/lib/validation-schemas.ts` | 🔴 | ⬜ | Validation OK |
| P5.4.4 | Toast notifications | Tous composants | 🔴 | ⬜ | Toasts OK |

**Dépendances:** P4  
**Critère de succès:** UI cohérente, responsive, performante

---

## PHASE 6: FONCTIONNALITÉS AVANCÉES

### P6.1 - Recherche Avancée

| ID | Tâche | Fichiers | Priorité | Statut | Validation |
|----|-------|----------|----------|--------|------------|
| P6.1.1 | API recherche globale | `src/app/api/search/route.ts` | 🟡 | ⬜ | Recherche OK |
| P6.1.2 | Composant GlobalSearch | `src/components/search/GlobalSearch.tsx` | 🟡 | ⬜ | UI fonctionne |
| P6.1.3 | Filtres avancés | `src/components/search/AdvancedFilters.tsx` | 🟡 | ⬜ | Filtres OK |

### P6.2 - Import/Export

| ID | Tâche | Fichiers | Priorité | Statut | Validation |
|----|-------|----------|----------|--------|------------|
| P6.2.1 | API import Excel | `src/app/api/import/excel/route.ts` | 🟡 | ⬜ | Import OK |
| P6.2.2 | Composant ExcelImporter | `src/components/import/ExcelImporter.tsx` | 🟡 | ⬜ | UI fonctionne |
| P6.2.3 | API export données | `src/app/api/export/route.ts` | 🟡 | ⬜ | Export OK |

### P6.3 - Audit & Historique

| ID | Tâche | Fichiers | Priorité | Statut | Validation |
|----|-------|----------|----------|--------|------------|
| P6.3.1 | Ajouter model AuditLog | `prisma/schema.prisma` | 🟡 | ⬜ | Model créé |
| P6.3.2 | Service audit logger | `src/lib/audit-logger.ts` | 🟡 | ⬜ | Logs créés |
| P6.3.3 | API audit | `src/app/api/audit/route.ts` | 🟡 | ⬜ | API OK |

**Dépendances:** P5  
**Critère de succès:** Recherche, import/export, audit fonctionnels

---

## PHASE 7: TESTS & QUALITÉ

### P7.1 - Tests Unitaires

| ID | Tâche | Fichiers | Priorité | Statut | Validation |
|----|-------|----------|----------|--------|------------|
| P7.1.1 | Configurer Jest | `jest.config.js` | 🔴 | ⬜ | Jest OK |
| P7.1.2 | Tests composants critiques | `__tests__/components/*` | 🔴 | ⬜ | Tests passent |
| P7.1.3 | Tests hooks | `__tests__/hooks/*` | 🟡 | ⬜ | Tests passent |
| P7.1.4 | Tests utils | `__tests__/lib/*` | 🟡 | ⬜ | Tests passent |

### P7.2 - Tests Intégration

| ID | Tâche | Fichiers | Priorité | Statut | Validation |
|----|-------|----------|----------|--------|------------|
| P7.2.1 | Tests API routes | `__tests__/api/*` | 🔴 | ⬜ | Tests passent |
| P7.2.2 | Tests auth flow | `__tests__/auth/*` | 🔴 | ⬜ | Tests passent |
| P7.2.3 | Tests CRUD complets | `__tests__/integration/*` | 🟡 | ⬜ | Tests passent |

### P7.3 - Qualité Code

| ID | Tâche | Fichiers | Priorité | Statut | Validation |
|----|-------|----------|----------|--------|------------|
| P7.3.1 | Configurer ESLint strict | `.eslintrc.json` | 🔴 | ⬜ | Pas d'erreur |
| P7.3.2 | Configurer Prettier | `.prettierrc` | 🔴 | ⬜ | Code formaté |
| P7.3.3 | TypeScript strict mode | `tsconfig.json` | 🔴 | ⬜ | Pas d'erreur TS |
| P7.3.4 | Ajouter pre-commit hooks | `.husky/*` | 🟡 | ⬜ | Hooks OK |

**Dépendances:** P6  
**Critère de succès:** Coverage > 70%, pas d'erreur lint/TS

---

## PHASE 8: DÉPLOIEMENT

### P8.1 - Préparation

| ID | Tâche | Fichiers | Priorité | Statut | Validation |
|----|-------|----------|----------|--------|------------|
| P8.1.1 | Configurer .env.production | `.env.production` | 🔴 | ⬜ | Vars définies |
| P8.1.2 | Tester build production | - | 🔴 | ⬜ | Build OK |
| P8.1.3 | Préparer migration PostgreSQL | `prisma/schema.prisma` | 🔴 | ⬜ | Schema prêt |
| P8.1.4 | Documenter switch SQLite→PostgreSQL | `docs/DATABASE.md` | 🔴 | ⬜ | Doc claire |

### P8.2 - Déploiement Vercel

| ID | Tâche | Fichiers | Priorité | Statut | Validation |
|----|-------|----------|----------|--------|------------|
| P8.2.1 | Créer projet Vercel | - | 🔴 | ⬜ | Projet créé |
| P8.2.2 | Configurer variables env | - | 🔴 | ⬜ | Vars OK |
| P8.2.3 | Connecter PostgreSQL/Supabase | - | 🔴 | ⬜ | DB connectée |
| P8.2.4 | Premier déploiement | - | 🔴 | ⬜ | App en ligne |
| P8.2.5 | Configurer domaine | - | 🟡 | ⬜ | Domaine OK |

### P8.3 - CI/CD

| ID | Tâche | Fichiers | Priorité | Statut | Validation |
|----|-------|----------|----------|--------|------------|
| P8.3.1 | Créer workflow GitHub Actions | `.github/workflows/ci.yml` | 🟡 | ⬜ | CI OK |
| P8.3.2 | Tests automatiques | `.github/workflows/ci.yml` | 🟡 | ⬜ | Tests passent |
| P8.3.3 | Déploiement auto | `.github/workflows/deploy.yml` | 🟡 | ⬜ | Deploy auto |

**Dépendances:** P7  
**Critère de succès:** App déployée et accessible

---

## PHASE 9: DOCUMENTATION

### P9.1 - Documentation Technique

| ID | Tâche | Fichiers | Priorité | Statut | Validation |
|----|-------|----------|----------|--------|------------|
| P9.1.1 | Documenter architecture | `docs/ARCHITECTURE.md` | 🔴 | ⬜ | Doc complète |
| P9.1.2 | Documenter API | `docs/API.md` | 🔴 | ⬜ | Endpoints doc |
| P9.1.3 | Guide déploiement | `docs/DEPLOYMENT.md` | 🔴 | ⬜ | Guide clair |
| P9.1.4 | Guide contribution | `CONTRIBUTING.md` | 🟡 | ⬜ | Guide OK |

### P9.2 - Documentation Utilisateur

| ID | Tâche | Fichiers | Priorité | Statut | Validation |
|----|-------|----------|----------|--------|------------|
| P9.2.1 | Manuel utilisateur Admin | `docs/USER_GUIDE_ADMIN.md` | 🔴 | ⬜ | Manuel complet |
| P9.2.2 | Manuel utilisateur TeamHead | `docs/USER_GUIDE_TEAMHEAD.md` | 🔴 | ⬜ | Manuel complet |
| P9.2.3 | Manuel utilisateur Employee | `docs/USER_GUIDE_EMPLOYEE.md` | 🔴 | ⬜ | Manuel complet |
| P9.2.4 | FAQ | `docs/FAQ.md` | 🟡 | ⬜ | FAQ complète |
| P9.2.5 | Changelog | `CHANGELOG.md` | 🔴 | ⬜ | Changelog OK |

**Dépendances:** P8  
**Critère de succès:** Documentation complète et claire

---

## 📊 RÉSUMÉ PAR PHASE

| Phase | Tâches Totales | Priorité Haute | Priorité Moyenne | Priorité Basse |
|-------|----------------|----------------|------------------|----------------|
| P0 | 7 | 7 | 0 | 0 |
| P1 | 13 | 7 | 6 | 0 |
| P2 | 17 | 13 | 4 | 0 |
| P3 | 19 | 8 | 11 | 0 |
| P4 | 13 | 0 | 11 | 2 |
| P5 | 17 | 13 | 4 | 0 |
| P6 | 9 | 0 | 9 | 0 |
| P7 | 11 | 7 | 4 | 0 |
| P8 | 11 | 8 | 3 | 0 |
| P9 | 9 | 6 | 3 | 0 |
| **TOTAL** | **126** | **69** | **55** | **2** |

---

## ✅ CHECKLIST VALIDATION LOCALE (SQLite)

### Tests Fonctionnels Obligatoires

- [ ] **Authentification**
  - [ ] Login Admin
  - [ ] Login TeamHead
  - [ ] Login Employee
  - [ ] Logout
  - [ ] Session persistante

- [ ] **CRUD Admin**
  - [ ] Utilisateurs (Create, Read, Update, Delete)
  - [ ] Départements (CRUD)
  - [ ] Types de projets (CRUD)
  - [ ] Projets (CRUD)
  - [ ] Tâches (CRUD)
  - [ ] Absences (CRUD)
  - [ ] Permissions (CRUD)
  - [ ] Retards (CRUD)

- [ ] **Dashboard**
  - [ ] Statistiques affichées
  - [ ] Graphiques chargés
  - [ ] Données temps réel

- [ ] **Planning**
  - [ ] Calendrier affiché
  - [ ] Événements visibles
  - [ ] Création événement
  - [ ] Modification événement
  - [ ] Suppression événement

- [ ] **Rapports**
  - [ ] Liste rapports
  - [ ] Création rapport
  - [ ] Visualisation rapport

- [ ] **Responsive**
  - [ ] Mobile (< 768px)
  - [ ] Tablet (768-1024px)
  - [ ] Desktop (> 1024px)

---

## 🚨 RISQUES & MITIGATION

| Risque | Impact | Probabilité | Mitigation |
|--------|--------|-------------|------------|
| Incompatibilité SQLite/PostgreSQL | 🔴 Élevé | 🟡 Moyen | Tester migration tôt, documenter différences |
| Régression lors fusion | 🔴 Élevé | 🔴 Élevé | Tests systématiques, migration progressive |
| Performance SQLite | 🟡 Moyen | 🟡 Moyen | Limiter données seed, optimiser requêtes |
| Complexité Prisma | 🟡 Moyen | 🔵 Faible | Documentation Prisma, exemples |
| Dépassement délais | 🟡 Moyen | 🔴 Élevé | Prioriser P0-P2, reporter P6 si besoin |

---

## 🎯 PROCHAINES ACTIONS IMMÉDIATES

1. **Commencer P0.1.1** - Modifier schema.prisma pour SQLite
2. **Créer .env.local** avec DATABASE_URL SQLite
3. **Générer migration** et fichier dev.db
4. **Tester connexion** SQLite
5. **Créer seed** avec données test
6. **Valider** que l'app démarre

---

## 📈 SUIVI PROGRESSION

**Mise à jour:** Quotidienne  
**Format:** Mettre à jour les statuts (⬜ → 🟦 → ✅)  
**Reporting:** Hebdomadaire (% completion par phase)

**Formule progression:**
```
Progression = (Tâches ✅ / Total tâches) × 100
```

---

**Date création:** 2026-01-08  
**Dernière mise à jour:** 2026-01-08  
**Version:** 1.0
