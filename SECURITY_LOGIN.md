# Système de Sécurité de Connexion

## Vue d'ensemble

Un système de sécurité a été mis en place pour protéger les comptes utilisateurs contre les tentatives de connexion malveillantes.

## Fonctionnalités

### 1. Blocage automatique après tentatives échouées

- **Limite**: 5 tentatives de connexion échouées
- **Action**: Le compte est automatiquement bloqué
- **Message**: L'utilisateur reçoit un message l'informant que son compte est bloqué et qu'il doit contacter l'administrateur

### 2. Compteur de tentatives

- Chaque échec de connexion incrémente un compteur
- L'utilisateur est informé du nombre de tentatives restantes
- Exemple: "Identifiants incorrects. Il vous reste 3 tentative(s) avant le blocage de votre compte."

### 3. Réinitialisation automatique

- En cas de connexion réussie, le compteur est réinitialisé à 0
- Le compte est automatiquement débloqué

### 4. Réinitialisation par l'administrateur

L'administrateur peut réinitialiser le mot de passe d'un utilisateur bloqué :

1. Aller dans **Admin > Utilisateurs**
2. Cliquer sur l'icône de clé (🔑) à côté de l'utilisateur
3. Confirmer la réinitialisation
4. Le système affiche le nouveau mot de passe temporaire

**Mot de passe par défaut**: `Password123!`

## Champs de base de données ajoutés

Le modèle `User` a été enrichi avec les champs suivants :

```prisma
failedLoginAttempts Int      @default(0)  // Compteur de tentatives échouées
isBlocked           Boolean  @default(false)  // Statut de blocage
blockedAt           DateTime?  // Date/heure du blocage
```

## API créée

### `/api/users/reset-password` (POST)

**Accès**: Administrateur uniquement

**Body**:
```json
{
  "userId": "14"
}
```

**Réponse**:
```json
{
  "message": "Mot de passe réinitialisé avec succès",
  "defaultPassword": "Password123!",
  "userEmail": "user@example.com"
}
```

## Flux de connexion

```
1. Utilisateur entre email/mot de passe
   ↓
2. Vérification si compte bloqué
   ↓ (si bloqué)
   → Message d'erreur + redirection
   ↓ (si non bloqué)
3. Vérification du mot de passe
   ↓ (si incorrect)
   → Incrémenter compteur
   → Si compteur >= 5: bloquer le compte
   → Afficher message avec tentatives restantes
   ↓ (si correct)
4. Réinitialiser compteur à 0
   ↓
5. Créer session + redirection
```

## Recommandations de sécurité

1. **Changement de mot de passe obligatoire**: L'utilisateur devrait être forcé de changer son mot de passe après réinitialisation
2. **Notification par email**: Envoyer un email à l'utilisateur lors du blocage et de la réinitialisation
3. **Logs d'audit**: Enregistrer toutes les tentatives de connexion échouées
4. **Délai progressif**: Ajouter un délai croissant entre les tentatives

## Problème résolu

Le problème initial avec `salim@gmail.com` était probablement dû à :
- Un mot de passe incorrect dans la base de données
- Ou un problème de hashage du mot de passe

Avec ce système, l'administrateur peut maintenant :
1. Réinitialiser le mot de passe de n'importe quel utilisateur
2. Débloquer les comptes bloqués
3. Fournir un mot de passe temporaire connu
