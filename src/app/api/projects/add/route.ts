import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { project_name, project_type, partenaire, echeance, departement, chef_projet, status } = body;

    // Vérification des champs requis
    if (!project_name || !project_type || !partenaire || !echeance || !chef_projet) {
      return NextResponse.json({ error: 'Tous les champs sont obligatoires' }, { status: 400 });
    }

    // Vérification et conversion des valeurs numériques
    const typeId = Number(project_type);
    const chefId = Number(chef_projet);
    const dueDate = Number(echeance);
    const departementId = Number(departement);
    if (isNaN(typeId) || isNaN(chefId) || isNaN(dueDate) || isNaN(departementId)) {
      return NextResponse.json(
        {
          error:
            "Les champs 'project_type', 'echeance' et 'chef_projet' doivent être des nombres valides.",
        },
        { status: 400 }
      );
    }

    // Insertion dans la base de données
    const newProject = await prisma.projet.create({
      data: {
        name: project_name,
        typeId: typeId,
        partenaire,
        echeance: dueDate,
        departementId,
        chefId,
        status,
      },
    });

    return NextResponse.json({ data: newProject }, { status: 201 });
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
