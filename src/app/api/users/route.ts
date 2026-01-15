import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const users = await prisma.user.findMany({
      orderBy: { id: 'asc' }, // Sorting by user ID
      include: {
        departement: {
          select: {
            titre: true, // Fetch only the title (name) of the department
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: users,
    });
  } catch (error: any) {
    console.error('Erreur lors de la récupération des utilisateurs:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Erreur lors de la récupération des utilisateurs',
        error: error.message,
      },
      { status: 500 }
    );
  }
}
