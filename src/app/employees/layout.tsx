'use client';

import React from 'react'
import ProtectedRoute from '@/app/components/ProtectedRoute';
import Sidebar from '@/app/components/empSidebar';

export default function EmployeesLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <ProtectedRoute allowedRoles={['employee', 'user']}>
            <div className="flex min-h-screen bg-gray-50 text-gray-900 w-full">
                {/* Contenu principal géré par SidebarWrapper dans RootLayout */}
                <main className="flex-1 overflow-auto">
                    {children}
                </main>
            </div>
        </ProtectedRoute>
    )
}
