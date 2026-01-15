'use client';

import React from 'react'
import ProtectedRoute from '@/app/components/ProtectedRoute';
import TeamHeadSidebar from '@/app/components/teamHeadSidebar';

export default function TeamHeadLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ProtectedRoute allowedRoles={['resp', 'teamHead']}>
      <div className="flex min-h-screen bg-gray-50 w-full">
        {/* Contenu principal géré par SidebarWrapper dans RootLayout */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </ProtectedRoute>
  )
}
