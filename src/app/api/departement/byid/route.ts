import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {

    const body = await req.json();
    const {id} = body;

    console.log("88888888888888888888888888888888")
    console.log(id)
    // Vérification des champs
    if (!id) {
      return new Response(JSON.stringify({ message: 'id est requis.' }), { status: 400 });
    }

    // Récupération du département
    const departement = await prisma.departement.findUnique({
      where: { id },
      select: { id: true, titre: true }, // On sélectionne uniquement les champs nécessaires
    });

    if (!departement) {
      return new Response(JSON.stringify({ message: 'Département non trouvé.' }), { status: 404 });
    }

    // Réponse avec les données du département
    return new Response(
      JSON.stringify({
        message: 'Connexion réussie.',
        departement,
      }),
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error('Erreur serveur :', error);
    return new Response(JSON.stringify({ message: 'Erreur serveur' }), { status: 500 });
  }
}
