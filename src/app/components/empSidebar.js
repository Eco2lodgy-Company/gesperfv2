'use client';

import { useRequireEmployee } from '@/app/hooks/useAuth';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  Bell,
  Calendar,
  ChevronLeft,
  CircleCheckBig,
  ClipboardMinus,
  Home,
  LogOut,
  Menu,
  Shield,
  Users,
  X as XIcon,
} from 'lucide-react';

export default function EmpSidebar() {

  const pathname = usePathname();
  const router = useRouter();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [userName, setUserName] = useState('');
  const [userRole, setUserRole] = useState('');
  const [hasNewNotifications, setHasNewNotifications] = useState(true);
  const [pendingTasks, setPendingTasks] = useState(0);


  const navigationItems = [
    { name: 'Dashboard', icon: Home, path: '/employees' },
    { name: 'Plannings', icon: Calendar, path: '/employees/plannings' },
    { name: 'Tâches', icon: CircleCheckBig, path: '/employees/tasks' },
    { name: 'Permissions', icon: Shield, path: '/employees/permission' },
    { name: 'Rapports', icon: ClipboardMinus, path: '/employees/rapport' },
    { name: 'Profile', icon: Users, path: '/employees/profile' },
  ];

  const { isAuthenticated, isLoading: authLoading, userId: authUserId, userRole: role } = useRequireEmployee();

  useEffect(() => {
    if (!authLoading && authUserId) {
      // Pending tasks
      fetchData(authUserId);

      // Simuler la récupération du nom (ou utiliser une info de la session si ajoutée)
      setUserName('Employé');
      setUserRole('Employé');
    }
  }, [authLoading, authUserId]);

  useEffect(() => {
    // Déterminer si on doit auto-collapser la sidebar en fonction de la taille d'écran
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setIsCollapsed(true);
      } else {
        setIsCollapsed(false);
      }
    };

    // Initial check
    handleResize();

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [router]);

  const fetchData = async (userId) => {
    const pendingResponse = await fetch('/gesperf/api/userSide/tasks/pending/' + userId);
    if (pendingResponse.ok) {
      const pendingData = await pendingResponse.json();
      setPendingTasks(pendingData.data);
    }
  }
  // Fermer le menu mobile lors du changement de route
  useEffect(() => {
    setIsMobileOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    try {
      // Appel à l'API de déconnexion pour supprimer le cookie
      const response = await fetch('/gesperf/api/auth/logout', { method: 'POST' });

      if (response.ok) {
        localStorage.removeItem('userId');
        localStorage.removeItem('userName');
        localStorage.removeItem('userRole');

        toast.success('Déconnexion réussie\nÀ bientôt !');

        // Redirection forcée
        setTimeout(() => {
          window.location.href = '/gesperf/login';
        }, 800);
      } else {
        throw new Error('Erreur API');
      }
    } catch (error) {
      toast.error('Erreur lors de la déconnexion');
      console.error(error);
    }
  };

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
  };

  const toggleMobileMenu = () => {
    setIsMobileOpen(!isMobileOpen);
  };

  // Animation variants
  const sidebarVariants = {
    expanded: { width: '17rem' },
    collapsed: { width: '5rem' },
  };

  const mobileMenuVariants = {
    open: {
      x: 0,
      transition: {
        type: 'spring',
        stiffness: 300,
        damping: 30,
      },
    },
    closed: {
      x: '-100%',
      transition: {
        type: 'spring',
        stiffness: 300,
        damping: 30,
      },
    },
  };

  return (
    <>
      {/* Bouton de menu mobile (visible uniquement sur les petits écrans) */}
      <button
        onClick={toggleMobileMenu}
        className='fixed top-4 left-4 z-40 p-2 bg-blue-600 rounded-lg text-white shadow-lg md:hidden'
        aria-label={isMobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
      >
        {isMobileOpen ? <XIcon size={20} /> : <Menu size={20} />}
      </button>

      {/* Overlay pour mobile */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            className='fixed inset-0 bg-black z-30 md:hidden'
            onClick={() => setIsMobileOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar pour mobile */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.aside
            initial='closed'
            animate='open'
            exit='closed'
            variants={mobileMenuVariants}
            className='fixed top-0 left-0 z-40 w-72 bg-gray-900 text-white shadow-lg p-6 h-screen flex flex-col justify-between md:hidden'
          >
            <div>
              <div className='flex items-center justify-between mb-8'>
                <h1 className='text-xl font-bold flex items-center gap-2'>
                  <Calendar className='text-blue-500' /> ECO2LODGY
                </h1>
                <button onClick={toggleMobileMenu} className='p-1 rounded-md hover:bg-gray-800'>
                  <XIcon size={20} />
                </button>
              </div>

              {/* Affichage du profil en haut sur mobile */}
              <div className='border-b border-gray-700 pb-5 mb-5'>
                <div className='flex items-center mb-3'>
                  <div className='w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-lg font-bold mr-3'>
                    {userName && userName.charAt(0)}
                  </div>
                  <div>
                    <h2 className='font-semibold'>{userName || 'Chargement...'}</h2>
                    <span className='text-sm text-gray-400'>{userRole || '...'}</span>
                  </div>
                </div>
                <Link
                  href='/employees/profile'
                  className='text-sm text-blue-400 hover:text-blue-300 transition flex items-center'
                >
                  Voir mon profil <ChevronLeft size={14} className='transform rotate-180 ml-1' />
                </Link>
              </div>

              <nav className='space-y-1'>
                {navigationItems.map((item) => (
                  <Link
                    key={item.name}
                    href={item.path}
                    className={`flex items-center justify-between py-3 px-4 rounded-lg transition ${pathname === item.path ? 'bg-blue-600' : 'bg-gray-800 hover:bg-gray-700'
                      }`}
                  >
                    <span className='flex items-center gap-3'>
                      <item.icon aria-hidden='true' size={20} />
                      {item.name}
                    </span>
                    {item.badge && (
                      <span className='h-6 min-w-6 px-1.5 flex items-center justify-center bg-red-500 text-white text-xs font-medium rounded-full'>
                        {item.badge}
                      </span>
                    )}
                  </Link>
                ))}
              </nav>
            </div>

            <div className='border-t border-gray-700 pt-4'>
              <button
                onClick={handleLogout}
                className='flex items-center gap-3 py-3 px-4 rounded-lg bg-red-600 hover:bg-red-700 transition text-white w-full'
              >
                <LogOut aria-hidden='true' size={20} /> Déconnexion
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Sidebar desktop */}
      <motion.aside
        initial={false}
        animate={isCollapsed ? 'collapsed' : 'expanded'}
        variants={sidebarVariants}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className={`hidden md:flex flex-col justify-between h-screen bg-gray-900 text-white shadow-lg p-4 ${isCollapsed ? 'items-center' : ''
          }`}
      >
        <div className={`w-full ${isCollapsed ? 'items-center' : ''} flex flex-col`}>
          <div
            className={`flex ${isCollapsed ? 'justify-center' : 'justify-between'} items-center mb-8`}
          >
            {!isCollapsed ? (
              <h1 className='text-xl font-bold flex items-center gap-2'>
                <Calendar className='text-blue-500 flex-shrink-0' /> ECO2LODGY
              </h1>
            ) : (
              <Calendar className='text-blue-500' size={24} />
            )}

            {!isCollapsed && (
              <button
                onClick={toggleSidebar}
                className='p-1 rounded-md hover:bg-gray-800'
                aria-label='Réduire le menu'
              >
                <ChevronLeft size={18} />
              </button>
            )}
          </div>

          {/* Bouton pour développer la sidebar quand elle est réduite */}
          {isCollapsed && (
            <button
              onClick={toggleSidebar}
              className='p-2 rounded-md hover:bg-gray-800 mb-6'
              aria-label='Développer le menu'
            >
              <ChevronLeft size={18} className='transform rotate-180' />
            </button>
          )}

          <nav className={`space-y-1 w-full ${isCollapsed ? 'items-center' : ''} flex flex-col`}>
            {navigationItems.map((item) => (
              <Link
                key={item.name}
                href={item.path}
                title={isCollapsed ? item.name : ''}
                className={`flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'
                  } py-3 px-4 rounded-lg transition w-full ${pathname === item.path ? 'bg-blue-600' : 'bg-gray-800 hover:bg-gray-700'
                  }`}
              >
                <span className={`flex items-center ${isCollapsed ? '' : 'gap-3'}`}>
                  <item.icon aria-hidden='true' size={20} />
                  {!isCollapsed && item.name}
                </span>
                {!isCollapsed && item.badge && (
                  <span className='h-6 min-w-6 px-1.5 flex items-center justify-center bg-red-500 text-white text-xs font-medium rounded-full'>
                    {item.badge}
                  </span>
                )}
                {isCollapsed && item.badge && (
                  <span className='absolute top-1 right-1 h-4 w-4 bg-red-500 rounded-full border-2 border-gray-900'></span>
                )}
              </Link>
            ))}

            {/* Notification bell - only when collapsed */}
            {isCollapsed && (
              <button
                className='relative mt-4 p-3 rounded-lg bg-gray-800 hover:bg-gray-700'
                aria-label='Notifications'
              >
                <Bell size={20} />
                {hasNewNotifications && (
                  <span className='absolute top-2 right-2 h-2 w-2 bg-red-500 rounded-full'></span>
                )}
              </button>
            )}
          </nav>
        </div>

        <div className={`border-t border-gray-700 pt-4 ${isCollapsed ? 'w-full' : ''}`}>
          <button
            onClick={handleLogout}
            title={isCollapsed ? 'Déconnexion' : ''}
            className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'
              } py-3 px-4 rounded-lg bg-red-600 hover:bg-red-700 transition text-white w-full`}
          >
            <LogOut aria-hidden='true' size={20} />
            {!isCollapsed && 'Déconnexion'}
          </button>
        </div>
      </motion.aside>

    </>
  );
}
