import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const {
      id_projet,
      project_name,
      project_type,
      partenaire,
      echeance,
      chef_projet,
      status,
      departement,
    } = body;

    console.log("***********************")
    console.log(body)

    if (!id_projet) {
      return NextResponse.json({ error: "Le champ 'id_projet' est obligatoire." }, { status: 400 });
    }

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

    // Mise à jour du projet
    const updatedProject = await prisma.projet.update({
      where: { id: id_projet },
      data: {
        name: project_name,
        typeId: typeId,
        partenaire,
        echeance: dueDate,
        chefId: chefId,
        status,
        departementId: departementId,
      },
    });

    return NextResponse.json({ data: updatedProject }, { status: 200 });
  } catch (error) {
    console.error('Erreur serveur :', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
