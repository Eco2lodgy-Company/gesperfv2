"use client";

import { useEffect, useState, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import {
  Calendar,
  Home,
  Menu,
  Settings,
  Users,
  X,
  Sun,
  Moon,
  FileText,
  Archive,
  Clipboard,
  FolderKanban,
  LogOut,
  SquareActivity,
  ChevronRight,
  ListTodo,
  Loader2,
  ShieldCheck,
  UserX,
  Megaphone
} from 'lucide-react';
import { usePathname } from "next/navigation";
import { toast, Toaster } from "sonner";

// Définition des liens de navigation
const navLinks = [
  { href: "/admin", icon: Home, label: "Dashboard" },
  { href: "/admin/planning", icon: Calendar, label: "Plannings" },
  { href: "/admin/dep", icon: Archive, label: "Département" },
  { href: "/admin/type", icon: Clipboard, label: "Type de Projets" },
  { href: "/admin/projects", icon: FolderKanban, label: "Projets" },
  { href: "/admin/task", icon: ListTodo, label: "Taches" },
  { href: "/admin/users", icon: Users, label: "Utilisateurs" },
  { href: "/admin/permissions", icon: ShieldCheck, label: "Permissions" },
  { href: "/admin/rapport", icon: FileText, label: "Rapport" },
  { href: "/admin/eval", icon: SquareActivity, label: "Performance" },
  { href: "/admin/absence", icon: UserX, label: "Absences" },
  { href: "/admin/announcements", icon: Megaphone, label: "Annonces" },
  { href: "/admin/params", icon: Settings, label: "Paramètres" },
];

export default function SIDEBAR() {
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const sidebarRef = useRef<HTMLElement | null>(null);

  // Vérification si le composant est monté côté client
  useEffect(() => {
    setIsHydrated(true);

    // Récupérer la préférence de thème depuis localStorage
    const savedTheme = localStorage.getItem("theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

    if (savedTheme) {
      setIsDarkMode(savedTheme === "dark");
    } else if (prefersDark) {
      setIsDarkMode(true);
    }

    // Fermer la sidebar sur mobile quand on clique en dehors
    function handleClickOutside(event: MouseEvent) {
      if (sidebarRef.current && !sidebarRef.current.contains(event.target as Node) && window.innerWidth < 1024) {
        setIsSidebarOpen(false);
      }
    }

    // Fermer la sidebar sur mobile lors d'un redimensionnement
    function handleResize() {
      if (window.innerWidth >= 1024) {
        // Sur desktop, la sidebar est toujours visible
        setIsSidebarOpen(false); // Nous utilisons cette valeur uniquement pour mobile
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("resize", handleResize);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // Gestion du thème sombre/clair
  useEffect(() => {
    if (!isHydrated) return;

    if (isDarkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [isDarkMode, isHydrated]);

  // Gestion de la déconnexion
  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);

      // Appel à l'API pour supprimer le cookie
      const response = await fetch('/gesperf/api/auth/logout', { method: 'POST' });

      if (!response.ok) {
        throw new Error('Erreur API déconnexion');
      }

      localStorage.removeItem('userId');
      toast.success('Déconnexion réussie\nÀ bientôt !');

      // Utiliser setTimeout pour permettre à la notification de s'afficher avant la redirection
      setTimeout(() => {
        window.location.href = '/gesperf/login';
      }, 1000);
    } catch (error) {
      console.error(error);
      toast.error("Échec de la déconnexion. Veuillez réessayer.");
    } finally {
      setIsLoggingOut(false);
    }
  };

  // Vérifier si un lien est actif
  const isLinkActive = (href: string) => {
    return pathname === href;
  };

  return (
    <>
      <Toaster position="top-right" />

      {/* Bouton pour ouvrir/fermer la sidebar sur mobile */}
      <button
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="lg:hidden fixed z-50 top-4 left-4 p-3 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md rounded-xl shadow-lg hover:scale-105 transition-all duration-200 border border-gray-200 dark:border-gray-700"
        aria-label={isSidebarOpen ? "Fermer le menu" : "Ouvrir le menu"}
      >
        {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Arrière-plan semi-transparent pour mobile */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar - Design Sophistiqué */}
      <AnimatePresence>
        {(isHydrated && (isSidebarOpen || window.innerWidth >= 1024)) && (
          <motion.aside
            ref={sidebarRef}
            initial={{ x: -280, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -280, opacity: 0 }}
            transition={{ type: "spring", stiffness: 100, damping: 20 }}
            className="fixed lg:sticky top-0 left-0 z-50 w-72 h-screen flex flex-col overflow-hidden bg-white/80 dark:bg-gray-900/90 backdrop-blur-xl border-r border-gray-200/50 dark:border-gray-800/50 shadow-2xl"
          >
            {/* Décoration d'arrière-plan */}
            <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-blue-500/10 to-transparent pointer-events-none" />

            {/* En-tête de la sidebar */}
            <div className="relative p-6 flex items-center justify-between z-10">
              <Link href="/admin" className="group flex items-center gap-3">
                <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 shadow-lg shadow-blue-500/30 group-hover:shadow-blue-500/50 transition-all duration-300 transform group-hover:scale-105">
                  <Calendar className="text-white w-5 h-5" />
                </div>
                <div className="flex flex-col">
                  <span className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300">
                    Planning Pro
                  </span>
                  <span className="text-xs text-gray-400 font-medium tracking-wide">ADMINISTRATION</span>
                </div>
              </Link>

              <button
                onClick={() => setIsDarkMode(!isDarkMode)}
                className="p-2 rounded-lg text-gray-500 hover:bg-gray-100/50 dark:hover:bg-gray-800/50 transition-all hover:rotate-12"
              >
                {isDarkMode ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} />}
              </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-4 py-4 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-200 dark:scrollbar-thumb-gray-800 z-10">
              <ul className="space-y-1.5">
                {navLinks.map((link) => {
                  const isActive = isLinkActive(link.href);
                  return (
                    <li key={link.href}>
                      <Link href={link.href} className="block group relative">
                        {isActive && (
                          <motion.div
                            layoutId="activeBg"
                            className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 dark:from-blue-500/20 dark:to-indigo-500/20 rounded-xl"
                            initial={false}
                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                          />
                        )}
                        <div className={`relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive
                          ? "text-blue-600 dark:text-blue-400 font-semibold"
                          : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-50/50 dark:hover:bg-gray-800/30"
                          }`}>
                          <link.icon
                            size={20}
                            className={`transition-colors duration-200 ${isActive ? "text-blue-600 dark:text-blue-400 drop-shadow-sm" : "group-hover:text-gray-900 dark:group-hover:text-gray-200"
                              }`}
                            strokeWidth={isActive ? 2.5 : 2}
                          />
                          <span className="flex-1">{link.label}</span>

                          {isActive && (
                            <motion.div
                              layoutId="activeIndicator"
                              className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400 shadow-[0_0_8px_rgba(37,99,235,0.5)]"
                              transition={{ duration: 0.2 }}
                            />
                          )}
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* Pied de page Sidebar */}
            <div className="p-4 mt-auto z-10">
              <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800/50 dark:to-gray-900/50 border border-gray-100 dark:border-gray-700/50 rounded-2xl p-4 mb-4">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-emerald-400 to-teal-500 flex items-center justify-center text-white font-bold shadow-md">
                    A
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <p className="text-sm font-bold text-gray-900 dark:text-gray-100 truncate">Administrateur</p>
                    <p className="text-xs text-green-600 dark:text-green-400 font-medium flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                      En ligne
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/10 hover:bg-red-100 dark:hover:bg-red-900/20 active:scale-95 transition-all duration-200"
                >
                  {isLoggingOut ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <LogOut size={16} />
                  )}
                  <span>{isLoggingOut ? "Déconnexion..." : "Se déconnecter"}</span>
                </button>
              </div>
              <div className="text-center">
                <p className="text-[10px] text-gray-400 font-medium">Planning Pro v2.0 • 2026</p>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
