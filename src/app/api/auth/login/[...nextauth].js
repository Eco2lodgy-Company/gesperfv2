import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient(); // Assurez-vous que ce fichier existe

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Mot de passe', type: 'password' },
      },
      async authorize(credentials) {
        try {
          // Récupérer l'utilisateur depuis PostgreSQL avec Prisma
          const user = await prisma.user.findUnique({
            where: { email: credentials.email },
          });

          if (!user) {
            return null; // Utilisateur non trouvé
          }

          // Vérifier le mot de passe hashé
          const passwordMatch = await bcrypt.compare(credentials.password, user.password);

          if (!passwordMatch) {
            return null; // Mot de passe incorrect
          }

          // Retourner l'utilisateur sans le mot de passe
          const { password, ...userWithoutPassword } = user;
          return {
            id: user.id.toString(),
            email: user.email,
            name: user.nom, // Assure-toi que le champ `nom` existe dans ton modèle Prisma
            role: user.role || 'employee',
            ...userWithoutPassword,
          };
        } catch (error) {
          console.error("Erreur d'autorisation:", error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      // Ajouter des informations supplémentaires au token JWT
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      // Ajouter des informations supplémentaires à la session
      session.user.id = token.id;
      session.user.role = token.role;
      return session;
    },
  },
  pages: {
    signIn: '/login',
    error: '/login', // Page à afficher en cas d'erreur
  },
  session: {
    strategy: 'jwt',
    maxAge: 24 * 60 * 60, // 24 heures
  },
  secret: process.env.NEXTAUTH_SECRET,
};

export default NextAuth(authOptions);
