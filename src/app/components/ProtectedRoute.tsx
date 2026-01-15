'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/app/hooks/useAuth';

interface ProtectedRouteProps {
    children: React.ReactNode;
    allowedRoles: string[];
    redirectTo?: string;
}

export default function ProtectedRoute({
    children,
    allowedRoles,
    redirectTo = '/login'
}: ProtectedRouteProps) {
    const [isAuthorized, setIsAuthorized] = useState(false);
    const { isAuthenticated, isLoading, role: userRole } = useAuth({
        requiredRole: allowedRoles,
        redirectTo
    });

    useEffect(() => {
        if (!isLoading && isAuthenticated) {
            setIsAuthorized(true);
        }
    }, [isLoading, isAuthenticated]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
                    <p className="text-gray-600 font-medium">Vérification des autorisations...</p>
                </div>
            </div>
        );
    }

    if (!isAuthorized) {
        return null; // Ne rien afficher pendant la redirection
    }

    return <>{children}</>;
}
