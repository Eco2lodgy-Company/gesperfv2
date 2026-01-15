import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

const prisma = new PrismaClient();
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const permissions = await prisma.permission.findMany({
      include: {
        user: {
          select: {
            nom_complet: true,
            matricule: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json(permissions, { status: 200 });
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
