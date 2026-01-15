import { supabase } from "@/lib/SupabaseClient";
import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// 🔹 Vérifier si une absence existe
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { id_absence } = body;

    if (!id_absence) {
      return NextResponse.json(
        { error: "Le champ 'id_absence' est obligatoire." },
        { status: 400 }
      );
    }

    const absence = await prisma.absence.findUnique({
      where: { id: id_absence },
    });

    if (!absence) {
      return NextResponse.json(
        { exists: false, message: "Absence non trouvée." },
        { status: 404 }
      );
    }

    return NextResponse.json({ exists: true, message: "Absence trouvée." }, { status: 200 });
  } catch (error) {
    console.error("Erreur serveur :", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
