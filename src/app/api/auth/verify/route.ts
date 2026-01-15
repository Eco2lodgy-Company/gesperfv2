import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/app/utils/auth';

export const dynamic = 'force-dynamic';

/**
 * API pour vérifier si l'utilisateur est authentifié
 * Utilisée par le hook useAuth côté client
 */
export async function GET(request: NextRequest) {
    try {
        const session = await getSession(request);

        if (!session) {
            return NextResponse.json(
                { error: 'Non authentifié', message: 'Session invalide ou expirée' },
                { status: 401 }
            );
        }

        return NextResponse.json({
            authenticated: true,
            userId: session.userId,
            role: session.role,
            email: session.email,
        });
    } catch (error) {
        console.error('Erreur lors de la vérification de la session:', error);
        return NextResponse.json(
            { error: 'Erreur serveur', message: 'Une erreur est survenue' },
            { status: 500 }
        );
    }
}
