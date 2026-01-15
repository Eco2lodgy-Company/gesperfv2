import { NextResponse } from "next/server";
import bcrypt from "bcrypt";
import { createSessionCookie } from "@/app/utils/auth";
import prisma from "@/lib/prisma";

const MAX_LOGIN_ATTEMPTS = 5;

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    // Vérification des champs requis
    if (!email || !password) {
      return NextResponse.json(
        { message: "L'email et le mot de passe sont requis" },
        { status: 400 }
      );
    }

    // Récupérer l'utilisateur depuis la base de données avec Prisma
    const utilisateur = await prisma.user.findUnique({
      where: { mail: email },
    });

    // Vérifier si l'utilisateur existe
    if (!utilisateur) {
      return NextResponse.json(
        { message: "Identifiants incorrects" },
        { status: 401 }
      );
    }

    // Vérifier si le compte est bloqué
    if (utilisateur.isBlocked) {
      return NextResponse.json(
        {
          message: "Votre compte a été bloqué suite à plusieurs tentatives de connexion échouées. Veuillez contacter l'administrateur pour réinitialiser votre mot de passe.",
          isBlocked: true
        },
        { status: 403 }
      );
    }

    // Vérifier le mot de passe hashé
    let passwordMatch = await bcrypt.compare(password, utilisateur.password);

    // Fallback : Vérification du mot de passe en clair (Migration automatique)
    if (!passwordMatch && password === utilisateur.password) {
      console.log("Mot de passe en clair détecté (Auth). Migration vers le hachage...");
      const hashedPassword = await bcrypt.hash(password, 10);

      // Mettre à jour le mot de passe dans la base de données
      await prisma.user.update({
        where: { id: utilisateur.id },
        data: { password: hashedPassword }
      });

      passwordMatch = true;
    }

    if (!passwordMatch) {
      // Incrémenter le compteur de tentatives échouées
      const newFailedAttempts = utilisateur.failedLoginAttempts + 1;
      const shouldBlock = newFailedAttempts >= MAX_LOGIN_ATTEMPTS;

      await prisma.user.update({
        where: { id: utilisateur.id },
        data: {
          failedLoginAttempts: newFailedAttempts,
          isBlocked: shouldBlock,
          blockedAt: shouldBlock ? new Date() : null,
        },
      });

      if (shouldBlock) {
        return NextResponse.json(
          {
            message: "Votre compte a été bloqué suite à plusieurs tentatives de connexion échouées. Veuillez contacter l'administrateur pour réinitialiser votre mot de passe.",
            isBlocked: true
          },
          { status: 403 }
        );
      }

      const remainingAttempts = MAX_LOGIN_ATTEMPTS - newFailedAttempts;
      return NextResponse.json(
        {
          message: `Identifiants incorrects. Il vous reste ${remainingAttempts} tentative(s) avant le blocage de votre compte.`,
          remainingAttempts
        },
        { status: 401 }
      );
    }

    // Connexion réussie : réinitialiser le compteur de tentatives échouées
    await prisma.user.update({
      where: { id: utilisateur.id },
      data: {
        failedLoginAttempts: 0,
        isBlocked: false,
        blockedAt: null,
      },
    });

    // Enregistrer la connexion dans les logs
    await prisma.log.create({
      data: {
        userId: utilisateur.id,
        loginAt: new Date(),
      },
    });

    // Supprimer le mot de passe de la réponse
    const { password: _, ...userWithoutPassword } = utilisateur;

    // Créer le cookie de session
    const sessionData = createSessionCookie(
      utilisateur.id.toString(),
      utilisateur.role || "employee",
      utilisateur.mail
    );

    // Créer la réponse avec le cookie
    const response = NextResponse.json({
      message: "Connexion réussie",
      userId: utilisateur.id.toString(),
      role: utilisateur.role || "employee",
      user: userWithoutPassword,
    });

    // Définir le cookie de session (HTTP-only pour la sécurité)
    response.cookies.set('user_session', encodeURIComponent(sessionData), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 jours
      path: '/',
    });

    return response;
  } catch (error) {
    console.error("Erreur d'authentification:", error);

    return NextResponse.json(
      { message: "Une erreur est survenue lors de la connexion" },
      { status: 500 }
    );
  }
}
