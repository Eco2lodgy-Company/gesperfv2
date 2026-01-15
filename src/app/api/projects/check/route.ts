import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { id_projet } = body;

    if (!id_projet) {
      return NextResponse.json({ error: "Le champ 'id_projet' est obligatoire." }, { status: 400 });
    }

    // Vérification de l'existence du projet avec Prisma
    const projet = await prisma.projet.findUnique({
      where: { id: id_projet }, // Assurez-vous que la clé primaire est bien "id"
      select: { id: true }, // Sélectionne uniquement l'ID
    });

    if (!projet) {
      return NextResponse.json({ exists: false, message: 'Projet non trouvé.' }, { status: 404 });
    }

    return NextResponse.json({ exists: true, message: 'Projet trouvé.' }, { status: 200 });
  } catch (error) {
    console.error('Erreur serveur :', error);
    return NextResponse.json({ error: 'Erreur serveur'}, { status: 500 });
  }
}
