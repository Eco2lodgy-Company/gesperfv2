"use client";

import { useRequireTeamHead } from '@/app/hooks/useAuth';
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Home,
  Calendar,
  FolderKanban,
  LogOut,
  CheckCircle,
  Users,
  Shield,
  ClipboardList,
  User,
  AlarmClock,
  FileText,
  Loader2
} from "lucide-react";
/*{ name: "Plannings", icon: Calendar, path: "/TeamHead/plannings" },*/
const navigationItems = [
  { name: "Dashboard", icon: Home, path: "/TeamHead" },
  { name: "Projets", icon: FolderKanban, path: "/TeamHead/projects" },
  { name: "Tâches", icon: CheckCircle, path: "/TeamHead/tasks" },
  { name: "Employés", icon: Users, path: "/TeamHead/agents" },
  { name: "Permissions", icon: Shield, path: "/TeamHead/permissions" },
  { name: "Absences", icon: ClipboardList, path: "/TeamHead/absences" },
  { name: "Retards", icon: AlarmClock, path: "/TeamHead/retards" },
  { name: "Rapports", icon: FileText, path: "/TeamHead/rapports" },
  { name: "Profil", icon: User, path: "/TeamHead/params" },
];

export default function RespSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [userInfo, setUserInfo] = useState(null);

  const { isAuthenticated, isLoading: authLoading, userId: authUserId } = useRequireTeamHead();

  // Récupérer les informations de l'utilisateur dès le chargement
  useEffect(() => {
    if (!authLoading && authUserId) {
      setUserInfo({
        id: authUserId,
        name: `Responsable #${authUserId}`
      });
    }
  }, [authLoading, authUserId]);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);

      // Appel API pour invalider la session côté serveur (supprimer le cookie)
      const response = await fetch('/gesperf/api/auth/logout', { method: 'POST' });

      if (response.ok) {
        // Nettoyage du localStorage
        localStorage.removeItem('userId');
        localStorage.removeItem('userName');
        localStorage.removeItem('userRole');

        // Notification de déconnexion
        toast.success('Déconnexion réussie\nÀ bientôt !');

        // Redirection vers la page de connexion
        setTimeout(() => {
          window.location.href = '/gesperf/login';
        }, 800);
      } else {
        throw new Error('Erreur API');
      }
    } catch (error) {
      console.error("Erreur lors de la déconnexion:", error);
      toast.error("Une erreur est survenue lors de la déconnexion.");
      setIsLoggingOut(false);
    }
  };

  // Animation pour les éléments de la barre latérale
  const sidebarVariants = {
    hidden: { x: -300, opacity: 0 },
    visible: {
      x: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 60,
        damping: 20,
        staggerChildren: 0.05,
        delayChildren: 0.1
      }
    }
  };

  // Animation pour chaque élément de navigation
  const itemVariants = {
    hidden: { x: -20, opacity: 0 },
    visible: {
      x: 0,
      opacity: 1,
      transition: { type: "spring", stiffness: 100 }
    }
  };

  return (
    <motion.aside
      initial="hidden"
      animate="visible"
      variants={sidebarVariants}
      className="w-72 bg-gray-900 text-white shadow-lg p-6 flex flex-col h-screen sticky top-0 left-0"
    >
      {/* En-tête avec logo et info utilisateur */}
      <div className="flex flex-col space-y-4">
        <Link href="/TeamHead" className="text-2xl font-bold flex items-center gap-2 hover:text-blue-400 transition">
          <Calendar className="text-blue-500" /> ECO2LODGY
        </Link>

        {userInfo && (
          <div className="bg-gray-800 p-3 rounded-lg flex items-center gap-3 text-sm">
            <div className="bg-blue-600 rounded-full w-8 h-8 flex items-center justify-center">
              <User size={16} />
            </div>
            <div className="overflow-hidden">
              <p className="font-medium truncate">{userInfo.name}</p>
              <p className="text-gray-400 text-xs">Chef d'équipe</p>
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="mt-8 flex-1 space-y-2 overflow-y-auto custom-scrollbar">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.path;

          return (
            <motion.div key={item.name} variants={itemVariants}>
              <Link
                href={item.path}
                className={`flex items-center gap-3 py-3 px-4 rounded-lg transition-all ${isActive
                  ? "bg-blue-600 text-white font-medium"
                  : "bg-gray-800 hover:bg-gray-700 text-gray-200"
                  }`}
              >
                <Icon size={18} className={isActive ? "text-white" : "text-gray-400"} aria-hidden="true" />
                <span>{item.name}</span>
                {isActive && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="ml-auto w-1.5 h-5 bg-white rounded-full"
                  />
                )}
              </Link>
            </motion.div>
          );
        })}
      </nav>

      {/* Pied de page avec bouton de déconnexion */}
      <div className="border-t border-gray-700 mt-4 pt-4">
        <button
          onClick={handleLogout}
          disabled={isLoggingOut}
          className={`flex items-center justify-center gap-2 py-3 px-4 rounded-lg transition-all w-full ${isLoggingOut
            ? "bg-red-800 cursor-not-allowed"
            : "bg-red-600 hover:bg-red-700 active:bg-red-800"
            }`}
        >
          {isLoggingOut ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              <span>Déconnexion...</span>
            </>
          ) : (
            <>
              <LogOut size={18} />
              <span>Déconnexion</span>
            </>
          )}
        </button>
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #1f2937;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #4b5563;
          border-radius: 20px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #6b7280;
        }
      `}</style>
    </motion.aside>
  );
}
