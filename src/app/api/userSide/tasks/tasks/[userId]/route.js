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
    // Récupérer les tâches par utilisateur
    const tasks = await prisma.tache.findMany({
      where: { id_user: userId },
      select: {
        id: true,
        libelle: true,
        niveau: true,
        priorite: true,
        status: true,
        echeance: true,
        datedebut: true,
        datefin: true,
        createdAt: true,
      },
    });

    // Transformation des champs selon les besoins
    const data = tasks.map((task) => ({
      id_tache: task.id,
      libelle: task.libelle,
      niveau:
        task.niveau === 1
          ? 'Facile'
          : task.niveau === 2
            ? 'Moyen'
            : task.niveau === 3
              ? 'Difficile'
              : 'Inconnu',
      priorite:
        task.priorite === 1
          ? 'Basse'
          : task.priorite === 2
            ? 'Moyenne'
            : task.priorite === 3
              ? 'Haute'
              : 'Inconnue',
      status: task.status ?? 'Inconnu',
      echeance: task.echeance,
      datedebut: task.datedebut ? task.datedebut.toLocaleDateString('fr-FR') : 'Non définie',
      datefin: task.datefin ? task.datefin.toLocaleDateString('fr-FR') : 'Non définie',
      created_at: task.createdAt, // Assurez-vous que le champ correspond à votre modèle
    }));

    return NextResponse.json({ data }, { status: 200 });
  } catch (err) {
    console.error('Erreur lors de la récupération des tâches par utilisateur:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
