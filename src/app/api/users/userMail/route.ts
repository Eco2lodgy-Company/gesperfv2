import { NextResponse } from "next/server";
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const { mail, password } = await req.json();

    // Vérification des champs
    if (!mail || !password) {
      return NextResponse.json({ message: 'Email et mot de passe requis.' }, { status: 400 });
    }

    // Récupération de l'utilisateur avec Prisma
    const user = await prisma.user.findUnique({
      where: { mail },
      select: { id: true, nom_complet: true, mail: true, password: true, role: true },
    });

    if (!user) {
      return NextResponse.json({ message: 'Utilisateur non trouvé.' }, { status: 404 });
    }

    // Vérification du mot de passe avec bcrypt
    let passwordMatch = await bcrypt.compare(password, user.password);

    // Fallback : Vérification du mot de passe en clair (pour les anciens utilisateurs)
    if (!passwordMatch && password === user.password) {
      console.log("Mot de passe en clair détecté. Migration vers le hachage...");
      const hashedPassword = await bcrypt.hash(password, 10);

      // Mettre à jour le mot de passe dans la base de données
      await prisma.user.update({
        where: { id: user.id },
        data: { password: hashedPassword }
      });

      passwordMatch = true;
    }

    if (!passwordMatch) {
      return NextResponse.json({ message: 'Mot de passe incorrect.' }, { status: 401 });
    }

    // Connexion réussie, création de la réponse avec cookie
    const response = NextResponse.json({
      message: 'Connexion réussie.',
      user: {
        role: user.role,
        id_user: user.id,
      },
    }, { status: 200 });

    // Configuration du cookie de session
    response.cookies.set({
      name: 'user_session',
      value: JSON.stringify({
        id: user.id,
        role: user.role,
      }),
      httpOnly: true,
      path: '/',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24, // 24 heures
    });

    return response;
  } catch (error) {
    console.error("Erreur lors de la connexion de l'utilisateur:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
