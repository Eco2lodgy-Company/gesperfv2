import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(req, { params }) {
  const userId = parseInt(params.userId); // Vérifie que userId est bien récupéré et converti en entier

  if (isNaN(userId)) {
    return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
  }

  try {
    // Récupérer les permissions de l'utilisateur
    const permissions = await prisma.permission.findMany({
      where: {
        id_user: userId,
      },
    });

    /*if (permissions.length === 0) {
      return NextResponse.json(
        { message: 'Aucune permission trouvée pour cet utilisateur.' },
        { status: 404 }
      );
    }*/

    return NextResponse.json(permissions, { status: 200 });
  } catch (err) {
    console.error('Erreur lors de la récupération des permissions :', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
