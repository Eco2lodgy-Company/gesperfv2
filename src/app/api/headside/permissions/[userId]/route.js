import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(req, { params }) {
  const userId = parseInt(params.userId);

  if (isNaN(userId)) {
    return NextResponse.json({ error: 'Invalid User ID' }, { status: 400 });
  }

  try {
    // 1. Get the TeamHead's department
    const teamHead = await prisma.user.findUnique({
      where: { id: userId },
      select: { departementId: true }
    });

    if (!teamHead || !teamHead.departementId) {
      return NextResponse.json({ error: 'Unauthorized or no department assigned' }, { status: 403 });
    }

    // 2. Get permissions for all users in the same department
    const permissions = await prisma.permission.findMany({
      where: {
        user: {
          departementId: teamHead.departementId
        }
      },
      include: {
        user: {
          select: {
            id: true,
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
  } catch (err) {
    console.error("Error fetching permissions:", err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
