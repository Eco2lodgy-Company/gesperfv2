import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(req, { params }) {
  const userId = parseInt(params.userId, 10);

  if (isNaN(userId)) {
    return NextResponse.json(
      { error: 'User ID is required and must be a number' },
      { status: 400 }
    );
  }

  try {
    // Vérifier que l'utilisateur est un responsable ou TeamHead et récupérer son département
    const respUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { departementId: true, role: true },
    });

    if (!respUser || (respUser.role !== 'resp' && respUser.role !== 'TeamHead')) {
      return NextResponse.json({ error: 'Unauthorized or user not found' }, { status: 403 });
    }

    if (!respUser.departementId) {
      return NextResponse.json({ error: 'User has no department assigned' }, { status: 400 });
    }

    // Récupérer les absences des utilisateurs du même département
    const absences = await prisma.absence.findMany({
      where: {
        user: {
          departementId: respUser.departementId, // Filtrer par département ID du responsable
        },
      },
      select: {
        user: {
          select: { nom_complet: true },
        },
        date_absence: true,
        motif: true,
      },
    });

    // Reformater les résultats pour correspondre à la structure de sortie attendue
    const formattedAbsences = absences.map((absence) => ({
      nom_complet: absence.user.nom_complet,
      date_absence: absence.date_absence,
      motif: absence.motif,
    }));

    return NextResponse.json(formattedAbsences, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
