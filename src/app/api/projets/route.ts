import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const projects = await prisma.projet.findMany({
      orderBy: { id: 'asc' },
    });

    return NextResponse.json({
      success: true,
      data: projects,
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des projets:', error);
    return NextResponse.json(
      { success: false, message: 'Erreur lors de la récupération des projets' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { project_name, project_type, partenaire, echeance, chef_projet, status } = body;

    const newProject = await prisma.projet.create({
      data: {
        name: project_name,
        typeId:project_type,
        partenaire,
        echeance,
        chef_projet,
        status,
      },
    });

    return NextResponse.json({
      success: true,
      data: newProject,
    });
  } catch (error) {
    console.error('Erreur lors de la création du projet:', error);
    return NextResponse.json(
      { success: false, message: 'Erreur lors de la création du projet' },
      { status: 500 }
    );
  }
}
