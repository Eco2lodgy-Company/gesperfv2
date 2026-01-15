import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const { id_user } = await req.json();

    // Vérification des champs
    if (!id_user) {
      return NextResponse.json({ message: 'id est requis.' }, { status: 400 });
    }

    // Récupération de l'utilisateur avec Prisma
    const user = await prisma.users.findUnique({
      where: { id_user: Number(id_user) },
      select: {
        id_user: true,
        nom_complet: true,
      },
    });

    if (!user) {
      return NextResponse.json({ message: 'Utilisateur non trouvé.' }, { status: 404 });
    }

    // Connexion réussie, on renvoie l'utilisateur
    return NextResponse.json({
      message: 'Connexion réussie.',
      user,
    });
  } catch (error: unknown) {
    console.error('Erreur serveur :', error);

    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ error: 'Erreur serveur inconnue' }, { status: 500 });
  }
}
