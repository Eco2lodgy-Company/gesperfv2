import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

const prisma = new PrismaClient();

export async function GET(req, { params }) {
  const userId = parseInt(params.userId);

  if (!userId || isNaN(userId)) {
    return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
  }

  try {
    // Récupérer le dernier log de connexion pour cet utilisateur
    const lastLogin = await prisma.log.findFirst({
      where: {
        userId: userId,
      },
      orderBy: {
        loginAt: 'desc',
      },
      select: {
        loginAt: true,
      },
    });

    if (!lastLogin) {
      // Si aucun log trouvé, retourner la date de création de l'utilisateur
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { created_at: true, createdAt: true },
      });

      return NextResponse.json({
        loginAt: user?.createdAt || user?.created_at || new Date().toISOString()
      }, { status: 200 });
    }

    return NextResponse.json({ loginAt: lastLogin.loginAt }, { status: 200 });
  } catch (err) {
    console.error('Error fetching login logs:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}
