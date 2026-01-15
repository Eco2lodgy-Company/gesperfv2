import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
export const dynamic = 'force-dynamic';


// Récupérer les détails d'un projet ou tous les projets
export async function GET(req: Request) {
  try {
    // Récupérer les paramètres de recherche à partir des URLSearchParams
    /* const { searchParams } = new URL(req.url);
     const id_projet = searchParams.get('id');
 
     const whereClause = id_projet ? { id: Number(id_projet) } : {};*/
    const whereClause = {};

    const projects = await prisma.projet.findMany({
      where: whereClause,
      select: {
        id: true,
        name: true,
        type: {
          select: {
            type: true,
          },
        },
        partenaire: true,
        echeance: true,
        chef: {
          select: {
            nom_complet: true,
          },
        },
        dateDebut: true,
        status: true,
        departement: {
          select: {
            titre: true,
          },
        },
      },
    });

    // Reformater les données pour correspondre au format attendu
    const formattedProjects = projects.map((p) => ({
      id_projet: p.id,
      project_name: p.name,
      project_type: p.type?.type || null,
      partenaire: p.partenaire,
      echeance: p.echeance,
      chef_projet: p.chef?.nom_complet || null,
      created_at: p.dateDebut,
      status: p.status,
      departement: p.departement?.titre || null,
    }));

    return NextResponse.json({ data: formattedProjects }, { status: 200 });
  } catch (error) {
    console.error('Erreur serveur :', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
