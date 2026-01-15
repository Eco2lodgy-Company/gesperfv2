import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const role = searchParams.get('role');

    const users = role
      ? await prisma.user.findMany({
        where: { role },
        select: { id: true, nom_complet: true },
      })
      : await prisma.user.findMany({
        select: { id: true, nom_complet: true },
      });

    // Map 'id' to 'id_user' for client compatibility
    const formattedUsers = users.map(u => ({
      id_user: u.id,
      id: u.id,
      nom_complet: u.nom_complet
    }));

    return NextResponse.json(formattedUsers, { status: 200 });
  } catch (error: any) {
    console.error('Erreur lors de la récupération des utilisateurs:', error);
    return NextResponse.json({ message: `Erreur: ${error.message}` }, { status: 500 });
  }
}

// Keep POST for backward compatibility if any client uses it with a body
export async function POST(request: Request) {
  try {
    const data = await request.json();
    const { role } = data;

    const users = role
      ? await prisma.user.findMany({
        where: { role },
        select: { id: true, nom_complet: true },
      })
      : await prisma.user.findMany({
        select: { id: true, nom_complet: true },
      });

    // Map 'id' to 'id_user' for client compatibility
    const formattedUsers = users.map(u => ({
      id_user: u.id,
      id: u.id,
      nom_complet: u.nom_complet
    }));

    return NextResponse.json({ users: formattedUsers }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ message: `Erreur: ${error.message}` }, { status: 500 });
  }
}
