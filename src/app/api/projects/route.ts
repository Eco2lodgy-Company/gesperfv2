import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    // Récupérer tous les projets
    const projets = await prisma.projet.findMany({
      orderBy: { id: 'asc' },
    });

    return NextResponse.json({
      success: true,
      data: projets,
    });
  } catch (error: any) {
    console.error('Erreur lors de la récupération des projets:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Erreur lors de la récupération des projets',
        error: error.message,
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { project_name, project_type, partenaire, echeance, chef_projet, status } = body;

    // Création d'un nouveau projet
    const newProject = await prisma.projet.create({
      data: {
        name: project_name,
        typeId: project_type,
        partenaire,
        echeance,
        chefId: chef_projet,
        status,
      },
    });

    return NextResponse.json({
      success: true,
      data: newProject,
    });
  } catch (error: any) {
    console.error('Erreur lors de la création du projet:', error);
    return NextResponse.json(
      { success: false, message: 'Erreur lors de la création du projet', error: error.message },
      { status: 500 }
    );
  }
}
