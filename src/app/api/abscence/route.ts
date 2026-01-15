import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

// 🔹 Récupérer toutes les absences
export async function GET() {
  try {
    const absences = await prisma.absence.findMany();
    return NextResponse.json(absences, { status: 200 });
  } catch (error) {
    console.error('Erreur serveur :', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
