import { NextResponse } from 'next/server';
import { requireAuth } from '@/app/utils/auth';
import prisma from '@/lib/prisma';

export async function GET(req, { params }) {
  // Vérifier l'authentification
  const authResult = await requireAuth(req, ['user', 'employee', 'resp', 'admin']);

  // Si ce n'est pas une session valide, retourner l'erreur
  if (authResult instanceof NextResponse) {
    return authResult;
  }

  const { session } = authResult;
  const userId = parseInt(params.userId, 10);

  if (isNaN(userId)) {
    return NextResponse.json(
      { error: 'User ID is required and must be a valid number' },
      { status: 400 }
    );
  }

  try {
    const now = Math.floor(Date.now() / 1000); // Timestamp UNIX en secondes

    const data = await prisma.tache.count({
      where: {
        id_user: userId,
        echeance: {
          lt: now, // Comparaison correcte avec l'heure actuelle en secondes
        },
        status: {
          notIn: ['Annulé', 'Terminé'], // Exclure les tâches annulées et terminées
        },
      },
    });
    return NextResponse.json({ data }, { status: 200 });
  } catch (err) {
    console.error('Erreur lors de la récupération des tâches en retard:', err);
    return NextResponse.json(
      { error: err.message || 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
