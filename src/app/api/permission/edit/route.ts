import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

const prisma = new PrismaClient();

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { id_p, datedebut, datefin, motif, status } = body;

    if (!id_p) {
      return NextResponse.json({ error: "Le champ 'id_p' est obligatoire." }, { status: 400 });
    }

    // Vérifier si la permission existe
    const existingPermission = await prisma.permission.findUnique({
      where: { id: id_p },
    });

    if (!existingPermission) {
      return NextResponse.json({ error: 'Permission non trouvée.' }, { status: 404 });
    }

    // Mise à jour de la permission
    const updatedPermission = await prisma.permission.update({
      where: { id: id_p },
      data: {
        datedebut,
        datefin,
        motif,
        status,
      },
    });

    return NextResponse.json(updatedPermission, { status: 200 });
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
