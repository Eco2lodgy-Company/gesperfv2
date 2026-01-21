'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

// Variable globale pour stocker la promesse de vérification en cours (deduplication)
let sharedVerifyPromise: Promise<any> | null = null;

interface UseAuthOptions {
    requiredRole?: 'admin' | 'resp' | 'employee' | string[];
    redirectTo?: string;
}

interface AuthState {
    isAuthenticated: boolean;
    isLoading: boolean;
    userId: string | null;
    role: string | null;
}

/**
 * Hook personnalisé pour gérer l'authentification côté client
 * Vérifie la session et redirige si nécessaire
 */
export function useAuth(options: UseAuthOptions = {}) {
    const router = useRouter();
    const [authState, setAuthState] = useState<AuthState>({
        isAuthenticated: false,
        isLoading: true,
        userId: null,
        role: null,
    });

    const requiredRoleStr = Array.isArray(options.requiredRole)
        ? JSON.stringify(options.requiredRole)
        : options.requiredRole;

    useEffect(() => {
        let isMounted = true;

        const checkAuth = async () => {
            try {
                // Déduplication des requêtes de vérification
                if (!sharedVerifyPromise) {
                    sharedVerifyPromise = fetch('/gesperf/api/auth/verify', {
                        method: 'GET',
                        credentials: 'include',
                        headers: { 'Cache-Control': 'no-cache' }
                    }).then(async (res) => {
                        if (!res.ok) {
                            sharedVerifyPromise = null; // Reset pour permettre de réessayer plus tard
                            return { ok: false };
                        }
                        const data = await res.json();
                        // On garde la promesse résolue un court instant ou on la reset
                        // Pour ce cas, on reset après un petit délai pour permettre d'autres appels si besoin
                        setTimeout(() => { sharedVerifyPromise = null; }, 2000);
                        return { ok: true, data };
                    }).catch(err => {
                        sharedVerifyPromise = null;
                        throw err;
                    });
                }

                const result = await sharedVerifyPromise;

                if (!isMounted) return;

                if (!result.ok) {
                    // Session invalide ou expirée
                    setAuthState({
                        isAuthenticated: false,
                        isLoading: false,
                        userId: null,
                        role: null,
                    });

                    // Rediriger vers la page de connexion
                    const redirectPath = options.redirectTo || '/login';
                    router.push(redirectPath);
                    return;
                }

                const { userId, role } = result.data;

                // Vérifier le rôle si spécifié
                if (options.requiredRole) {
                    const allowedRoles = Array.isArray(options.requiredRole)
                        ? options.requiredRole
                        : [options.requiredRole];

                    if (!allowedRoles.map(r => r.toLowerCase()).includes(role?.toLowerCase())) {
                        // Rôle non autorisé, rediriger vers la page de connexion
                        router.push('/gesperf/login');
                        return;
                    }
                }

                if (isMounted) {
                    setAuthState({
                        isAuthenticated: true,
                        isLoading: false,
                        userId,
                        role,
                    });
                }
            } catch (error) {
                console.error('Erreur lors de la vérification de l\'authentification:', error);
                if (isMounted) {
                    setAuthState({
                        isAuthenticated: false,
                        isLoading: false,
                        userId: null,
                        role: null,
                    });

                    // Rediriger vers la page de connexion en cas d'erreur
                    const redirectPath = options.redirectTo || '/login';
                    router.push(redirectPath);
                }
            }
        };

        checkAuth();

        return () => {
            isMounted = false;
        };
    }, [router, requiredRoleStr, options.redirectTo]);

    return authState;
}

/**
 * Hook simplifié pour vérifier uniquement si l'utilisateur est connecté
 */
export function useRequireAuth() {
    return useAuth({ redirectTo: '/login' });
}

/**
 * Hook pour vérifier le rôle admin
 */
export function useRequireAdmin() {
    return useAuth({ requiredRole: 'admin', redirectTo: '/login' });
}

/**
 * Hook pour vérifier le rôle responsable
 */
export function useRequireTeamHead() {
    return useAuth({ requiredRole: ['resp', 'teamHead'], redirectTo: '/login' });
}

/**
 * Hook pour vérifier le rôle employé
 */
export function useRequireEmployee() {
    return useAuth({ requiredRole: ['employee', 'user'], redirectTo: '/login' });
}
