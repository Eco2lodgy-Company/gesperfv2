"use client"
import { AnimatePresence, motion } from "framer-motion";
import { X, Menu, Calendar, Home, Users, Settings } from "lucide-react";
import { useState } from "react";
import NAVBAR from "../components/sidebar"
import ProtectedRoute from "../components/ProtectedRoute";

import { ReactNode } from "react";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <div className="min-h-screen flex w-full">
        {/* Main Content handled by SidebarWrapper in RootLayout */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </ProtectedRoute>
  );
}
