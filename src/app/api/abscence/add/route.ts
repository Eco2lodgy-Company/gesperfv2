import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// 🔹 Ajouter une nouvelle absence
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { id_user, date_absence, motif } = body;

    if (!date_absence || !motif) {
      return NextResponse.json(
        { error: "Les champs 'date_absence' et 'motif' sont obligatoires." },
        { status: 400 }
      );
    }

    const newAbsence = await prisma.absence.create({
      data: { id_user, date_absence, motif },
    });

    return NextResponse.json(newAbsence, { status: 201 });
  } catch (error) {
    console.error('Erreur serveur :', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
