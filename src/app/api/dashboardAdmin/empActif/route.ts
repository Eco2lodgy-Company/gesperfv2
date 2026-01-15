import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    // Total users count
    const totalUsers = await prisma.user.count();

    // Online users count (those with an active log session)
    const onlineLogs = await prisma.log.findMany({
      where: {
        logoutAt: null,
      },
      select: {
        userId: true,
      },
    });

    // Get unique user IDs
    const uniqueOnlineUsers = new Set(onlineLogs.map(log => log.userId)).size;

    return NextResponse.json({
      activeUsers: totalUsers,
      onlineUsers: uniqueOnlineUsers
    });
  } catch (err: unknown) {
    if (err instanceof Error) {
      return NextResponse.json({ error: err.message }, { status: 500 });
    } else {
      return NextResponse.json({ error: "Une erreur inconnue s'est produite." }, { status: 500 });
    }
  }
}
