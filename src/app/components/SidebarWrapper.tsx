"use client";

import { usePathname } from "next/navigation";
import { Suspense, lazy } from "react";
import { Loader2 } from "lucide-react";

// Chargement paresseux des sidebars pour optimiser la performance
const AdminSidebar = lazy(() => import("./sidebar"));
const EmpSidebar = lazy(() => import("./empSidebar"));
const RespSidebar = lazy(() => import("./teamHeadSidebar"));

// Composant de chargement simple pour l'état de suspense
const SidebarSkeleton = () => (
  <div className="fixed left-0 top-0 h-screen w-16 md:w-64 bg-gray-900 animate-pulse flex flex-col items-center py-8">
    <div className="w-10 h-10 rounded-full bg-gray-800 mb-8"></div>
    {Array(6).fill(null).map((_, i) => (
      <div key={i} className="w-3/4 h-10 bg-gray-800 rounded-lg mb-4"></div>
    ))}
  </div>
);

export default function SidebarWrapper() {
  const pathname = usePathname();

  // Déterminer quel type de sidebar afficher en fonction du chemin
  const isEmployeesSection = pathname?.startsWith("/employees");
  const isTeamHeadSection = pathname?.startsWith("/TeamHead");
  const isAdminSection = pathname?.startsWith("/admin");

  // Si on n'est pas dans une section qui nécessite une sidebar, ne rien afficher
  if (!isEmployeesSection && !isTeamHeadSection && !isAdminSection) {
    return null;
  }

  return (
    <Suspense fallback={<SidebarSkeleton />}>
      {isAdminSection ? (
        <AdminSidebar />
      ) : isTeamHeadSection ? (
        <RespSidebar />
      ) : (
        <EmpSidebar />
      )}
    </Suspense>
  );
}
