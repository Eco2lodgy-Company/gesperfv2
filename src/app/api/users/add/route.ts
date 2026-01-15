import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcrypt';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      matricule,
      nom_complet,
      nationality,
      genre,
      tel,
      mail,
      adresse,
      departementId,
      poste,
      password,
      role,
    } = body;

    // Vérification des champs requis
    if (!matricule || !nom_complet || !mail || !password) {
      return NextResponse.json({ error: 'Champs requis manquants' }, { status: 400 });
    }

    // Convertir departementId en nombre
    const numericDepartementId = departementId ? parseInt(departementId, 10) : null;

    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insertion dans la base de données avec Prisma
    const newUser = await prisma.user.create({
      data: {
        matricule,
        nom_complet,
        nationality,
        genre,
        tel,
        mail,
        adresse,
        departementId: numericDepartementId, // Utiliser la version convertie
        poste,
        password: hashedPassword,
        role,
      },
    });

    return NextResponse.json({ success: true, data: newUser }, { status: 201 });
  } catch (error: any) {
    console.error("Erreur lors de la création de l'utilisateur:", error);
    return NextResponse.json({ error: 'Erreur serveur', details: error.message }, { status: 500 });
  }
}
