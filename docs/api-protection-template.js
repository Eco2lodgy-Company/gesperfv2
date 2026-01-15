/**
 * Template pour protéger les APIs userSide
 * 
 * Ce template montre comment ajouter la protection d'authentification
 * à toutes les routes API userSide
 */

// AVANT (non protégé):
/*
import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(req, { params }) {
  const userId = parseInt(params.userId);
  
  if (!userId) {
    return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
  }

  try {
    const data = await prisma.tache.findMany({
      where: { id_user: userId }
    });
    return NextResponse.json({ data }, { status: 200 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
*/

// APRÈS (protégé):
/*
import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '@/app/utils/auth';

const prisma = new PrismaClient();

export async function GET(req, { params }) {
  // 1. Vérifier l'authentification
  const authResult = await requireAuth(req, ['employee']);
  
  if (authResult instanceof NextResponse) {
    return authResult;
  }

  const { session } = authResult;
  const userId = parseInt(params.userId);

  if (!userId) {
    return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
  }

  // 2. Vérifier que l'utilisateur accède à ses propres données
  if (session.userId !== userId.toString()) {
    return NextResponse.json(
      { error: 'Accès refusé', message: 'Vous ne pouvez accéder qu\'à vos propres données' },
      { status: 403 }
    );
  }

  try {
    const data = await prisma.tache.findMany({
      where: { id_user: userId }
    });
    return NextResponse.json({ data }, { status: 200 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
*/

// Pour les APIs TeamHead (headside):
/*
import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '@/app/utils/auth';

const prisma = new PrismaClient();

export async function GET(req, { params }) {
  // Vérifier l'authentification pour le rôle 'resp'
  const authResult = await requireAuth(req, ['resp']);
  
  if (authResult instanceof NextResponse) {
    return authResult;
  }

  const { session } = authResult;
  const userId = parseInt(params.userId);

  // Vérifier que le TeamHead accède à ses propres données
  if (session.userId !== userId.toString()) {
    return NextResponse.json(
      { error: 'Accès refusé' },
      { status: 403 }
    );
  }

  // ... reste du code
}
*/

// Pour les APIs Admin:
/*
import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '@/app/utils/auth';

const prisma = new PrismaClient();

export async function GET(req) {
  // Vérifier l'authentification pour le rôle 'admin'
  const authResult = await requireAuth(req, ['admin']);
  
  if (authResult instanceof NextResponse) {
    return authResult;
  }

  const { session } = authResult;

  // L'admin peut accéder à toutes les données
  // ... reste du code
}
*/

export { };
