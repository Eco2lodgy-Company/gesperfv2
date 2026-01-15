import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

const prisma = new PrismaClient();

export async function POST(request) {
  try {
    const { motif, datedebut, datefin, type, id_user } = await request.json();

    // Vérification des données
    if (!motif || !datedebut || !datefin || !type || !id_user) {
      console.log(motif, datedebut, datefin, type, id_user);
      return NextResponse.json({ message: 'Tous les champs sont requis' }, { status: 400 });
    }

    // Insertion des données dans la table "permissions"
    const permission = await prisma.permission.create({
      data: {
        id_user: Number(id_user),
        datedebut: new Date(datedebut),
        datefin: new Date(datefin),
        type,
        status:'En attente',
        motif,
      },
    });

    // Renvoie une réponse avec les données insérées
    return NextResponse.json(permission, { status: 200 });
  } catch (error) {
    console.error("Erreur lors de l'enregistrement de la permission :", error);

    return NextResponse.json(
      { message: error instanceof Error ? error.message : 'Erreur inconnue' },
      { status: 500 }
    );
  }
}
