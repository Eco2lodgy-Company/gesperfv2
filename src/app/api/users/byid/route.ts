// src/app/api/users/list/route.ts
import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient(); // Assurez-vous que ce fichier existe

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    // Récupérer les données de la requête
    const data = await request.json();
    const { role } = data;

    // Construire la requête Prisma
    const query = role
      ? await prisma.user.findMany({
        where: { role },
        select: {
          id: true,
          nom_complet: true,
        },
      })
      : await prisma.user.findMany({
        select: {
          id: true,
          nom_complet: true,
        },
      });

    return NextResponse.json({ users: query }, { status: 200 });
  } catch (error: any) {
    console.error('Erreur lors de la récupération des utilisateurs:', error);
    return NextResponse.json(
      { message: `Erreur: ${error.message}` },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    // Exécuter une requête pour récupérer les utilisateurs actifs
    const result = await prisma.user.findMany({
      where: { status: 'active' },
      select: {
        id: true,
        matricule: true,
        nom_complet: true,
        tel: true,
        mail: true,
        poste: true,
        departement: true,
        status: true,
      },
    });

    // Formatage des données pour correspondre au format attendu par votre application
    const formattedUsers = result.map(user => {
      // Extraire prénom et nom du nom_complet
      let prenom = "";
      let nom = "";

      if (user.nom_complet) {
        const parts = user.nom_complet.split(' ');
        if (parts.length > 1) {
          prenom = parts[0];
          nom = parts.slice(1).join(' ');
        } else {
          nom = user.nom_complet;
        }
      }

      return {
        id_employe: user.id,
        id: user.id,
        matricule: user.matricule,
        nom: nom,
        prenom: prenom,
        nom_complet: user.nom_complet,
        tel: user.tel,
        mail: user.mail,
        poste: user.poste,
        id_departement: user.departement, // Assurez-vous que ce champ correspond à votre modèle Prisma
        status: user.status,
      };
    });

    return NextResponse.json({ data: formattedUsers });

  } catch (error) {
    console.error("Erreur lors de la récupération des utilisateurs:", error);
    return NextResponse.json(
      { error: "Erreur lors de la récupération des utilisateurs" },
      { status: 500 }
    );
  }
}
