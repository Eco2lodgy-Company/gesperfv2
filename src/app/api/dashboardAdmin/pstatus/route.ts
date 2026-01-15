import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const data = await prisma.projet.groupBy({
      by: ['status'],
      _count: {
        status: true,
      },
    });

    return NextResponse.json({ projectStatus: data });
  } catch (err: unknown) {
    if (err instanceof Error) {
      return NextResponse.json({ error: err.message }, { status: 500 });
    } else {
      return NextResponse.json({ error: "Une erreur inconnue s'est produite." }, { status: 500 });
    }
  }
}
