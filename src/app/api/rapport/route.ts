import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

const prisma = new PrismaClient();
export const dynamic = 'force-dynamic';

// 📌 Récupérer tous les rapports
export async function GET() {
  try {
    const rapports = await prisma.rapport.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            nom_complet: true,
          }
        }
      }
    });

    return NextResponse.json({ success: true, data: rapports }, { status: 200 });
  } catch (error) {
    console.error('Erreur lors de la récupération des rapports:', error);
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}
