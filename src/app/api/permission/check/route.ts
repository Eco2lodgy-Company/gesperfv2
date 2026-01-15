import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { id_user, datedebut, datefin } = body;

    if (!id_user || !datedebut || !datefin) {
      return NextResponse.json(
        { error: "Les champs 'id_user', 'datedebut' et 'datefin' sont obligatoires." },
        { status: 400 }
      );
    }

    // Vérifier si une permission existe pour l'utilisateur dans la plage de dates
    const existingPermissions = await prisma.permission.findMany({
      where: {
        id_user,
        OR: [{ datedebut: { gte: new Date(datedebut) } }, { datefin: { lte: new Date(datefin) } }],
      },
    });

    if (existingPermissions.length === 0) {
      return NextResponse.json({ exists: false }, { status: 404 });
    }

    return NextResponse.json({ exists: true, data: existingPermissions }, { status: 200 });
  } catch (error: unknown) {
    console.error('Erreur serveur :', error);

    if (error instanceof Error) {
      return NextResponse.json(
        { error: 'Erreur serveur', details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ error: 'Erreur serveur inconnue' }, { status: 500 });
  }
}
