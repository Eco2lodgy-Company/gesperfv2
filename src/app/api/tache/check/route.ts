import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';

// 📌 Rechercher une tâche par ID
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const id = body.id || body.id_tache;

    if (!id) {
      return NextResponse.json({ error: "L'identifiant de la tâche est obligatoire." }, { status: 400 });
    }

    const task = await prisma.tache.findUnique({
      where: { id: Number(id) },
    });

    if (!task) {
      return NextResponse.json({ error: 'Tâche non trouvée.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: task }, { status: 200 });
  } catch (error) {
    console.error('Erreur lors de la récupération de la tâche:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
