import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';
export async function GET() {
  try {
    const data = await prisma.departement.findMany();

    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error('Erreur serveur :', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
