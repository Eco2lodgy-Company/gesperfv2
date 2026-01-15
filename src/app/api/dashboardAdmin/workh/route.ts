import { NextResponse } from 'next/server';
import prisma from "@/lib/prisma";

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const logs = await prisma.log.findMany({
      select: {
        loginAt: true,
        logoutAt: true,
      },
    });

    // Calculer les heures totales
    const totalHours = logs.reduce((sum, log) => {
      if (log.logoutAt) {
        const loginTime = new Date(log.loginAt);
        const logoutTime = new Date(log.logoutAt);
        const hoursWorked = (logoutTime.getTime() - loginTime.getTime()) / (1000 * 60 * 60);
        return sum + hoursWorked;
      }
      return sum;
    }, 0);

    return NextResponse.json({ totalHours: totalHours.toFixed(2) });
  } catch (err: unknown) {
    if (err instanceof Error) {
      return NextResponse.json({ error: err.message }, { status: 500 });
    }
    return NextResponse.json({ error: "Une erreur inconnue s'est produite." }, { status: 500 });
  }
}
