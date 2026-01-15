import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const count = await prisma.projet.count({
      where: {
        status: "done",
      },
    });

    return NextResponse.json({ completedProjects: count });
  } catch (err: unknown) {
    if (err instanceof Error) {
      return NextResponse.json({ error: err.message }, { status: 500 });
    } else {
      return NextResponse.json({ error: "Une erreur inconnue s'est produite." }, { status: 500 });
    }
  }
}
