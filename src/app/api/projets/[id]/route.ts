import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const id = parseInt(params.id);

    const project = await prisma.projet.findUnique({
      where: { id: id },
    });

    if (!project) {
      return NextResponse.json({ success: false, message: 'Projet non trouvé' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: project,
    });
  } catch (error) {
    console.error('Erreur lors de la récupération du projet:', error);
    return NextResponse.json(
      { success: false, message: 'Erreur lors de la récupération du projet' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const id = parseInt(params.id);
    const body = await request.json();
    const { project_name, project_type, partenaire, echeance, chef_projet, status } = body;

    const updatedProject = await prisma.projet.update({
      where: { id: id },
      data: {
        name: project_name,
        typeId: project_type,
        partenaire,
        echeance,
        chef_projet,
        status,
      },
    });

    return NextResponse.json({
      success: true,
      data: updatedProject,
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour du projet:', error);
    return NextResponse.json(
      { success: false, message: 'Erreur lors de la mise à jour du projet' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const id = parseInt(params.id);

    const deletedProject = await prisma.projet.delete({
      where: { id: id },
    });

    return NextResponse.json({
      success: true,
      message: 'Projet supprimé avec succès',
    });
  } catch (error) {
    console.error('Erreur lors de la suppression du projet:', error);
    return NextResponse.json(
      { success: false, message: 'Erreur lors de la suppression du projet' },
      { status: 500 }
    );
  }
}
