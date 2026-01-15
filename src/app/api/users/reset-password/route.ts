import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcrypt';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/app/utils/auth';

const DEFAULT_PASSWORD = 'Password123!';

export async function POST(request: NextRequest) {
    try {
        // Vérifier que l'utilisateur est admin
        const authResult = await requireAuth(request, ['admin']);

        if (authResult instanceof NextResponse) {
            return authResult;
        }

        const { userId } = await request.json();

        if (!userId) {
            return NextResponse.json(
                { error: 'ID utilisateur requis' },
                { status: 400 }
            );
        }

        // Vérifier que l'utilisateur existe
        const user = await prisma.user.findUnique({
            where: { id: parseInt(userId) },
        });

        if (!user) {
            return NextResponse.json(
                { error: 'Utilisateur non trouvé' },
                { status: 404 }
            );
        }

        // Hasher le mot de passe par défaut
        const hashedPassword = await bcrypt.hash(DEFAULT_PASSWORD, 10);

        // Réinitialiser le mot de passe et débloquer le compte
        await prisma.user.update({
            where: { id: parseInt(userId) },
            data: {
                password: hashedPassword,
                failedLoginAttempts: 0,
                isBlocked: false,
                blockedAt: null,
            },
        });

        return NextResponse.json({
            message: 'Mot de passe réinitialisé avec succès',
            defaultPassword: DEFAULT_PASSWORD,
            userEmail: user.mail,
        });
    } catch (error) {
        console.error('Erreur lors de la réinitialisation du mot de passe:', error);
        return NextResponse.json(
            { error: 'Erreur lors de la réinitialisation du mot de passe' },
            { status: 500 }
        );
    }
}
