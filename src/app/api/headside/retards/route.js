import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    const { employe, date, minutes, motif } = await request.json();

    // Vérification des données
    if (!employe || !date || !minutes || !motif) {
      return NextResponse.json({ message: 'Tous les champs sont requis' }, { status: 400 });
    }

    // Conversion des valeurs en types appropriés
    const userId = parseInt(employe);
    const tempsMinutes = parseInt(minutes);

    // Validation des conversions
    if (isNaN(userId) || isNaN(tempsMinutes)) {
      return NextResponse.json({
        message: 'Les valeurs employé et minutes doivent être des nombres valides'
      }, { status: 400 });
    }

    console.log('Creating retard:', { userId, date, tempsMinutes, motif });

    // Insertion des données dans la table "retard"
    const newRetard = await prisma.retard.create({
      data: {
        id_user: userId,
        date_retard: new Date(date),
        motif: motif,
        temps: tempsMinutes,
      },
    });

    return NextResponse.json(newRetard, { status: 200 });
  } catch (error) {
    console.error("Erreur lors de l'ajout du retard :", error);

    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }

    return NextResponse.json({ message: 'Erreur serveur inconnue' }, { status: 500 });
  }
}

export async function GET() {
  try {
    // Récupération des retards avec Prisma
    const retards = await prisma.$queryRaw`
        SELECT *
        FROM get_retards()
    `;
    return NextResponse.json(retards, { status: 200 });
  } catch (error) {
    console.error('Erreur lors de la récupération des retards :', error);

    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ error: 'Erreur serveur inconnue' }, { status: 500 });
  }
}
