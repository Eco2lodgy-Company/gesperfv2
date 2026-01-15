import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(request) {
  try {
    const { id_user } = await request.json();

    if (!id_user) {
      return NextResponse.json({ message: 'Erreur : ID utilisateur non trouvé' }, { status: 400 });
    }

    console.log('Utilisateur reçu:', id_user);

    // Insertion des logs
    const logEntry = await prisma.log.create({
      data: {
        userId: Number(id_user), // Convertir en nombre pour SQLite
      },
    });

    return NextResponse.json(logEntry, { status: 200 }); // Retourner la réponse avec l'entrée de log créée
  } catch (error) {
    console.error('Erreur serveur:', error);
    return NextResponse.json(
      { message: "Erreur lors de l'ajout aux logs", details: error.message },
      { status: 500 }
    );
  }
}
