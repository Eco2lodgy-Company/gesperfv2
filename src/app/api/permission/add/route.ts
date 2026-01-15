import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { id_user, datedebut, datefin, motif, status } = body;

    if (!id_user || !datedebut || !datefin) {
      return NextResponse.json(
        { error: "Les champs 'id_user', 'datedebut' et 'datefin' sont obligatoires." },
        { status: 400 }
      );
    }

    const newPermission = await prisma.permission.create({
      data: {
        id_user,
        datedebut: new Date(datedebut),
        datefin: new Date(datefin),
        motif: motif || null, // Permet de gérer un champ optionnel
        status: status || 'pending', // Définir une valeur par défaut si non fourni
      },
    });

    return NextResponse.json(newPermission, { status: 201 });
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
