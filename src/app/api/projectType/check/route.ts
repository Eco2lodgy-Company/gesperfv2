import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    // Lire le corps de la requête
    const body = await req.json();
    const { id_type } = body;

    if (!id_type) {
      return NextResponse.json({ error: "Le champ 'id_type' est obligatoire." }, { status: 400 });
    }

    // Rechercher le type correspondant
    const typeProjet = await prisma.typeProjet.findUnique({
      where: { id: id_type },
    });

    if (!typeProjet) {
      return NextResponse.json({ error: 'Aucun type trouvé avec cet ID.' }, { status: 404 });
    }

    return NextResponse.json(typeProjet, { status: 200 });
  } catch (error: any) {
    console.error('Erreur serveur :', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
