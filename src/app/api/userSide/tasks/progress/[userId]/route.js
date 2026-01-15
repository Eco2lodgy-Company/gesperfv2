import { NextResponse } from 'next/server';
import { requireAuth } from '@/app/utils/auth';
import prisma from '@/lib/prisma';

export async function GET(req, { params }) {
  // Vérifier l'authentification - accepter employee, user, resp
  const authResult = await requireAuth(req, ['user', 'employee', 'resp']);

  // Si ce n'est pas une session valide, retourner l'erreur
  if (authResult instanceof NextResponse) {
    return authResult;
  }

  const { session } = authResult;
  const userId = parseInt(params.userId);

  if (!userId) {
    return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
  }

  // Vérifier que l'utilisateur accède à ses propres données
  // Convertir les deux en nombres pour la comparaison
  const sessionUserId = parseInt(session.userId);
  if (sessionUserId !== userId) {
    return NextResponse.json(
      { error: 'Accès refusé', message: 'Vous ne pouvez accéder qu\'à vos propres données' },
      { status: 403 }
    );
  }

  try {
    // Compter le nombre de tâches en cours pour l'utilisateur spécifié
    const data = await prisma.tache.count({
      where: {
        id_user: userId,
        status: 'En cours',
      },
    });

    return NextResponse.json({ data }, { status: 200 });
  } catch (err) {
    console.error('Erreur lors de la récupération des tâches en cours:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
