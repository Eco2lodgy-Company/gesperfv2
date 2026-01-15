import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { id, type } = body;

    if (!id || !type) {
      return NextResponse.json(
        { error: "Les champs 'id' et 'type' sont obligatoires." },
        { status: 400 }
      );
    }

    const updatedType = await prisma.typeProjet.update({
      where: { id: parseInt(id) },
      data: { type },
    });

    return NextResponse.json(updatedType, { status: 200 });
  } catch (error: any) {
    console.error('Erreur serveur :', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
