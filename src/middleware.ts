import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const session = request.cookies.get('user_session')?.value;

  console.log(`Middleware: ${path} - Session: ${session ? 'Présente' : 'Absente'}`);

  // Headers pour désactiver le cache (Empêche le retour arrière après logout)
  const response = NextResponse.next();
  response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  response.headers.set('Pragma', 'no-cache');
  response.headers.set('Expires', '0');

  // Déterminer le rôle si session présente
  let userRole: string | null = null;
  let userId: string | null = null;

  if (session) {
    try {
      // Décodage si nécessaire (certains navigateurs encodent les guillemets)
      const decodedSession = decodeURIComponent(session);
      const sessionData = JSON.parse(decodedSession);
      // On accepte indifféremment id ou userId
      userRole = (sessionData.role || "").toLowerCase();
      userId = sessionData.userId || sessionData.id;

      if (!userId) {
        console.warn("Middleware: Session sans ID utilisateur", sessionData);
      }
    } catch (e) {
      console.error("Middleware: Erreur parsing session cookie");
      // Si on ne peut pas parser, on considère qu'il n'y a pas de session
    }
  }

  // 1. Protection des routes privées (doit être connecté)
  const privatePaths = ['/admin', '/TeamHead', '/employees'];
  const isPrivatePath = privatePaths.some(prefix => path.startsWith(prefix));

  if (isPrivatePath && !session) {
    console.log(`Accès refusé à ${path} - Redirection Login`);
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // 2. Redirection si déjà connecté (Login -> Dashboard approprié)
  if ((path === '/login' || path === '/') && session && userRole) {
    console.log(`Utilisateur déjà connecté (${userRole}) - Redirection vers dashboard`);
    if (userRole.includes('admin')) return NextResponse.redirect(new URL('/admin', request.url));
    if (userRole.includes('resp')) return NextResponse.redirect(new URL('/TeamHead', request.url));
    if (userRole.includes('teamhead')) return NextResponse.redirect(new URL('/TeamHead', request.url));
    return NextResponse.redirect(new URL('/employees', request.url));
  }

  // 3. Vérifications de rôles strictes par chemin (RBAC)
  if (session && userRole) {
    // Protection Admin
    if (path.startsWith('/admin') && userRole !== 'admin') {
      console.log(`Accès refusé: Rôle ${userRole} pour chemin Admin`);
      const redirectUrl = ['resp', 'teamhead'].includes(userRole) ? '/TeamHead' : '/employees';
      return NextResponse.redirect(new URL(redirectUrl, request.url));
    }

    // Protection TeamHead
    if (path.startsWith('/TeamHead') && !['resp', 'teamhead'].includes(userRole)) {
      console.log(`Accès refusé: Rôle ${userRole} pour chemin TeamHead`);
      const redirectUrl = userRole === 'admin' ? '/admin' : '/employees';
      return NextResponse.redirect(new URL(redirectUrl, request.url));
    }

    // Protection Employé
    if (path.startsWith('/employees') && !['employee', 'user', 'admin', 'resp', 'teamhead'].includes(userRole)) {
      console.log(`Accès refusé: Rôle ${userRole} pour chemin Employé`);
      const redirectUrl = userRole === 'admin' ? '/admin' : '/TeamHead';
      return NextResponse.redirect(new URL(redirectUrl, request.url));
    }
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (individual API protection is handled in route handlers)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
    // Re-include the specifically needed paths for page-level protection
    '/',
    '/login',
    '/admin/:path*',
    '/TeamHead/:path*',
    '/employees/:path*'
  ],
};
