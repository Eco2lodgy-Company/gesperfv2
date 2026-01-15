import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

const prisma = new PrismaClient();

export async function GET(req, { params }) {
  const userId = parseInt(params.userId);

  if (isNaN(userId)) {
    return NextResponse.json({ error: 'Invalid User ID' }, { status: 400 });
  }

  try {
    // 1. Get the TeamHead's department
    const teamHead = await prisma.user.findUnique({
      where: { id: userId },
      select: { departementId: true }
    });

    if (!teamHead || !teamHead.departementId) {
      return NextResponse.json({ error: 'Unauthorized or no department assigned' }, { status: 403 });
    }

    // 2. Get projects for the department
    const projects = await prisma.projet.findMany({
      where: {
        departementId: teamHead.departementId
      },
      include: {
        taches: {
          select: {
            id_user: true
          }
        },
        chef: {
          select: {
            nom_complet: true
          }
        }
      },
      orderBy: {
        dateDebut: 'desc'
      }
    });

    // 3. Map to frontend expected format
    const formattedProjects = projects.map(proj => {
      // Calculate member count (unique users in tasks)
      const uniqueMembers = new Set(proj.taches.map(t => t.id_user));

      return {
        id_projet: proj.id,
        project_name: proj.name,
        status: proj.status || 'pending',
        date_creation: proj.dateDebut,
        description: "", // Field missing in schema, sending empty string
        member_count: uniqueMembers.size,
        chef_name: proj.chef ? proj.chef.nom_complet : 'Non assigné'
      };
    });

    return NextResponse.json(formattedProjects, { status: 200 });

  } catch (err) {
    console.error("Error fetching projects:", err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
