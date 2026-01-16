'use client';
import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  CheckCircle, XCircle, FileText, Search, ChevronDown, RefreshCw, 
  Clock, ArrowRightCircle, LayoutGrid, BarChart2, Calendar, AlertCircle,
  Briefcase, ChevronRight, Filter, Users, Eye, Loader2
} from "lucide-react";
import { toast, Toaster } from "sonner";

// Composant Badge pour les statuts
const StatusBadge = ({ status }) => {
  const statusConfig = {
    'pending': {
      bg: 'bg-amber-50',
      border: 'border-amber-200',
      text: 'text-amber-700',
      label: 'En attente',
      icon: <Clock className="w-3.5 h-3.5 mr-1" />
    },
    'in progress': {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      text: 'text-blue-700',
      label: 'En cours',
      icon: <BarChart2 className="w-3.5 h-3.5 mr-1" />
    },
    'done': {
      bg: 'bg-emerald-50',
      border: 'border-emerald-200',
      text: 'text-emerald-700',
      label: 'Terminé',
      icon: <CheckCircle className="w-3.5 h-3.5 mr-1" />
    }
  };
  
  const config = statusConfig[status] || statusConfig.pending;
  
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium ${config.bg} ${config.border} ${config.text}`}>
      {config.icon}
      {config.label}
    </span>
  );
};

// Composant Card pour projet
const ProjectCard = ({ project, onMarkAsCompleted }) => {
  const [isHovering, setIsHovering] = useState(false);
  
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ type: "spring", damping: 25 }}
      className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <div className="flex flex-col h-full">
        <div className="flex justify-between items-start mb-3">
          <StatusBadge status={project.status} />
          <div className="relative">
            {project.status !== 'done' && (
              <motion.button
                className={`bg-blue-50 text-blue-600 p-2 rounded-full hover:bg-blue-100 transition-colors ${isHovering ? 'visible' : 'invisible'}`}
                onClick={() => onMarkAsCompleted(project.id_projet)}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                title="Marquer comme terminé"
              >
                <CheckCircle size={16} />
              </motion.button>
            )}
          </div>
        </div>
        
        <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">{project.project_name}</h3>
        
        <div className="flex-grow">
          {project.description && (
            <p className="text-sm text-gray-600 mb-3 line-clamp-2">
              {project.description || "Aucune description disponible"}
            </p>
          )}
        </div>
        
        <div className="mt-4 pt-3 border-t border-gray-100">
          <div className="flex items-center justify-between">
            {project.date_creation && (
              <div className="flex items-center text-xs text-gray-500">
                <Calendar className="w-3.5 h-3.5 mr-1" />
                {new Date(project.date_creation).toLocaleDateString()}
              </div>
            )}
            
            {project.member_count && (
              <div className="flex items-center text-xs text-gray-500">
                <Users className="w-3.5 h-3.5 mr-1" />
                {project.member_count} membres
              </div>
            )}

            <motion.button
              whileHover={{ scale: 1.05, x: 2 }}
              whileTap={{ scale: 0.95 }}
              className="text-blue-600 text-xs font-medium flex items-center"
            >
              Détails <ChevronRight size={14} className="ml-1" />
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default function ProjectsPage() {
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState("grid"); // 'grid' ou 'list'
  const [isCompletingProject, setIsCompletingProject] = useState(null);
  
  // Animation variants
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  };
  
  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };
  
  // Statistiques des projets
  const stats = useMemo(() => {
    if (!projects.length) return { total: 0, done: 0, inProgress: 0, pending: 0 };
    
    return {
      total: projects.length,
      done: projects.filter(p => p.status === 'done').length,
      inProgress: projects.filter(p => p.status === 'in progress').length,
      pending: projects.filter(p => p.status === 'pending').length
    };
  }, [projects]);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  // Appel API pour récupérer les projets
  useEffect(() => {
    const userIdd = localStorage.getItem('userId');
    const fetchProjects = async () => {
      try {
        const response = await fetch('/gesperf/api/headside/projets/listes/' + userIdd);
        if (!response.ok) throw new Error('Erreur lors de la récupération des informations');
        const data = await response.json();
        setProjects(data);
      } catch (error) {
        toast.error("Échec du chargement des projets", {
          description: error.message
        });
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  const handleMarkAsCompleted = async (id) => {
    setIsCompletingProject(id);
    const newStatus = "done"; // Valeur du nouveau statut

    try {
      // Envoi de la requête PUT à l'endpoint
      const response = await fetch(`/gesperf/api/headside/projets/listes/modify/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          newStatus: newStatus,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Erreur lors de la mise à jour du statut");
      }

      // Mise à jour locale de l'état des projets
      setProjects((prev) =>
        prev.map((project) =>
          project.id_projet === id ? { ...project, status: newStatus } : project
        )
      );

      toast.success("Projet marqué comme terminé", {
        description: "Le projet a été mis à jour avec succès",
      });
    } catch (error) {
      toast.error("Échec de la mise à jour", {
        description: error.message,
      });
    } finally {
      setIsCompletingProject(null);
    }
  };

  const refreshData = async () => {
    setIsRefreshing(true);
    try {
      const userIdd = localStorage.getItem('userId');
      const response = await fetch('/gesperf/api/headside/projets/listes/' + userIdd);
      if (!response.ok) throw new Error('Erreur lors de la récupération des informations');
      const data = await response.json();
      setProjects(data);
      toast.success("Données actualisées");
    } catch (error) {
      toast.error("Échec de l'actualisation", {
        description: error.message
      });
    } finally {
      setIsRefreshing(false);
    }
  };

  // Filtrage des projets
  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const projectName = project.project_name ? project.project_name.toLowerCase() : '';
      const matchesSearch = projectName.includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || project.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [projects, searchTerm, filterStatus]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center gap-6 bg-white p-8 rounded-2xl shadow-xl"
        >
          <div className="relative">
            <Loader2 className="w-16 h-16 text-blue-500 animate-spin" />
            <motion.div
              animate={{ 
                opacity: [0.5, 1, 0.5],
                scale: [0.8, 1.1, 0.8],
              }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute inset-0 bg-blue-100 rounded-full -z-10"
            />
          </div>
          <div className="text-center">
            <h3 className="text-xl font-bold text-gray-800 mb-1">Chargement des projets</h3>
            <p className="text-gray-500">Préparation de vos données...</p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-right" expand={false} richColors closeButton />
      
      {/* Header avec dégradé */}
      <header className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold flex items-center">
                <Briefcase className="w-7 h-7 mr-3" />
                Gestion des Projets
              </h1>
              <p className="mt-1 text-blue-100">Suivez l'avancement des projets et gérez-les efficacement</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Carte statistiques */}
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6"
        >
          <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-50 rounded-lg">
                <Briefcase className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Total</p>
                <h3 className="text-2xl font-bold text-gray-900">{stats.total}</h3>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-emerald-50 rounded-lg">
                <CheckCircle className="h-6 w-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Terminés</p>
                <h3 className="text-2xl font-bold text-gray-900">{stats.done}</h3>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-50 rounded-lg">
                <ArrowRightCircle className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">En cours</p>
                <h3 className="text-2xl font-bold text-gray-900">{stats.inProgress}</h3>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-amber-50 rounded-lg">
                <Clock className="h-6 w-6 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">En attente</p>
                <h3 className="text-2xl font-bold text-gray-900">{stats.pending}</h3>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Filtres et recherche */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-white p-4 rounded-xl shadow-sm mb-6 flex flex-col md:flex-row items-stretch md:items-center gap-4"
        >
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Rechercher un projet..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm transition-colors"
            />
          </div>
          
          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="relative min-w-[180px]">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="appearance-none bg-gray-50 border border-gray-300 text-gray-700 py-2.5 pl-10 pr-10 rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full text-sm transition-colors"
              >
                <option value="all">Tous les statuts</option>
                <option value="pending">En attente</option>
                <option value="in progress">En cours</option>
                <option value="done">Terminé</option>
              </select>
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Filter className="h-5 w-5 text-gray-400" />
              </div>
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                <ChevronDown className="h-5 w-5 text-gray-400" />
              </div>
            </div>
            
            <div className="border-l border-gray-200 h-8 mx-1 hidden md:block"></div>
            
            <div className="flex items-center gap-2 bg-gray-50 p-1 rounded-lg border border-gray-200">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded ${viewMode === 'grid' ? 'bg-white shadow text-blue-600' : 'text-gray-500'}`}
                title="Vue en grille"
              >
                <LayoutGrid size={20} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded ${viewMode === 'list' ? 'bg-white shadow text-blue-600' : 'text-gray-500'}`}
                title="Vue en liste"
              >
                <FileText size={20} />
              </button>
            </div>
            
            <motion.button
              whileHover={{ rotate: 180 }}
              transition={{ duration: 0.3 }}
              onClick={refreshData}
              disabled={isRefreshing}
              className="p-2.5 bg-gray-50 border border-gray-300 rounded-lg text-gray-500 hover:text-blue-600 hover:border-blue-300 hover:bg-blue-50 transition-all disabled:opacity-50 disabled:pointer-events-none"
              aria-label="Rafraîchir les données"
            >
              {isRefreshing ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <RefreshCw className="h-5 w-5" />
              )}
            </motion.button>
          </div>
        </motion.div>

        {/* Message si aucun projet */}
        {filteredProjects.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl shadow-sm p-8 text-center"
          >
            <div className="flex flex-col items-center">
              <div className="bg-blue-50 p-4 rounded-full mb-4">
                <FileText className="h-10 w-10 text-blue-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">Aucun projet trouvé</h3>
              <p className="text-gray-500 max-w-md mx-auto mb-4">
                {searchTerm || filterStatus !== 'all' 
                  ? "Aucun projet ne correspond à vos critères de recherche. Essayez d'ajuster vos filtres."
                  : "Vous n'avez pas encore créé de projets."}
              </p>
            </div>
          </motion.div>
        )}

        {/* Liste des projets - Vue en grille */}
        {filteredProjects.length > 0 && viewMode === 'grid' && (
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {filteredProjects.map((project) => (
              <ProjectCard 
                key={project.id_projet}
                project={project}
                onMarkAsCompleted={handleMarkAsCompleted}
              />
            ))}
          </motion.div>
        )}
        
        // Liste des projets - Vue en tableau
{filteredProjects.length > 0 && viewMode === 'list' && (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4 }}
    className="bg-white rounded-xl shadow-sm overflow-hidden"
  >
    <table className="min-w-full divide-y divide-gray-200">
      <thead>
        <tr className="bg-gray-50">
          <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
            Nom du Projet
          </th>
          <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
            Statut
          </th>
          <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider hidden md:table-cell">
            Date de création
          </th>
          <th scope="col" className="px-6 py-3.5 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
            Actions
          </th>
        </tr>
      </thead>
      <tbody className="bg-white divide-y divide-gray-200">
        {filteredProjects.map((project) => (
          <motion.tr
            key={project.id_projet}
            variants={item}
            whileHover={{ backgroundColor: "rgb(249 250 251)" }}
            className="group transition-colors duration-150"
          >
            <td className="px-6 py-4">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 mt-0.5">
                  <Briefcase className="h-5 w-5 text-gray-400" />
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-900">{project.project_name}</div>
                  {project.description && (
                    <div className="text-xs text-gray-500 mt-0.5 line-clamp-1">{project.description}</div>
                  )}
                </div>
              </div>
            </td>
            
            <td className="px-6 py-4 whitespace-nowrap">
              <StatusBadge status={project.status} />
            </td>

            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 hidden md:table-cell">
              {project.date_creation ? new Date(project.date_creation).toLocaleDateString() : '-'}
            </td>

            <td className="px-6 py-4 whitespace-nowrap text-right">
              <div className="flex items-center justify-end space-x-2">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-1.5 text-gray-500 hover:text-blue-600 rounded-md hover:bg-blue-50 transition-colors"
                >
                  <Eye className="w-4 h-4" />
                </motion.button>
                
                {project.status !== 'done' && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleMarkAsCompleted(project.id_projet)}
                    disabled={isCompletingProject === project.id_projet}
                    className="p-1.5 bg-blue-50 text-blue-600 rounded-md hover:bg-blue-100 transition-colors disabled:opacity-50"
                  >
                    {isCompletingProject === project.id_projet ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <CheckCircle className="w-4 h-4" />
                    )}
                  </motion.button>
                )}
              </div>
            </td>
          </motion.tr>
        ))}
      </tbody>
    </table>
  </motion.div>
)}

      </div>
    </div>
  );
}
