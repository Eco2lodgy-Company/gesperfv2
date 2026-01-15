import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export interface SessionData {
    userId?: string;
    id?: string; // Support pour l'ancienne clé
    role: string;
    email?: string;
}

/**
 * Vérifie si l'utilisateur est authentifié en lisant le cookie de session
 * À utiliser dans les API routes
 */
export async function getSession(request?: NextRequest): Promise<SessionData | null> {
    try {
        const cookieStore = cookies();
        const sessionCookie = cookieStore.get('user_session');

        if (!sessionCookie?.value) {
            return null;
        }

        const decodedSession = decodeURIComponent(sessionCookie.value);
        const sessionData = JSON.parse(decodedSession) as SessionData;

        // Normaliser l'ID et le rôle
        const finalUserId = sessionData.userId || sessionData.id;
        const finalRole = (sessionData.role || 'employee').toLowerCase();

        if (!finalUserId) {
            return null;
        }

        return {
            ...sessionData,
            userId: finalUserId,
            role: finalRole as any
        };
    } catch (error) {
        console.error('Erreur lors de la lecture de la session:', error);
        return null;
    }
}

/**
 * Vérifie si l'utilisateur a le rôle requis
 */
export function hasRole(session: SessionData | null, allowedRoles: string[]): boolean {
    if (!session) return false;

    // Normaliser le rôle de la session et les rôles autorisés en minuscules
    const sessionRole = (session.role || '').toLowerCase();
    const normalizedAllowedRoles = allowedRoles.map(role => role.toLowerCase());

    // Vérifier si le rôle correspond
    return normalizedAllowedRoles.includes(sessionRole);
}

/**
 * Middleware pour protéger les routes API
 * Retourne une réponse d'erreur si l'utilisateur n'est pas authentifié
 */
export async function requireAuth(
    request: NextRequest,
    allowedRoles?: string[]
): Promise<{ session: SessionData } | NextResponse> {
    const session = await getSession(request);

    if (!session) {
        return NextResponse.json(
            { error: 'Non authentifié', message: 'Vous devez être connecté pour accéder à cette ressource' },
            { status: 401 }
        );
    }

    if (allowedRoles && !hasRole(session, allowedRoles)) {
        return NextResponse.json(
            { error: 'Accès refusé', message: "Vous n'avez pas les permissions nécessaires" },
            { status: 403 }
        );
    }

    return { session };
}

/**
 * Crée un cookie de session
 */
export function createSessionCookie(userId: string, role: string, email?: string): string {
    const sessionData: SessionData = {
        userId,
        role: role as 'admin' | 'resp' | 'employee',
        email,
    };
    return JSON.stringify(sessionData);
}
