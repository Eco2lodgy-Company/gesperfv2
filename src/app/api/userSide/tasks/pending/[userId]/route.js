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
  const userId = parseInt(params.userId);

  if (!userId) {
    return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
  }

  try {
    // Compter le nombre de tâches en attente pour l'utilisateur spécifié
    const data = await prisma.tache.count({
      where: {
        id_user: userId,
        status: 'En attente', // Filtre pour le statut 'pending'
      },
    });
    return NextResponse.json({ data }, { status: 200 });
  } catch (err) {
    console.error('Erreur lors de la récupération des tâches en attente:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
